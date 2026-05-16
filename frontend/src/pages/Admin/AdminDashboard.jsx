import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

const CATS = ['Men','Women','Kids','Electronics','Shoes','Other'];
const STATUS_COLORS = { pending:'bg-yellow-100 text-yellow-700', processing:'bg-blue-100 text-blue-700', shipped:'bg-purple-100 text-purple-700', delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700' };

// ── Overview ──────────────────────────────────────────────────────────────────
function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/stats')
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label:'Total Users',    value: stats.totalUsers,    icon:'👥', bg:'bg-blue-50',   text:'text-blue-700' },
          { label:'Total Products', value: stats.totalProducts, icon:'📦', bg:'bg-purple-50', text:'text-purple-700' },
          { label:'Total Orders',   value: stats.totalOrders,   icon:'🛒', bg:'bg-orange-50', text:'text-orange-700' },
          { label:'Revenue',        value:`₹${stats.totalRevenue?.toLocaleString()}`, icon:'💰', bg:'bg-green-50', text:'text-green-700' },
        ].map(s => (
          <div key={s.label} className="card p-5">
            <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center text-xl mb-3`}>{s.icon}</div>
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-bold text-lg text-gray-900 mb-4" style={{fontFamily:'Playfair Display,serif'}}>Recent Orders</h3>
          <div className="space-y-3">
            {stats.recentOrders?.length > 0 ? stats.recentOrders.map(o => (
              <div key={o._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium">#{o._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">{o.userName} · {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">₹{o.totalAmount?.toLocaleString()}</p>
                  <span className={`badge text-xs ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                </div>
              </div>
            )) : <p className="text-sm text-gray-400">No orders yet</p>}
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-bold text-lg text-gray-900 mb-4" style={{fontFamily:'Playfair Display,serif'}}>Products by Category</h3>
          <div className="space-y-2">
            {Object.entries(stats.productsByCategory || {}).map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">{cat}</span>
                <div className="flex-1 bg-gray-100 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{width:`${(count/stats.totalProducts)*100}%`}} />
                </div>
                <span className="text-sm font-semibold w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Product Form ──────────────────────────────────────────────────────────────
const EMPTY = { name:'', description:'', price:'', originalPrice:'', category:'Men', images:[''], stock:'', brand:'', featured:false, tags:'' };

function ProductForm({ product, onSave, onCancel }) {
  const [form, setForm] = useState(product ? { ...product, images: product.images?.length ? product.images : [''], tags: product.tags?.join(', ') || '' } : EMPTY);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), originalPrice: Number(form.originalPrice)||0, stock: Number(form.stock)||0, images: (form.images||[]).filter(Boolean), tags: form.tags ? form.tags.split(',').map(t=>t.trim()).filter(Boolean) : [] };
      if (product) { await api.put(`/api/products/${product._id}`, payload); toast.success('Product updated!'); }
      else          { await api.post('/api/products', payload);              toast.success('Product created!'); }
      onSave();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to save'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4">
      <h2 className="font-bold text-xl text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>{product ? 'Edit Product' : 'Add New Product'}</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Name *</label>
          <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required className="input" placeholder="Nike Air Max 270" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description *</label>
          <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} required rows={3} className="input resize-none" placeholder="Product description..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Price (₹) *</label>
          <input type="number" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} required min="0" className="input" placeholder="999" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Original Price (₹)</label>
          <input type="number" value={form.originalPrice} onChange={e=>setForm(f=>({...f,originalPrice:e.target.value}))} min="0" className="input" placeholder="1299" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Category *</label>
          <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="input">
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Stock</label>
          <input type="number" value={form.stock} onChange={e=>setForm(f=>({...f,stock:e.target.value}))} min="0" className="input" placeholder="50" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Brand</label>
          <input value={form.brand} onChange={e=>setForm(f=>({...f,brand:e.target.value}))} className="input" placeholder="Nike" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Tags (comma-separated)</label>
          <input value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} className="input" placeholder="casual, summer" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Image URLs</label>
          <div className="space-y-2">
            {(form.images||['']).map((img,i) => (
              <div key={i} className="flex gap-2">
                <input value={img} onChange={e=>{ const imgs=[...form.images]; imgs[i]=e.target.value; setForm(f=>({...f,images:imgs})); }} className="input flex-1" placeholder="https://example.com/image.jpg" />
                {(form.images||[]).length > 1 && <button type="button" onClick={()=>setForm(f=>({...f,images:f.images.filter((_,j)=>j!==i)}))} className="text-red-400 hover:text-red-600 px-2">✕</button>}
              </div>
            ))}
            <button type="button" onClick={()=>setForm(f=>({...f,images:[...(f.images||[]),'']}))} className="text-sm text-orange-600 hover:text-orange-700 font-medium">+ Add image URL</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="featured" checked={form.featured} onChange={e=>setForm(f=>({...f,featured:e.target.checked}))} className="w-4 h-4 accent-orange-600 cursor-pointer" />
          <label htmlFor="featured" className="text-sm font-medium text-gray-700 cursor-pointer">Mark as Featured</label>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : product ? 'Update Product' : 'Create Product'}</button>
        <button type="button" onClick={onCancel} className="btn-outline">Cancel</button>
      </div>
    </form>
  );
}

// ── Admin Products Tab ────────────────────────────────────────────────────────
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [search,   setSearch]   = useState('');

  const fetch = useCallback(() => {
    setLoading(true);
    api.get('/api/products?limit=100')
      .then(res => setProducts(res.data.products || []))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try { await api.delete(`/api/products/${id}`); toast.success('Deleted'); setProducts(prev => prev.filter(p => p._id !== id)); }
    catch { toast.error('Failed to delete'); }
  };

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  if (showForm || editing) return <ProductForm product={editing} onSave={() => { setShowForm(false); setEditing(null); fetch(); }} onCancel={() => { setShowForm(false); setEditing(null); }} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" className="input w-64 py-2 text-sm" />
        <button onClick={() => setShowForm(true)} className="btn-primary py-2 px-4 text-sm">+ Add Product</button>
      </div>
      {loading ? <LoadingSpinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Product','Category','Price','Stock','Featured','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(p => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300">📦</div>}
                      </div>
                      <span className="font-medium text-gray-900 line-clamp-1 max-w-[160px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="badge bg-gray-100 text-gray-600">{p.category}</span></td>
                  <td className="px-4 py-3 font-semibold">₹{p.price?.toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>{p.stock}</span></td>
                  <td className="px-4 py-3">{p.featured ? '⭐' : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <button onClick={() => setEditing(p)} className="text-orange-600 hover:text-orange-700 font-medium text-xs">Edit</button>
                      <button onClick={() => handleDelete(p._id, p.name)} className="text-red-500 hover:text-red-600 font-medium text-xs">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-400"><p className="text-4xl mb-2">📦</p><p>No products found</p></div>}
        </div>
      )}
    </div>
  );
}

// ── Admin Orders Tab ──────────────────────────────────────────────────────────
function AdminOrders() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('');

  useEffect(() => {
    api.get('/api/admin/orders')
      .then(res => setOrders(res.data.orders || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try { await api.put(`/api/admin/orders/${id}`, { status }); setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o)); toast.success('Status updated'); }
    catch { toast.error('Failed to update'); }
  };

  const filtered = filter ? orders.filter(o => o.status === filter) : orders;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {['','pending','processing','shipped','delivered','cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors ${filter===s ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Order ID','Customer','Date','Amount','Status','Update'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(o => (
              <tr key={o._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">#{o._id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3"><p className="font-medium">{o.userName}</p><p className="text-xs text-gray-500">{o.userEmail}</p></td>
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 font-bold">₹{o.totalAmount?.toLocaleString()}</td>
                <td className="px-4 py-3"><span className={`badge ${STATUS_COLORS[o.status]}`}>{o.status}</span></td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={e=>updateStatus(o._id, e.target.value)} className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500">
                    {['pending','processing','shipped','delivered','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400"><p className="text-4xl mb-2">📋</p><p>No orders found</p></div>}
      </div>
    </div>
  );
}

// ── Main Admin Dashboard ──────────────────────────────────────────────────────
export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const tabs = [
    { key:'overview', label:'Overview', icon:'📊', path:'/admin' },
    { key:'products', label:'Products', icon:'📦', path:'/admin/products' },
    { key:'orders',   label:'Orders',   icon:'🛒', path:'/admin/orders' },
  ];

  const active = location.pathname.includes('products') ? 'products' : location.pathname.includes('orders') ? 'orders' : 'overview';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>Admin Dashboard</h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your store</p>
        </div>
        <Link to="/" className="text-sm text-orange-600 hover:text-orange-700 font-medium">← View Store</Link>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-8">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => navigate(tab.path)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${active===tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
            <span>{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {active === 'overview' && <Overview />}
      {active === 'products' && <AdminProducts />}
      {active === 'orders'   && <AdminOrders />}
    </div>
  );
}
