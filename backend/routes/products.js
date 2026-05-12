const express = require('express');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    let query = {};
    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };
    let sortOption = {};
    if (sort === 'price-low')  sortOption = { price: 1 };
    if (sort === 'price-high') sortOption = { price: -1 };
    if (sort === 'rating')     sortOption = { rating: -1 };
    const products = await Product.find(query).sort(sortOption);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/products/seed/init
router.post('/seed/init', async (req, res) => {
  try {
    await Product.deleteMany({});
    const products = [
      { name: 'AirPods Pro Max',    description: 'Premium wireless headphones with ANC',         price: 249, ogPrice: 349,  category: 'Electronics', emoji: '🎧', badge: 'hot',  stock: 20 },
      { name: 'MacBook Sleeve',     description: 'Premium neoprene sleeve for laptops',           price: 49,  ogPrice: null, category: 'Electronics', emoji: '💻', badge: 'new',  stock: 50 },
      { name: 'Smart Watch X9',     description: 'Feature-rich smartwatch with health tracking',  price: 199, ogPrice: 279,  category: 'Electronics', emoji: '⌚', badge: 'sale', stock: 15 },
      { name: 'Wireless Charger',   description: 'Fast 15W wireless charging pad',                price: 39,  ogPrice: null, category: 'Electronics', emoji: '🔋', badge: null,   stock: 40 },
      { name: 'Linen Shirt',        description: 'Breathable summer linen shirt',                 price: 59,  ogPrice: 89,   category: 'Fashion',     emoji: '👔', badge: 'sale', stock: 30 },
      { name: 'Sneakers Pro',       description: 'Ultra-comfortable running sneakers',            price: 129, ogPrice: null, category: 'Fashion',     emoji: '👟', badge: 'hot',  stock: 25 },
      { name: 'Leather Bag',        description: 'Genuine leather shoulder bag',                  price: 189, ogPrice: 249,  category: 'Fashion',     emoji: '👜', badge: 'new',  stock: 10 },
      { name: 'Sunglasses UV',      description: 'UV400 protection sunglasses',                   price: 89,  ogPrice: null, category: 'Fashion',     emoji: '🕶️', badge: null,  stock: 35 },
      { name: 'Coffee Maker',       description: 'Drip coffee maker with timer',                  price: 79,  ogPrice: 110,  category: 'Home',        emoji: '☕', badge: 'sale', stock: 20 },
      { name: 'Scented Candle Set', description: 'Set of 3 luxury scented candles',              price: 35,  ogPrice: null, category: 'Home',        emoji: '🕯️', badge: 'new', stock: 60 },
      { name: 'Plant Pot Trio',     description: 'Set of 3 ceramic plant pots',                  price: 45,  ogPrice: null, category: 'Home',        emoji: '🌿', badge: null,   stock: 25 },
      { name: 'Yoga Mat Pro',       description: 'Non-slip 6mm thick yoga mat',                  price: 65,  ogPrice: 90,   category: 'Sports',      emoji: '🧘', badge: 'sale', stock: 30 },
      { name: 'Resistance Bands',   description: 'Set of 5 resistance bands',                    price: 29,  ogPrice: null, category: 'Sports',      emoji: '💪', badge: 'hot',  stock: 80 },
      { name: 'Water Bottle',       description: 'Insulated stainless steel water bottle',       price: 39,  ogPrice: null, category: 'Sports',      emoji: '🫙', badge: 'new',  stock: 45 },
      { name: 'Design Thinking',    description: 'A guide to human-centered design',             price: 22,  ogPrice: 35,   category: 'Books',       emoji: '📖', badge: 'hot',  stock: 100 },
      { name: 'Clean Code',         description: 'Best practices for writing clean code',        price: 28,  ogPrice: null, category: 'Books',       emoji: '💡', badge: null,   stock: 100 },
    ];
    await Product.insertMany(products);
    res.json({ message: `${products.length} products seeded!` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
