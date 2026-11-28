const {
    SITE_URL,
    STORE_ADDRESS,
    STORE_DIRECTIONS_HREF,
    STORE_PHONE_DISPLAY,
    STORE_WHATSAPP_HREF,
    COLORS,
    HEADING_FONT,
    BODY_FONT,
    escapeHtml,
    asset,
    firstName,
    formatRupees,
    spacer,
    heading,
    paragraph,
    button,
    buttonRow,
    heroImage,
    header,
    helpBand,
    renderLayout
} = require('./layout');


const CATEGORY_TILES = [
    { slug: 'fruits', label: 'Fruits', note: 'Picked by hand each morning' },
    { slug: 'juices', label: 'Juices', note: 'Pressed fresh, nothing added' },
    { slug: 'shakes', label: 'Shakes', note: 'Blended to order' },
    { slug: 'salads', label: 'Salads', note: 'Cut the same day' }
];

const STEPS = [
    { title: 'Before sunrise', body: 'We buy from the Vizag markets each morning, choosing by hand.' },
    { title: 'Cut the same day', body: 'Juices are pressed and salads are cut in our Allipuram kitchen.' },
    { title: 'At your door', body: 'Packed cold and delivered within 6 km while it is still fresh.' }
];

const textFooter = () => [
    '',
    `Questions? Call or WhatsApp us any time on ${STORE_PHONE_DISPLAY}.`,
    `WhatsApp: ${STORE_WHATSAPP_HREF}`,
    '',
    `Frioo, ${STORE_ADDRESS}`,
    SITE_URL
].join('\n');

const categoryGrid = () => {
    const cell = ({ slug, label, note }) => `
      <td width="50%" valign="top" style="padding:0 6px 14px;">
        <a href="${SITE_URL}/shop?category=${slug}" target="_blank" style="display:block;text-decoration:none;">
          <img src="${asset(`tile-${slug}.jpg`)}" width="258" alt="${label}" style="display:block;width:100%;max-width:258px;height:auto;border-radius:18px;background:${COLORS.leafTint};" />
          <p style="margin:10px 0 2px;font-family:${HEADING_FONT};font-size:19px;line-height:22px;font-weight:800;letter-spacing:-0.03em;color:${COLORS.ink};">${label}</p>
          <p style="margin:0;font-family:${BODY_FONT};font-size:13px;line-height:19px;color:${COLORS.text3};">${note}</p>
        </a>
      </td>`;
    return `
<tr><td class="fr-pad" style="padding:0 34px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>${cell(CATEGORY_TILES[0])}${cell(CATEGORY_TILES[1])}</tr>
    <tr>${cell(CATEGORY_TILES[2])}${cell(CATEGORY_TILES[3])}</tr>
  </table>
</td></tr>`;
};

const offerLines = ({ code, label, minOrder }) => ({
    headline: `Your first order is ${label}`,
    terms: minOrder > 0 ? `on orders above ${formatRupees(minOrder)}` : 'on any order'
});

const offerBlock = (offer) => {
    const { headline, terms } = offerLines(offer);
    return `
<tr><td class="fr-pad" style="padding:0 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${COLORS.mangoTint};border-radius:22px;">
    <tr>
      <td class="fr-stack" width="150" align="center" valign="middle" style="padding:20px 0 20px 18px;">
        <img class="fr-float" src="${asset('welcome-sticker.gif')}" width="130" height="130" alt="${escapeHtml(headline)}" style="display:block;width:130px;height:130px;" />
      </td>
      <td class="fr-stack" valign="middle" style="padding:22px 24px 22px 14px;">
        <h2 style="margin:0 0 6px;font-family:${HEADING_FONT};font-size:24px;line-height:27px;font-weight:800;letter-spacing:-0.03em;color:${COLORS.ink};">${escapeHtml(headline)}</h2>
        <p style="margin:0 0 14px;font-family:${BODY_FONT};font-size:15px;line-height:23px;color:${COLORS.text2};">Use <strong style="color:${COLORS.leaf};letter-spacing:0.04em;">${escapeHtml(offer.code)}</strong> at checkout, ${escapeHtml(terms)}.</p>
        ${button(`${SITE_URL}/shop`, `Shop with ${escapeHtml(offer.code)}`, { tone: 'ink' })}
      </td>
    </tr>
  </table>
</td></tr>`;
};

const stepsBlock = () => `
<tr><td class="fr-pad" style="padding:0 40px;">
  <h2 style="margin:0 0 16px;font-family:${HEADING_FONT};font-size:24px;line-height:27px;font-weight:800;letter-spacing:-0.03em;color:${COLORS.ink};">From the market to your door, the same day</h2>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    ${STEPS.map((step, index) => `
    <tr>
      <td width="44" valign="top" style="padding:0 0 16px;">
        <div style="width:34px;height:34px;border-radius:17px;background:${COLORS.leaf};color:#FFFFFF;font-family:${HEADING_FONT};font-size:16px;line-height:34px;font-weight:800;text-align:center;">${index + 1}</div>
      </td>
      <td valign="top" style="padding:3px 0 16px;">
        <p style="margin:0 0 2px;font-family:${BODY_FONT};font-size:16px;line-height:22px;font-weight:700;color:${COLORS.ink};">${step.title}</p>
        <p style="margin:0;font-family:${BODY_FONT};font-size:14px;line-height:21px;color:${COLORS.text2};">${step.body}</p>
      </td>
    </tr>`).join('')}
  </table>
</td></tr>`;

const welcomeEmail = ({ name, offer = null }) => {
    const offerCopy = offer ? offerLines(offer) : null;
    const offerText = offerCopy ? `${offerCopy.headline}. Use ${offer.code} at checkout, ${offerCopy.terms}.` : null;
    const first = escapeHtml(firstName(name));
    const subject = `Welcome to Frioo, ${firstName(name)}`;
    const rows = [
        header('Fresh in Vizag'),
        heroImage('welcome-hero.jpg', 'A row of fresh fruit shakes with strawberries and blueberries'),
        spacer(30),
        heading(`Welcome to Frioo, ${first}.`),
        spacer(12),
        paragraph('Thanks for joining. Every morning we pick fruit at the Vizag markets, then press it, blend it and cut it in our Allipuram kitchen so it reaches you the same day.'),
        spacer(22),
        buttonRow(button(`${SITE_URL}/shop`, 'Start shopping'), button(`${SITE_URL}/shop?category=deals`, "See today's deals", { tone: 'quiet' })),
        spacer(26),
        ...(offer ? [offerBlock(offer), spacer(34)] : [spacer(8)]),
        `<tr><td class="fr-pad" style="padding:0 40px 16px;"><h2 style="margin:0;font-family:${HEADING_FONT};font-size:24px;line-height:27px;font-weight:800;letter-spacing:-0.03em;color:${COLORS.ink};">Pick something fresh</h2></td></tr>`,
        categoryGrid(),
        spacer(22),
        stepsBlock(),
        spacer(14),
        helpBand()
    ];
    const html = renderLayout({
        title: subject,
        preheader: ['Fresh fruit, juices and salads from our Allipuram kitchen.', offerText].filter(Boolean).join(' '),
        topDecoration: `<tr><td style="padding:0;line-height:0;font-size:0;"><img src="${asset('confetti.gif')}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;" /></td></tr>`,
        rows,
        footerReason: 'You are getting this because you created a Frioo account at frioo.in.'
    });
    const text = [
        `Welcome to Frioo, ${firstName(name)}.`,
        '',
        'Thanks for joining. Every morning we pick fruit at the Vizag markets, then press it, blend it and cut it in our Allipuram kitchen so it reaches you the same day.',
        '',
        ...(offerText ? [offerText] : []),
        `Start shopping: ${SITE_URL}/shop`,
        textFooter()
    ].join('\n');
    return { subject, html, text };
};

const isPickup = (order) => order.order_type === 'takeaway';

const ORDER_COPY = {
    placed: (order, first) => ({
        subject: `We've got your order #${order.id}`,
        preheader: isPickup(order) ? 'We are preparing it now. We will tell you when it is ready to collect.' : 'We are preparing it now. We will tell you when it is on the way.',
        image: ['order-placed.jpg', 'Fresh fruit piled high at a Vizag market'],
        title: `Thanks, ${first}. We've got your order.`,
        body: isPickup(order)
            ? 'Our kitchen is preparing it now. We will email you the moment it is ready to collect.'
            : 'Our kitchen is preparing it now. We will email you when it is ready and heading your way.',
        tracker: 'track-placed.gif',
        buttons: [[`${SITE_URL}/orders`, 'Track your order', 'leaf']]
    }),
    ready: (order, first) => ({
        subject: isPickup(order) ? `Order #${order.id} is ready to collect` : `Order #${order.id} is packed and ready`,
        preheader: isPickup(order) ? `Collect it from our Allipuram store whenever you are ready.` : 'It is packed cold and heading out shortly.',
        image: ['order-ready.jpg', 'Fresh juices lined up and ready'],
        title: isPickup(order) ? `Your order is ready, ${first}.` : `Your order is packed, ${first}.`,
        body: isPickup(order)
            ? 'It is packed cold and waiting for you at our Allipuram store. Show your order number at the counter.'
            : 'It is packed cold and heading out shortly. Keep your phone close so our rider can reach you.',
        tracker: 'track-ready.gif',
        buttons: isPickup(order)
            ? [[STORE_DIRECTIONS_HREF, 'Get directions', 'leaf'], [`${SITE_URL}/orders`, 'View order', 'quiet']]
            : [[`${SITE_URL}/orders`, 'Track your order', 'leaf']]
    }),
    delivered: (order, first) => ({
        subject: isPickup(order) ? `Collected: order #${order.id}` : `Delivered: order #${order.id}`,
        preheader: 'Enjoy it fresh. Something not right? Message us within 2 hours.',
        image: ['order-delivered.jpg', 'A bowl of freshly cut fruit salad'],
        title: `Enjoy, ${first}!`,
        body: isPickup(order)
            ? 'Thanks for picking up your order. If anything is not right, message us within 2 hours and we will put it right.'
            : 'Your order has been delivered. If anything is not right, message us within 2 hours and we will put it right.',
        tracker: 'track-delivered.gif',
        buttons: [[`${SITE_URL}/shop`, 'Order again', 'leaf'], [STORE_WHATSAPP_HREF, 'Report a problem', 'quiet']]
    }),
    cancelled: (order, first) => ({
        subject: `Order #${order.id} was cancelled`,
        preheader: 'If you did not expect this, call or WhatsApp us and we will sort it out.',
        image: ['order-cancelled.jpg', 'Jars of fresh fruit and granola'],
        title: `Your order #${order.id} was cancelled`,
        body: `${first === 'there' ? 'Sorry about this.' : `Sorry about this, ${first}.`} If you did not expect it, call or WhatsApp us and we will sort it out.${Number(order.credits_applied_paise || 0) > 0 ? ' Any Frioo Credits used on this order are back in your account.' : ''}`,
        tracker: null,
        buttons: [[`${SITE_URL}/shop`, 'Browse the shop', 'leaf']]
    })
};

const trackerBlock = (file, order) => {
    const labels = ['Placed', 'Preparing', 'Ready', isPickup(order) ? 'Collected' : 'Delivered'];
    return `
<tr><td class="fr-pad" style="padding:0 40px;">
  <img src="${asset(file)}" width="520" alt="Order progress: ${labels.join(', ')}" style="display:block;width:100%;max-width:520px;height:auto;" />
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>${labels.map((label) => `<td width="25%" align="center" style="padding-top:4px;font-family:${BODY_FONT};font-size:13px;line-height:16px;font-weight:700;color:${COLORS.text2};">${label}</td>`).join('')}</tr>
  </table>
</td></tr>`;
};

const isTrustedImage = (url) => {
    try {
        const { hostname, protocol } = new URL(url);
        return protocol === 'https:' && (hostname.endsWith('.supabase.co') || hostname === 'frioo.in');
    } catch {
        return false;
    }
};

const itemRows = (items) => items.map((item) => {
    const title = escapeHtml(item.title);
    const variant = item.variant && item.variant !== 'Standard' ? `<br><span style="color:${COLORS.text3};font-weight:400;">${escapeHtml(item.variant)}</span>` : '';
    const thumb = isTrustedImage(item.image)
        ? `<img src="${escapeHtml(item.image)}" width="52" height="52" alt="" style="display:block;width:52px;height:52px;border-radius:12px;object-fit:cover;background:${COLORS.leafTint};" />`
        : `<div style="width:52px;height:52px;border-radius:12px;background:${COLORS.leafTint};color:${COLORS.leaf};font-family:${HEADING_FONT};font-size:20px;line-height:52px;font-weight:800;text-align:center;">${escapeHtml(String(item.title || '?').charAt(0).toUpperCase())}</div>`;
    const lineTotal = Number(item.price || 0) * Number(item.qty || 0);
    return `
    <tr>
      <td width="64" valign="middle" style="padding:10px 0;border-bottom:1px solid ${COLORS.line};">${thumb}</td>
      <td valign="middle" style="padding:10px 12px;border-bottom:1px solid ${COLORS.line};font-family:${BODY_FONT};font-size:15px;line-height:21px;font-weight:600;color:${COLORS.ink};">${title}${variant}<br><span style="font-size:13px;font-weight:400;color:${COLORS.text3};">Qty ${Number(item.qty || 0)} x ${formatRupees(item.price)}</span></td>
      <td align="right" valign="middle" style="padding:10px 0;border-bottom:1px solid ${COLORS.line};font-family:${BODY_FONT};font-size:15px;line-height:21px;font-weight:700;color:${COLORS.ink};white-space:nowrap;">${formatRupees(lineTotal)}</td>
    </tr>`;
}).join('');

const totalRow = (label, value, { strong = false, accent } = {}) => `
    <tr>
      <td style="padding:${strong ? '12px' : '5px'} 0 0;font-family:${BODY_FONT};font-size:${strong ? 17 : 14}px;line-height:22px;font-weight:${strong ? 800 : 400};color:${strong ? COLORS.ink : COLORS.text2};">${label}</td>
      <td align="right" style="padding:${strong ? '12px' : '5px'} 0 0;font-family:${BODY_FONT};font-size:${strong ? 17 : 14}px;line-height:22px;font-weight:${strong ? 800 : 600};color:${accent || (strong ? COLORS.ink : COLORS.text2)};white-space:nowrap;">${value}</td>
    </tr>`;

const summaryBlock = (order, { cancelled = false } = {}) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
    const discount = Number(order.discount || 0);
    const deliveryFee = Number(order.delivery_fee || 0);
    const credits = Number(order.credits_applied_paise || 0) / 100;
    const total = Number(order.total_amount || 0);
    const due = order.amount_due_paise == null ? total : Number(order.amount_due_paise) / 100;
    const place = isPickup(order)
        ? `<strong style="color:${COLORS.ink};">Pickup</strong> from our store at ${escapeHtml(STORE_ADDRESS)}`
        : `<strong style="color:${COLORS.ink};">Delivering to</strong> ${escapeHtml(order.address || 'your saved address')}`;
    return `
<tr><td class="fr-pad" style="padding:0 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FAFBF7;border:1px solid ${COLORS.line};border-radius:22px;">
    <tr><td style="padding:22px 22px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="font-family:${HEADING_FONT};font-size:20px;line-height:24px;font-weight:800;letter-spacing:-0.03em;color:${COLORS.ink};">Order #${escapeHtml(order.id)}</td>
          <td align="right" style="font-family:${BODY_FONT};font-size:13px;line-height:18px;font-weight:600;color:${COLORS.text3};">${new Date(order.created_at || Date.now()).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</td>
        </tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">${itemRows(items)}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">
        ${totalRow('Subtotal', formatRupees(subtotal))}
        ${discount > 0 ? totalRow(`Discount${order.coupon_code ? ` (${escapeHtml(order.coupon_code)})` : ''}`, `-${formatRupees(discount)}`, { accent: COLORS.leaf }) : ''}
        ${isPickup(order) ? '' : totalRow('Delivery', deliveryFee > 0 ? formatRupees(deliveryFee) : 'Free', { accent: deliveryFee > 0 ? undefined : COLORS.leaf })}
        ${credits > 0 ? totalRow(cancelled ? 'Frioo Credits returned' : 'Paid with Frioo Credits', cancelled ? formatRupees(credits) : `-${formatRupees(credits)}`, { accent: COLORS.leaf }) : ''}
        ${cancelled ? totalRow('Order total', formatRupees(total), { strong: true }) : totalRow(credits > 0 ? 'To pay' : 'Total', formatRupees(credits > 0 ? due : total), { strong: true })}
      </table>
      <p style="margin:16px 0 14px;padding:14px 16px;border-radius:14px;background:${COLORS.leafTint};font-family:${BODY_FONT};font-size:14px;line-height:21px;color:${COLORS.text2};">${place}</p>
    </td></tr>
  </table>
</td></tr>`;
};

const orderEmail = (kind, { order, name }) => {
    const build = ORDER_COPY[kind];
    if (!build) throw new Error(`Unknown order email: ${kind}`);
    const first = firstName(name || order.customer_name);
    const copy = build(order, first);
    const rows = [
        header(`Order #${escapeHtml(order.id)}`),
        heroImage(copy.image[0], copy.image[1]),
        spacer(30),
        heading(escapeHtml(copy.title), { size: 32 }),
        spacer(12),
        paragraph(escapeHtml(copy.body)),
        spacer(24)
    ];
    if (copy.tracker) rows.push(trackerBlock(copy.tracker, order), spacer(26));
    rows.push(
        buttonRow(...copy.buttons.map(([href, label, tone]) => button(href, label, { tone }))),
        spacer(18),
        summaryBlock(order, { cancelled: kind === 'cancelled' }),
        spacer(24),
        helpBand()
    );
    const html = renderLayout({
        title: copy.subject,
        preheader: copy.preheader,
        rows,
        footerReason: `You are getting this because you placed order #${escapeHtml(order.id)} at frioo.in.`
    });
    const items = (Array.isArray(order.items) ? order.items : []).map((item) => `- ${item.qty} x ${item.title}${item.variant && item.variant !== 'Standard' ? ` (${item.variant})` : ''}: ${formatRupees(Number(item.price || 0) * Number(item.qty || 0))}`);
    const text = [
        copy.title,
        '',
        copy.body,
        '',
        `Order #${order.id}`,
        ...items,
        `Total: ${formatRupees(order.total_amount)}`,
        isPickup(order) ? `Pickup: ${STORE_ADDRESS}` : `Delivering to: ${order.address || 'your saved address'}`,
        '',
        `Your orders: ${SITE_URL}/orders`,
        textFooter()
    ].join('\n');
    return { subject: copy.subject, html, text };
};

module.exports = { welcomeEmail, orderEmail, ORDER_EMAIL_KINDS: Object.keys(ORDER_COPY) };
