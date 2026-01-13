const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const { items, orderType, address } = req.body;
    const order = new Order({
      customer: req.user._id,
      items,
      totalAmount: items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      orderType,
      address: orderType === 'delivery' ? address : undefined
    });
    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/my-orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.product')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Admin view all orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email')
      .populate('items.product')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('items.product');
    res.json(order);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
