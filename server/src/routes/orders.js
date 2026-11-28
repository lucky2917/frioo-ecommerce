const express = require('express');
const router = express.Router();
const { validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const { supabaseAdmin } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { orderValidators } = require('../utils/validators');
const { sendError, sendValidationError, sendSuccess } = require('../utils/responses');
const logger = require('../utils/logger');
const { resolveOrderContact } = require('../utils/orderContact');
const { sendOrderEmail } = require('../services/email');
const {
    fetchStoreSettings,
    getStoreAvailability,
    isCategoryUnavailable,
    calculateDeliveryFee
} = require('../services/storeSettings');

const formatHour = (hour) => {
    const period = hour >= 12 ? 'pm' : 'am';
    const display = hour % 12 === 0 ? 12 : hour % 12;
    return `${display}${period}`;
};

const isPlainObject = (value) =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const toPaise = (rupees) => Math.round(Number(rupees) * 100);

const WEIGHT_VARIANT_MULTIPLIERS = { '250g': 0.25, '500g': 0.5, '1kg': 1 };

const supportsWeightVariants = (product) =>
    product.category === 'Fresh Fruit' && product.unit === 'kg';

const resolveVariantMultiplier = (variant, product) => {
    const label = typeof variant === 'string' ? variant.trim() : '';
    const multiplier = WEIGHT_VARIANT_MULTIPLIERS[label];

    if (multiplier === undefined) return 1;
    if (!supportsWeightVariants(product)) return 1;

    return multiplier;
};

const SHOP_LAT = 17.721086639920603;
const SHOP_LNG = 83.29694119604164;
const MAX_DELIVERY_KM = 6;
const MIN_DELIVERY_ORDER_VALUE = 199;

const haversineKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const strictLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many orders, please try again later.'
});

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Place an order
 *     description: |
 *       Creates a new order for the authenticated user.
 *
 *       **Authentication:** Supabase JWT required in `Authorization: Bearer <token>` header.
 *
 *       **Server-side validations performed:**
 *       - Product prices re-fetched from DB; client total must match within ₹0.01
 *       - Customer name, mobile number and address are read from the caller's profile and saved on the order; a missing or invalid mobile number or address is rejected (400)
 *       - Customer location is required for every order; distance is re-calculated server-side using the Haversine formula and delivery is limited to 6 km
 *       - Stock verified at time of insert; concurrent low-stock orders are rejected (409)
 *       - Coupon validity, expiry, usage limit, and per-user reuse enforced
 *
 *       **Rate limit:** 10 requests per 15 minutes per IP.
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrderBody'
 *           examples:
 *             delivery:
 *               summary: Delivery order with coupon
 *               value:
 *                 items:
 *                   - id: prod_001
 *                     title: Organic Cherry Tomatoes
 *                     price: 149.0
 *                     qty: 2
 *                     variant: 500g
 *                     image: https://storage.example.com/tomato.jpg
 *                 total_amount: 268.2
 *                 order_type: delivery
 *                 customer_lat: 17.6868
 *                 customer_lng: 83.2185
 *                 coupon_code: FRESH10
 *             takeaway:
 *               summary: Takeaway order without coupon
 *               value:
 *                 items:
 *                   - id: prod_002
 *                     title: Fresh Mango Juice
 *                     price: 89.0
 *                     qty: 3
 *                     variant: 1L
 *                 total_amount: 267.0
 *                 order_type: takeaway
 *                 customer_lat: 17.7211
 *                 customer_lng: 83.2969
 *     responses:
 *       201:
 *         description: Order placed successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         order:
 *                           $ref: '#/components/schemas/Order'
 *                         message:
 *                           type: string
 *                           example: Order placed successfully
 *       400:
 *         description: |
 *           Validation failure or business rule violation. Common causes:
 *           - Price mismatch between client and server calculation
 *           - Customer outside delivery range
 *           - Insufficient stock
 *           - Invalid/expired coupon
 *           - Missing mobile number or address on the customer's profile
 *           - Missing customer location
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Origin not allowed
 *         $ref: '#/components/responses/Forbidden'
 *       409:
 *         description: Stock went out while placing the order — order auto-cancelled
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               data: null
 *               error:
 *                 message: One or more items went out of stock. Please refresh and try again.
 *                 code: 409
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/TooManyRequests'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
router.post('/',
    strictLimiter,
    requireAuth,
    orderValidators(),
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return sendValidationError(res, errors);
        }

        try {
            const {
                items,
                total_amount,
                order_type,
                customer_lat,
                customer_lng,
                coupon_code,
                nutrition_summary
            } = req.body;

            const user_id = req.user.id;

            const settings = await fetchStoreSettings();
            const availability = getStoreAvailability(settings);

            if (!availability.accepting) {
                const message = availability.reason === 'outside-hours'
                    ? `We are closed right now. Orders open again at ${formatHour(settings.opens_at_hour)}.`
                    : settings.closed_message || 'The store is not accepting orders right now.';
                return sendError(res, message, 409);
            }

            const { data: profile, error: profileError } = await supabaseAdmin
                .from('profiles')
                .select('full_name, phone_number, address')
                .eq('id', user_id)
                .maybeSingle();

            if (profileError) {
                logger.error('Failed to load profile for order:', profileError);
                return sendError(res, 'Failed to place order. Please try again.', 500);
            }

            const { contact, error: contactError } = resolveOrderContact(profile);
            if (contactError) {
                return sendError(res, contactError, 400);
            }

            if (customer_lat == null || customer_lng == null) {
                return sendError(res, 'Share your location to place the order. We save it with every order so we can reach you.', 400);
            }

            const customerLat = Number(customer_lat);
            const customerLng = Number(customer_lng);
            const serverDistance = haversineKm(customerLat, customerLng, SHOP_LAT, SHOP_LNG);

            if (order_type === 'delivery' && serverDistance > MAX_DELIVERY_KM) {
                return sendError(res, `We only deliver within ${MAX_DELIVERY_KM}km. Your location is ${serverDistance.toFixed(1)}km away.`, 400);
            }

            const productIds = items.map(item => item.id);
            const { data: products, error: productsError } = await supabaseAdmin
                .from('products')
                .select('id, price_cents, stock, category, unit')
                .in('id', productIds);

            if (productsError) {
                logger.error('Failed to verify product prices:', productsError);
                return sendError(res, 'Failed to verify product prices', 500);
            }

            let serverCalculatedSubtotal = 0;
            for (const item of items) {
                const product = products.find(p => p.id === item.id);
                if (!product) {
                    return sendError(res, `Product ${item.id} not found or unavailable`, 400);
                }
                if (product.stock !== null && product.stock < item.qty) {
                    return sendError(res, `"${item.title}" only has ${product.stock} in stock`, 400);
                }
                if (isCategoryUnavailable(settings, product.category)) {
                    return sendError(res, `"${item.title}" is not available right now. Please remove it and try again.`, 409);
                }
                const variantMultiplier = resolveVariantMultiplier(item.variant, product);
                serverCalculatedSubtotal += (product.price_cents / 100) * variantMultiplier * item.qty;
            }

            let serverCalculatedDiscount = 0;
            let appliedCoupon = null;

            if (coupon_code) {
                const { data: coupon, error: couponError } = await supabaseAdmin
                    .from('coupons')
                    .select('*')
                    .eq('code', coupon_code)
                    .eq('is_active', true)
                    .single();

                if (couponError || !coupon) {
                    return sendError(res, 'Invalid or expired coupon code', 400);
                }

                if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
                    return sendError(res, 'This coupon has expired', 400);
                }

                if (coupon.usage_limit !== null && coupon.usage_limit !== undefined &&
                    (coupon.used_count || 0) >= coupon.usage_limit) {
                    return sendError(res, 'This coupon has reached its usage limit', 400);
                }

                const { count: userUseCount, error: useCountError } = await supabaseAdmin
                    .from('orders')
                    .select('id', { count: 'exact', head: true })
                    .eq('user_id', user_id)
                    .eq('coupon_code', coupon_code);

                if (!useCountError && userUseCount > 0) {
                    return sendError(res, 'You have already used this coupon', 400);
                }

                if (serverCalculatedSubtotal < coupon.min_order_value) {
                    return sendError(res,
                        `Minimum order value of ₹${coupon.min_order_value} required for this coupon`,
                        400
                    );
                }

                if (coupon.discount_type === 'percentage') {
                    serverCalculatedDiscount = (serverCalculatedSubtotal * coupon.value) / 100;
                } else {
                    serverCalculatedDiscount = coupon.value;
                }

                appliedCoupon = coupon;
            }

            const goodsTotal = serverCalculatedSubtotal - serverCalculatedDiscount;
            const deliveryFee = calculateDeliveryFee(settings, order_type, goodsTotal);
            const serverCalculatedTotal = goodsTotal + deliveryFee;
            const priceDifference = Math.abs(serverCalculatedTotal - total_amount);

            if (priceDifference > 0.01) {
                return sendError(res, 'Price verification failed. Please refresh and try again.', 400);
            }

            if (order_type === 'delivery' && goodsTotal < MIN_DELIVERY_ORDER_VALUE) {
                return sendError(res, `Minimum delivery order is ₹${MIN_DELIVERY_ORDER_VALUE}`, 400);
            }

            const totalAmountPaise = toPaise(serverCalculatedTotal);

            const { data, error } = await supabaseAdmin
                .from('orders')
                .insert([{
                    user_id,
                    items: items,
                    total_amount: serverCalculatedTotal,
                    total_amount_paise: totalAmountPaise,
                    credits_applied_paise: 0,
                    amount_due_paise: totalAmountPaise,
                    payment_status: 'pending',
                    channel: 'online',
                    order_type,
                    customer_name: contact.customer_name,
                    customer_phone: contact.customer_phone,
                    address: contact.address,
                    distance: Math.round(serverDistance * 100) / 100,
                    customer_lat: customerLat,
                    customer_lng: customerLng,
                    coupon_code: coupon_code || null,
                    nutrition_summary: isPlainObject(nutrition_summary) ? nutrition_summary : null,
                    discount: serverCalculatedDiscount,
                    delivery_fee: deliveryFee,
                    status: 'pending',
                    created_at: new Date().toISOString()
                }])
                .select()
                .single();

            if (error) throw error;

            let orderRecord = data;

            const stockUpdateResults = await Promise.all(items.map(async ({ id, qty }) => {
                const { data: decremented, error: stockErr } = await supabaseAdmin
                    .rpc('decrement_product_stock', { p_id: id, p_qty: qty });
                if (stockErr || decremented !== true) {
                    logger.error(`Stock update failed for product ${id} on order ${data.id}`);
                    return false;
                }
                return true;
            }));

            const stockFailed = stockUpdateResults.some(r => r === false);
            if (stockFailed) {
                await supabaseAdmin
                    .from('orders')
                    .update({ status: 'cancelled' })
                    .eq('id', data.id);
                logger.error(`Order ${data.id} cancelled due to stock update failure`);
                return sendError(res, 'One or more items went out of stock. Please refresh and try again.', 409);
            }

            try {
                const { data: creditResult, error: creditError } = await supabaseAdmin.rpc('credit_apply_to_order', {
                    p_user_id: user_id,
                    p_order_id: data.id,
                    p_max_paise: null,
                    p_actor_id: null,
                    p_idempotency_key: `order-${data.id}`
                });

                if (creditError) {
                    logger.warn('Credit application skipped for order', { orderId: data.id, error: creditError.message });
                } else if (creditResult?.status === 'applied') {
                    const { data: refreshed } = await supabaseAdmin
                        .from('orders').select('*').eq('id', data.id).single();
                    if (refreshed) orderRecord = refreshed;
                }
            } catch (creditErr) {
                logger.warn('Credit application threw for order', { orderId: data.id, creditErr });
            }

            if (appliedCoupon) {
                if (appliedCoupon.usage_limit === null || appliedCoupon.usage_limit === undefined) {
                    await supabaseAdmin
                        .from('coupons')
                        .update({ used_count: (appliedCoupon.used_count || 0) + 1 })
                        .eq('id', appliedCoupon.id);
                } else {
                    const { data: updated } = await supabaseAdmin
                        .from('coupons')
                        .update({ used_count: (appliedCoupon.used_count || 0) + 1 })
                        .eq('id', appliedCoupon.id)
                        .eq('used_count', appliedCoupon.used_count || 0)
                        .select('id');

                    if (!updated || updated.length === 0) {
                        logger.warn(`Coupon ${appliedCoupon.id} usage count changed during order placement for order ${data.id}`);
                    }
                }
            }

            await sendOrderEmail('placed', orderRecord);

            return sendSuccess(res, { order: orderRecord, message: 'Order placed successfully' }, 201);
        } catch (err) {
            logger.error('Order placement error:', err);
            return sendError(res, 'Failed to place order. Please try again.', 500);
        }
    }
);

module.exports = router;
