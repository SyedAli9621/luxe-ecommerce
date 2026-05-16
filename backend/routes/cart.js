const router  = require('express').Router();
const Cart    = require('../models/Cart');
const Product = require('../models/Product');
const auth    = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/add', auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });

    const idx = cart.items.findIndex(i => i.productId.toString() === productId);
    if (idx > -1) {
      cart.items[idx].quantity += Number(quantity);
    } else {
      cart.items.push({
        productId,
        name:     product.name,
        price:    product.price,
        image:    product.images?.[0] || '',
        category: product.category,
        quantity: Number(quantity),
      });
    }
    await cart.save();
    res.json({ message: 'Added to cart.', cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/update', auth, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ error: 'Cart not found.' });

    if (Number(quantity) <= 0) {
      cart.items = cart.items.filter(i => i.productId.toString() !== productId);
    } else {
      const idx = cart.items.findIndex(i => i.productId.toString() === productId);
      if (idx > -1) cart.items[idx].quantity = Number(quantity);
    }
    await cart.save();
    res.json({ message: 'Cart updated.', cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/remove/:productId', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ error: 'Cart not found.' });
    cart.items = cart.items.filter(i => i.productId.toString() !== req.params.productId);
    await cart.save();
    res.json({ message: 'Item removed.', cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/clear', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (cart) { cart.items = []; await cart.save(); }
    res.json({ message: 'Cart cleared.', cart });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
