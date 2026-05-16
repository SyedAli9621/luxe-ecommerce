const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  description:   { type: String, required: true },
  price:         { type: Number, required: true },
  originalPrice: { type: Number, default: 0 },
  category:      { type: String, required: true, enum: ['Men','Women','Kids','Electronics','Shoes','Other'] },
  images:        [String],
  stock:         { type: Number, default: 0 },
  brand:         { type: String, default: '' },
  rating:        { type: Number, default: 0 },
  numReviews:    { type: Number, default: 0 },
  featured:      { type: Boolean, default: false },
  tags:          [String],
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
