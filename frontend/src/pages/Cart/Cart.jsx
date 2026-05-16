import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

export default function Cart() {
  const { items, loading, cartTotal, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner />;

  if (items.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-7xl">🛒</p>
      <h2 className="text-2xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>Your cart is empty</h2>
      <p className="text-gray-500">Add something to get started.</p>
      <Link to="/products" className="btn-primary mt-2">Start Shopping</Link>
    </div>
  );

  const shipping   = cartTotal >= 999 ? 0 : 99;
  const grandTotal = cartTotal + shipping;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{fontFamily:'Playfair Display,serif'}}>Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Items */}
        <div className="flex-1 space-y-4">
          {items.map(item => (
            <div key={item.productId} className="card flex gap-4 p-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden bg-gray-50">
                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🛍</div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.category}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.productId)} className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(item.productId, item.quantity-1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50">−</button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity+1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-50">+</button>
                  </div>
                  <span className="font-bold text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:w-80 flex-shrink-0">
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-xl text-gray-900 mb-5" style={{fontFamily:'Playfair Display,serif'}}>Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal ({items.reduce((s,i)=>s+i.quantity,0)} items)</span>
                <span className="font-medium">₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                {shipping === 0 ? <span className="text-green-600 font-medium">Free</span> : <span className="font-medium">₹{shipping}</span>}
              </div>
              {shipping > 0 && <p className="text-xs text-gray-400">Add ₹{999-cartTotal} more for free shipping</p>}
              <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full btn-primary mt-6 py-3.5 text-base">
              Proceed to Checkout
            </button>
            <Link to="/products" className="block text-center text-sm text-orange-600 hover:text-orange-700 mt-3">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
