import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const INIT = { fullName:'', address:'', city:'', state:'', pincode:'', phone:'' };

export default function Checkout() {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm]     = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const shipping   = cartTotal >= 999 ? 0 : 99;
  const grandTotal = cartTotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    if (items.length === 0) { setError('Your cart is empty.'); return; }
    setLoading(true);
    try {
      const res = await api.post('/api/orders', { shippingAddress: form });
      toast.success('Order placed successfully! 🎉');
      await clearCart();
      navigate('/orders', { state: { newOrderId: res.data.order._id } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order.');
    } finally { setLoading(false); }
  };

  if (items.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-5xl">🛒</p>
      <p className="text-xl font-semibold text-gray-700">Your cart is empty</p>
      <button onClick={() => navigate('/products')} className="btn-primary">Shop Now</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{fontFamily:'Playfair Display,serif'}}>Checkout</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        <form onSubmit={handleSubmit} className="flex-1 space-y-5">
          <div className="card p-6">
            <h2 className="font-bold text-xl text-gray-900 mb-5" style={{fontFamily:'Playfair Display,serif'}}>Shipping Address</h2>
            {error && <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700 mb-4">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                <input value={form.fullName} onChange={e=>setForm(f=>({...f,fullName:e.target.value}))} required placeholder="Jane Doe" className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Street Address *</label>
                <input value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} required placeholder="123 Main Street" className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">City *</label>
                <input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} required placeholder="Mumbai" className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">State *</label>
                <input value={form.state} onChange={e=>setForm(f=>({...f,state:e.target.value}))} required placeholder="Maharashtra" className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pincode *</label>
                <input value={form.pincode} onChange={e=>setForm(f=>({...f,pincode:e.target.value}))} required placeholder="400001" className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone *</label>
                <input value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} required placeholder="+91 98765 43210" className="input" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-bold text-xl text-gray-900 mb-4" style={{fontFamily:'Playfair Display,serif'}}>Payment Method</h2>
            <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600">💵</div>
              <div>
                <p className="font-semibold text-gray-900">Cash on Delivery (COD)</p>
                <p className="text-sm text-gray-500">Pay when your order arrives</p>
              </div>
              <div className="ml-auto w-4 h-4 rounded-full bg-green-500" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full btn-primary py-4 text-base">
            {loading ? 'Placing Order…' : `Place Order — ₹${grandTotal.toLocaleString()}`}
          </button>
        </form>

        {/* Order summary */}
        <div className="lg:w-80 flex-shrink-0">
          <div className="card p-6 sticky top-24">
            <h2 className="font-bold text-xl text-gray-900 mb-4" style={{fontFamily:'Playfair Display,serif'}}>
              Your Order ({items.reduce((s,i)=>s+i.quantity,0)} items)
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={item.productId} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                    {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-lg">🛍</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-4 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Shipping</span>{shipping===0?<span className="text-green-600">Free</span>:<span>₹{shipping}</span>}</div>
              <div className="flex justify-between font-bold text-base pt-1"><span>Total</span><span>₹{grandTotal.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
