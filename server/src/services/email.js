const { SESv2Client, SendEmailCommand } = require('@aws-sdk/client-sesv2');
const { supabaseAdmin } = require('../db');
const logger = require('../utils/logger');
const { welcomeEmail, orderEmail } = require('../emails/templates');

const SEND_TIMEOUT_MS = 6000;
const WELCOME_WINDOW_MS = 24 * 60 * 60 * 1000;

const ORDER_STATUS_EMAILS = {
    ready: 'ready',
    delivered: 'delivered',
    cancelled: 'cancelled'
};

let cachedClient = null;

const readSettings = () => {
    const { SES_REGION, SES_ACCESS_KEY_ID, SES_SECRET_ACCESS_KEY, EMAIL_FROM, EMAIL_REPLY_TO } = process.env;
    if (!SES_REGION || !SES_ACCESS_KEY_ID || !SES_SECRET_ACCESS_KEY || !EMAIL_FROM) return null;
    return {
        region: SES_REGION,
        credentials: { accessKeyId: SES_ACCESS_KEY_ID, secretAccessKey: SES_SECRET_ACCESS_KEY },
        from: EMAIL_FROM,
        replyTo: EMAIL_REPLY_TO || null
    };
};

const getClient = ({ region, credentials }) => {
    if (!cachedClient) cachedClient = new SESv2Client({ region, credentials });
    return cachedClient;
};

const sendEmail = async ({ to, subject, html, text }) => {
    const settings = readSettings();
    if (!settings) {
        logger.warn('Email is not configured, skipping send', { subject });
        return { sent: false, reason: 'not-configured' };
    }
    if (!to) return { sent: false, reason: 'no-recipient' };

    const command = new SendEmailCommand({
        FromEmailAddress: settings.from,
        Destination: { ToAddresses: [to] },
        ReplyToAddresses: settings.replyTo ? [settings.replyTo] : undefined,
        Content: {
            Simple: {
                Subject: { Data: subject, Charset: 'UTF-8' },
                Body: {
                    Html: { Data: html, Charset: 'UTF-8' },
                    Text: { Data: text, Charset: 'UTF-8' }
                }
            }
        }
    });

    const result = await getClient(settings).send(command, { abortSignal: AbortSignal.timeout(SEND_TIMEOUT_MS) });
    return { sent: true, messageId: result.MessageId };
};

const loadRecipient = async (userId) => {
    if (!userId) return null;
    const { data, error } = await supabaseAdmin
        .from('profiles')
        .select('email, full_name, phone_number')
        .eq('id', userId)
        .maybeSingle();
    if (error) throw error;
    return data;
};

const sendOrderEmail = async (kind, order) => {
    try {
        const recipient = await loadRecipient(order.user_id);
        if (!recipient?.email) return { sent: false, reason: 'no-recipient' };
        const message = orderEmail(kind, { order, name: order.customer_name || recipient.full_name });
        const result = await sendEmail({ to: recipient.email, ...message });
        if (result.sent) logger.info('Order email sent', { orderId: order.id, kind, messageId: result.messageId });
        return result;
    } catch (err) {
        logger.error('Order email failed', { orderId: order.id, kind, error: err.message });
        return { sent: false, reason: 'error' };
    }
};

const sendOrderStatusEmail = (status, order) => {
    const kind = ORDER_STATUS_EMAILS[status];
    if (!kind) return Promise.resolve({ sent: false, reason: 'no-email-for-status' });
    return sendOrderEmail(kind, order);
};

const isNewAccount = (user) => Date.now() - new Date(user.created_at).getTime() < WELCOME_WINDOW_MS;

const sendWelcomeEmail = async (user) => {
    if (user.app_metadata?.welcome_email_sent_at) return { sent: false, reason: 'already-sent' };
    if (!isNewAccount(user)) return { sent: false, reason: 'existing-account' };

    const recipient = await loadRecipient(user.id);
    const to = recipient?.email || user.email;
    const result = await sendEmail({ to, ...welcomeEmail({ name: recipient?.full_name || user.user_metadata?.full_name }) });
    if (!result.sent) return result;

    const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
        app_metadata: { ...user.app_metadata, welcome_email_sent_at: new Date().toISOString() }
    });
    if (error) logger.warn('Could not record welcome email', { userId: user.id, error: error.message });

    logger.info('Welcome email sent', { userId: user.id, messageId: result.messageId });
    return result;
};

module.exports = { sendEmail, sendOrderEmail, sendOrderStatusEmail, sendWelcomeEmail };
