const express = require('express');
const router = express.Router();
const checkout = require('../controllers/checkout');
const BlockedDate = require('../models/BlockedDates');

// Stripe checkout session creation route
router.post('/checkout/create-session', checkout.createCheckoutSession);

// Confirm payment and create reservation (for local/test environments)
router.post('/checkout/confirm-payment', checkout.confirmPayment);

// Stripe webhook endpoint (for production)
router.post('/webhook', express.raw({ type: 'application/json' }), checkout.stripeWebhook);

module.exports = router;