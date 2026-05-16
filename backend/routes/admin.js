const router  = require('express').Router();
const Order   = require('../models/Order');
const User    = require('../models/User');
const Product = require('../models/Product');
const auth    = require('../middleware/auth');
const admin   = require('../middleware/admin');

router.get('/stats', auth, admin, async (req, res) => {
  try {
    const [totalUsers, totalProducts, totalOrders, allOrders, recentOrders, allProducts] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.find(),
      Order.find().sort({ createdAt: -1 }).limit(5),
      Product.find(),
    ]);
    const totalRevenue       = allOrders.reduce((s, o) => s + o.totalAmount, 0);
    const ordersByStatus     = allOrders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {});
    const productsByCategory = allProducts.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + 1; return acc; }, {});
    res.json({ totalUsers, totalProducts, totalOrders, totalRevenue, ordersByStatus, recentOrders, productsByCategory });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/orders', auth, admin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders, total: orders.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/orders/:id', auth, admin, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json({ message: 'Status updated.', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
