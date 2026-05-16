const router = require('express').Router();
const Order  = require('../models/Order');
const Cart   = require('../models/Cart');
const User   = require('../models/User');
const auth   = require('../middleware/auth');

router.post('/', auth, async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    const required = ['fullName','address','city','state','pincode','phone'];
    for (const f of required) {
      if (!shippingAddress?.[f])
        return res.status(400).json({ error: `${f} is required in shippingAddress.` });
    }

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart || !cart.items.length)
      return res.status(400).json({ error: 'Cart is empty.' });

    const user        = await User.findById(req.user.id);
    const totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      user:      req.user.id,
      userName:  user.name,
      userEmail: user.email,
      items:     cart.items,
      shippingAddress,
      totalAmount,
      status:        'pending',
      paymentMethod: 'COD',
    });

    cart.items = [];
    await cart.save();
    res.status(201).json({ message: 'Order placed!', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
