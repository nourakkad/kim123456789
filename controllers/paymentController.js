const Stripe = require('stripe');
const Order = require('../models/Order');

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

let stripeClient = null;
if (stripeSecretKey) {
  stripeClient = Stripe(stripeSecretKey);
}

// Create Stripe Checkout session for an existing order
// @route POST /api/payments/create-checkout-session
// @access Private (Customer)
exports.createCheckoutSession = async (req, res) => {
  try {
    if (!stripeClient) {
      return res.status(500).json({
        success: false,
        message: 'Stripe is not configured. Please set STRIPE_SECRET_KEY in environment.'
      });
    }

    const { orderId } = req.body || {};
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'orderId is required'
      });
    }

    const order = await Order.findById(orderId).populate('items.product');
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Basic ownership check (customer must match)
    if (req.customer && order.customer.toString() !== req.customer.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay for this order'
      });
    }

    const currency = process.env.STRIPE_CURRENCY || 'usd';

    const lineItems = order.items.map((item) => ({
      price_data: {
        currency,
        product_data: {
          name: item.name,
          description: item.product && item.product.description ? item.product.description : undefined
        },
        unit_amount: Math.round((item.price || 0) * 100)
      },
      quantity: item.quantity
    }));

    // Add shipping/tax as separate line items if you want them visible in Stripe
    if (order.tax && order.tax > 0) {
      lineItems.push({
        price_data: {
          currency,
          product_data: { name: 'Tax' },
          unit_amount: Math.round(order.tax * 100)
        },
        quantity: 1
      });
    }

    if (order.shippingCost && order.shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency,
          product_data: { name: 'Shipping' },
          unit_amount: Math.round(order.shippingCost * 100)
        },
        quantity: 1
      });
    }

    const successUrl =
      process.env.STRIPE_SUCCESS_URL ||
      `${req.protocol}://${req.get('host')}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;

    const cancelUrl =
      process.env.STRIPE_CANCEL_URL ||
      `${req.protocol}://${req.get('host')}/checkout`;

    const session = await stripeClient.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: lineItems,
      client_reference_id: order._id.toString(),
      metadata: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber || ''
      },
      success_url: successUrl,
      cancel_url: cancelUrl
    });

    return res.status(200).json({
      success: true,
      url: session.url
    });
  } catch (error) {
    console.error('Stripe checkout session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating Stripe checkout session',
      error: error.message
    });
  }
};

// Handle return from Stripe Checkout success URL
// @route GET /checkout/success
// @access Public (but verifies session with Stripe)
exports.handleCheckoutSuccess = async (req, res) => {
  try {
    if (!stripeClient) {
      return res.status(500).render('pages/error', {
        title: 'Payment Error',
        message: 'Stripe is not configured. Please contact support.'
      });
    }

    const sessionId = req.query.session_id;
    if (!sessionId) {
      return res.status(400).render('pages/error', {
        title: 'Payment Error',
        message: 'Missing payment session information.'
      });
    }

    const session = await stripeClient.checkout.sessions.retrieve(sessionId);

    if (!session) {
      return res.status(404).render('pages/error', {
        title: 'Payment Error',
        message: 'Payment session not found.'
      });
    }

    const orderId = session.client_reference_id || (session.metadata && session.metadata.orderId);

    if (session.payment_status === 'paid' && orderId) {
      const order = await Order.findById(orderId);
      if (order) {
        order.paymentStatus = 'paid';
        order.updateStatus('processing', 'Payment confirmed via Stripe Checkout', 'Stripe');
        await order.save();
      }
    }

    return res.render('pages/checkout-success', {
      title: 'Payment Successful',
      orderId
    });
  } catch (error) {
    console.error('Stripe checkout success handler error:', error);
    return res.status(500).render('pages/error', {
      title: 'Payment Error',
      message: 'There was a problem confirming your payment. Please contact support.'
    });
  }
};


