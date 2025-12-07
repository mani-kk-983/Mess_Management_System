const express = require('express');
const router = express.Router();
const twilioCtrl = require('../controllers/twilioController');

// For security, validate Twilio signature (optional)
router.post('/twilio/whatsapp', express.urlencoded({ extended: false }), twilioCtrl.whatsappWebhook);

module.exports = router;
