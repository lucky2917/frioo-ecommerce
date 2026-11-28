const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../services/email');
const { sendError, sendSuccess } = require('../utils/responses');
const logger = require('../utils/logger');

router.post('/welcome', requireAuth, async (req, res) => {
    try {
        const result = await sendWelcomeEmail(req.user);
        return sendSuccess(res, { sent: result.sent, reason: result.reason || null });
    } catch (err) {
        logger.error('Welcome email failed', { userId: req.user.id, error: err.message });
        return sendError(res, 'Could not send the welcome email', 500);
    }
});

module.exports = router;
