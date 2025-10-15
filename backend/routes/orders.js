const express = require('express');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const router = express.Router();

// 🟢 Create new order (from cart)
router.post('/checkout', async (req, res) => {
  try {
    const { userId } = req.body;
    const cart = await Cart.findOne({ user: userId }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Create new order
    const newOrder = new Order({
      user: userId,
      items: cart.items.map(i => ({
        product: i.product._id,
        quantity: i.quantity
      })),
      total: cart.total,
      status: 'Pending'
    });

    await newOrder.save();

    // Clear cart after checkout
    await Cart.findOneAndDelete({ user: userId });

    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
  } catch (err) {
    console.error('Checkout error:', err.message);
    res.status(500).json({ message: 'Server error during checkout' });
  }
});

// 🔵 Get all orders of a user
router.get('/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId }).populate('items.product');
    res.json(orders);
  } catch (err) {
    console.error('Get orders error:', err.message);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
});

module.exports = router;
