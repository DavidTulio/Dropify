const express = require('express');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const router = express.Router();

// 🟢 Get user's cart
router.get('/:userId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.params.userId }).populate('items.product');
    if (!cart) return res.json({ items: [], total: 0 });
    res.json(cart);
  } catch (err) {
    console.error('Get cart error:', err.message);
    res.status(500).json({ message: 'Server error fetching cart' });
  }
});

// 🟡 Add item to cart
router.post('/add', async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body;

    let cart = await Cart.findOne({ user: userId });
    const product = await Product.findById(productId);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (!cart) {
      // Create new cart for user
      cart = new Cart({
        user: userId,
        items: [{ product: productId, quantity }],
        total: product.price * quantity
      });
    } else {
      // Update existing cart
      const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity });
      }

      cart.total += product.price * quantity;
    }

    cart.updatedAt = Date.now();
    await cart.save();

    res.status(200).json({ message: 'Item added to cart', cart });
  } catch (err) {
    console.error('Add to cart error:', err.message);
    res.status(500).json({ message: 'Server error adding to cart' });
  }
});

// 🔴 Remove item from cart
router.delete('/remove', async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
    if (itemIndex === -1) return res.status(404).json({ message: 'Item not found in cart' });

    const item = cart.items[itemIndex];
    const product = await Product.findById(productId);
    cart.total -= product.price * item.quantity;

    cart.items.splice(itemIndex, 1);
    cart.updatedAt = Date.now();

    await cart.save();
    res.json({ message: 'Item removed from cart', cart });
  } catch (err) {
    console.error('Remove from cart error:', err.message);
    res.status(500).json({ message: 'Server error removing item' });
  }
});

module.exports = router;
