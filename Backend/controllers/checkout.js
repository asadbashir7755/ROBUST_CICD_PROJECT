const stripe = require('stripe')(process.env.stripe_secret_key);
const { Reservation, BlockedDate, ListingItem } = require("../models");

exports.createSession = async (req, res) => {
  try {
    const { propertyId, dates, guests, total, user } = req.body;

    // Create PaymentIntent directly or Session?
    // Original code used PaymentIntent via Elements?
    // CheckoutForm uses confirmCardPayment with clientSecret.
    // So this endpoint likely creates a PaymentIntent and returns clientSecret.

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100), // cents
      currency: 'usd',
      metadata: {
        propertyId,
        startDate: dates.startDate,
        endDate: dates.endDate,
        userId: user.id
      }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Stripe session error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId, propertyId, dates, guests, user } = req.body;

    // Verify payment intent status (optional, but good practice)
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: "Payment not successful" });
    }

    const reservation = await Reservation.create({
      propertyId,
      dates,
      guests,
      user,
      userId: user.id, // Explicit column
      paymentIntentId,
      status: 'booked'
    });

    // Block dates
    await BlockedDate.create({
      propertyId,
      startDate: dates.startDate,
      endDate: dates.endDate
    });

    res.status(201).json({ message: "Reservation confirmed", reservation });
  } catch (error) {
    console.error("Confirm payment error:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.stripeWebhook = async (req, res) => {
  // Webhook logic mostly interacts with Stripe.
  // If it saves to DB, update to use Sequelize.
  // Usually webhooks are backup if client-side confirm fails.
  // For now, I'll provide a basic implementation or keep it empty if user handles via client.
  // Given the prompt "change whole code schema", I should provide a robust one.

  // ... (Webhook signature verification is complex without request raw body, which server.js handles)
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    // Check if reservation exists? 
    // Logic depends on app flow. Currently client calls /confirm-payment.
    // Webhook might just be for logging.
  }

  res.json({ received: true });
};