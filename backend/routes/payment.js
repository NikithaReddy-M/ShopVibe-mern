const express  = require('express');
const crypto   = require('crypto');
const Order    = require('../models/Order');
const { protect } = require('../middleware/auth');

const router = express.Router();

// POST /api/payment/create-order
router.post('/create-order', protect, async (req, res) => {
  try {
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    const { amount } = req.body;
    const order = await razorpay.orders.create({
      amount:   Math.round(amount * 100),
      currency: 'INR',
      receipt:  `receipt_${Date.now()}`,
    });
    res.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (err) {
    res.status(500).json({ message: 'Payment initiation failed', error: err.message });
  }
});

// POST /api/payment/verify
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;
    const body     = razorpayOrderId + '|' + razorpayPaymentId;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    if (expected !== razorpaySignature)
      return res.status(400).json({ message: 'Payment verification failed' });
    const order = await Order.findById(orderId);
    if (order) {
      order.paymentInfo = { razorpayOrderId, razorpayPaymentId, razorpaySignature, status: 'paid' };
      order.status = 'confirmed';
      await order.save();
    }
    res.json({ message: 'Payment verified successfully', orderId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
