const express = require('express');
const router = express.Router();
const multer = require('multer');
const Product = require('../models/Product');
const { auth, adminAuth } = require('../middleware/auth');

// Multer setup for image upload
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.get('/', async (req, res) => {
  try {
    const products = await Product.find({ isAvailable: true }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// Admin routes
router.post('/', auth, adminAuth, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, stock } = req.body;
    const imageUrl = req.file ? `data:image/jpeg;base64,${req.file.buffer.toString('base64')}` : '';
    
    const product = new Product({
      name, description, price, category, stock, image: imageUrl
    });
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.put('/:id', auth, adminAuth, upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    
    const updates = req.body;
    if (req.file) {
      updates.image = `data:image/jpeg;base64,${req.file.buffer.toString('base64')}`;
    }
    
    Object.assign(product, updates);
    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ msg: 'Product not found' });
    res.json({ msg: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
