const express = require('express');
const Product = require('../models/Product');
const router = express.Router();
const { verifyToken, verifyCreator, verifyAdmin } = require('../middleware/auth');

// 🟢 Get all products (public)
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    console.error('Get products error:', err.message);
    res.status(500).json({ message: 'Server error while fetching products' });
  }
});

// 🔵 Get single product by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('Get product error:', err.message);
    res.status(500).json({ message: 'Server error while fetching product' });
  }
});

// 🟡 Add new product (creator or admin only)
router.post('/', verifyToken, verifyCreator, async (req, res) => {
  try {
    const { title, description, price, stock, image, category } = req.body;

    const newProduct = new Product({
      title,
      description,
      price,
      stock,
      image,
      category,
      createdBy: req.user._id // set from token
    });

    await newProduct.save();
    res.status(201).json({ message: 'Product added successfully', product: newProduct });
  } catch (err) {
    console.error('Add product error:', err.message);
    res.status(500).json({ message: 'Server error while adding product' });
  }
});

// 🟠 Update product (creator or admin only)
router.put('/:id', verifyToken, verifyCreator, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated successfully', product });
  } catch (err) {
    console.error('Update product error:', err.message);
    res.status(500).json({ message: 'Server error while updating product' });
  }
});

// 🔴 Delete product (creator or admin only)
router.delete('/:id', verifyToken, verifyCreator, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Delete product error:', err.message);
    res.status(500).json({ message: 'Server error while deleting product' });
  }
});

module.exports = router;
