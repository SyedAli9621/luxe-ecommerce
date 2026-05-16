import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const id       = product._id || product.id;
  const discount = product.originalPrice > product.price ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    await addToCart({ ...product, id, _id: id }, 1);
    setAdding(false);
  };

  return (
    <Link to={`/products/${id}`} className="group block">
      <div className="card overflow-hidden">
        <div className="relative aspect-square bg-gray-50 overflow-hidden">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl">📦</div>
          )}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && <span className="badge bg-red-500 text-white">{discount}% OFF</span>}
            {product.featured && <span className="badge bg-orange-600 text-white">Featured</span>}
            {product.stock === 0 && <span className="badge bg-gray-700 text-white">Out of Stock</span>}
          </div>
          <div className="absolute bottom-0 inset-x-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button onClick={handleAdd} disabled={adding || product.stock === 0}
              className="w-full bg-gray-900 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-60">
              {adding ? 'Adding…' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
        <div className="p-4">
          <p className="text-xs text-orange-600 font-medium uppercase tracking-wider mb-1">{product.category}</p>
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-2">{product.name}</h3>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-gray-900">₹{product.price?.toLocaleString()}</span>
            {product.originalPrice > product.price && (
              <span className="text-sm text-gray-400 line-through">₹{product.originalPrice?.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
