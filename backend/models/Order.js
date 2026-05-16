const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName:  String,
  userEmail: String,
  items: [{
    productId: mongoose.Schema.Types.ObjectId,
    name:      String,
    price:     Number,
    image:     String,
    category:  String,
    quantity:  Number,
  }],
  shippingAddress: {
    fullName: String,
    address:  String,
    city:     String,
    state:    String,
    pincode:  String,
    phone:    String,
  },
  totalAmount:   { type: Number, required: true },
  status:        { type: String, enum: ['pending','processing','shipped','delivered','cancelled'], default: 'pending' },
  paymentMethod: { type: String, default: 'COD' },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
