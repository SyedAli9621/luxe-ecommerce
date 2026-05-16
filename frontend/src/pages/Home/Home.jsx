import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import { ProductCardSkeleton } from '../../components/LoadingSpinner/LoadingSpinner';

const CATS = [
  { name:'Men',         emoji:'👔', bg:'bg-blue-50',   text:'text-blue-700' },
  { name:'Women',       emoji:'👗', bg:'bg-pink-50',   text:'text-pink-700' },
  { name:'Kids',        emoji:'🧸', bg:'bg-yellow-50', text:'text-yellow-700' },
  { name:'Electronics', emoji:'💻', bg:'bg-purple-50', text:'text-purple-700' },
  { name:'Shoes',       emoji:'👟', bg:'bg-green-50',  text:'text-green-700' },
  { name:'Other',       emoji:'🛍️', bg:'bg-orange-50', text:'text-orange-700' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    api.get('/api/products?featured=true&limit=8')
      .then(res => setFeatured(res.data.products || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <span className="inline-block bg-orange-600/20 text-orange-300 text-xs font-medium px-3 py-1 rounded-full uppercase tracking-wider mb-6">New Season 2025</span>
            <h1 className="text-5xl sm:text-6xl font-bold leading-tight mb-6" style={{fontFamily:'Playfair Display,serif'}}>
              Style That<br />
              <span className="text-orange-400">Speaks Volumes</span>
            </h1>
            <p className="text-gray-300 text-lg mb-8 leading-relaxed">
              Discover curated fashion and lifestyle products. From everyday essentials to statement pieces.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/products" className="bg-orange-600 hover:bg-orange-700 text-white font-medium px-8 py-3.5 rounded-lg transition-colors">Shop Now →</Link>
              <Link to="/category/Women" className="border border-white/30 hover:border-orange-400 hover:text-orange-400 text-white font-medium px-8 py-3.5 rounded-lg transition-colors">New Arrivals</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>Shop by Category</h2>
          <p className="text-gray-500 mt-2">Browse our curated collections</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATS.map(cat => (
            <Link key={cat.name} to={`/category/${cat.name}`}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl ${cat.bg} hover:scale-105 transition-transform duration-200`}>
              <span className="text-3xl mb-2">{cat.emoji}</span>
              <span className={`text-sm font-semibold ${cat.text}`}>{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>Featured Products</h2>
            <p className="text-gray-500 mt-1">Hand-picked favourites</p>
          </div>
          <Link to="/products" className="text-orange-600 hover:text-orange-700 text-sm font-medium">View all →</Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({length:8}).map((_,i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4">🛍️</p>
            <p className="font-medium">No featured products yet.</p>
            <Link to="/products" className="btn-primary mt-4 inline-block">Browse Products</Link>
          </div>
        )}
      </section>

      {/* Value props */}
      <section className="bg-gray-50 py-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              {icon:'🚚', title:'Free Shipping', desc:'On orders over ₹999'},
              {icon:'↩️', title:'Easy Returns',  desc:'30-day return policy'},
              {icon:'🔒', title:'Secure Checkout',desc:'Your data is safe'},
              {icon:'💬', title:'24/7 Support',   desc:"We're always here"},
            ].map(item => (
              <div key={item.title} className="flex flex-col items-center">
                <span className="text-3xl mb-2">{item.icon}</span>
                <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
