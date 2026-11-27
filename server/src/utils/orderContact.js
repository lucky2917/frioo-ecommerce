const INDIAN_MOBILE_PATTERN = /^(?:\+91|91)?([6-9]\d{9})$/;
const MIN_ADDRESS_LENGTH = 10;

const sanitizeAddress = (raw) => {
    if (!raw || typeof raw !== 'string') return null;
    return raw.replace(/<[^>]*>/g, '').replace(/['"`;]/g, '').trim().substring(0, 500) || null;
};

const normalizeIndianMobile = (raw) => {
    if (typeof raw !== 'string') return null;
    const match = raw.replace(/[\s-]/g, '').match(INDIAN_MOBILE_PATTERN);
    return match ? `+91${match[1]}` : null;
};

const resolveOrderContact = (profile) => {
    const customerPhone = normalizeIndianMobile(profile?.phone_number);
    if (!customerPhone) {
        return { error: 'Add your mobile number to your profile before placing an order.' };
    }

    const address = sanitizeAddress(profile?.address);
    if (!address || address.length < MIN_ADDRESS_LENGTH) {
        return { error: 'Add your full address to your profile before placing an order.' };
    }

    const customerName = typeof profile?.full_name === 'string' ? profile.full_name.trim() || null : null;

    return { contact: { customer_name: customerName, customer_phone: customerPhone, address } };
};

module.exports = { sanitizeAddress, normalizeIndianMobile, resolveOrderContact };
