import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

const STATUS_COLORS = {
  pending:    'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped:    'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
};

export default function OrderHistory() {
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/api/orders')
      .then(res => setOrders(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  if (orders.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-6xl">📦</p>
      <h2 className="text-2xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>No orders yet</h2>
      <p className="text-gray-500">Your order history will appear here.</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{fontFamily:'Playfair Display,serif'}}>My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order._id} className="card overflow-hidden">
            <button onClick={() => setExpanded(e => e === order._id ? null : order._id)}
              className="w-full p-5 flex flex-wrap items-center justify-between gap-3 hover:bg-gray-50 transition-colors text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <div>
                  <p className="text-xs text-gray-500 font-medium">ORDER ID</p>
                  <p className="font-mono text-sm font-semibold">#{order._id.slice(-8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">DATE</p>
                  <p className="text-sm font-medium">{new Date(order.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">TOTAL</p>
                  <p className="text-sm font-bold text-gray-900">₹{order.totalAmount.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'} capitalize`}>{order.status}</span>
                <svg className={`w-4 h-4 text-gray-400 transition-transform ${expanded === order._id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
              </div>
            </button>

            {expanded === order._id && (
              <div className="border-t border-gray-100 p-5">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Items</h3>
                    <div className="space-y-3">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                            {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300">🛍</div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.price}</p>
                          </div>
                          <span className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Shipping Address</h3>
                    <div className="text-sm text-gray-600 space-y-0.5">
                      <p className="font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                      <p>{order.shippingAddress.address}</p>
                      <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
                      <p>{order.shippingAddress.phone}</p>
                    </div>
                    <div className="mt-3 p-3 bg-green-50 rounded-lg">
                      <p className="text-xs font-medium text-green-700">Payment: Cash on Delivery</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
