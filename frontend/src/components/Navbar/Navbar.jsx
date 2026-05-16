import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const CATS = ['Men','Women','Kids','Electronics','Shoes','Other'];

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { navigate(`/products?search=${encodeURIComponent(search.trim())}`); setSearch(''); }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">L</span>
            </div>
            <span className="font-bold text-xl hidden sm:block" style={{fontFamily:'Playfair Display,serif'}}>LUXE</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
            <div className="relative w-full">
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
              </button>
            </div>
          </form>

          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-gray-700 hover:text-orange-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">{cartCount > 9 ? '9+' : cartCount}</span>}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setProfileOpen(o=>!o)} className="flex items-center gap-2 text-sm font-medium">
                  <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:block">{user.name?.split(' ')[0]}</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-50">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link to="/orders" onClick={()=>setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50">My Orders</Link>
                    {isAdmin && <Link to="/admin" onClick={()=>setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 text-orange-600 font-medium">Admin Dashboard</Link>}
                    <button onClick={() => { logout(); setProfileOpen(false); navigate('/'); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-red-500">Sign Out</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-orange-600 hidden sm:block">Sign In</Link>
                <Link to="/signup" className="btn-primary py-2 px-4 text-sm">Sign Up</Link>
              </div>
            )}

            <button onClick={()=>setMenuOpen(o=>!o)} className="md:hidden p-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}/></svg>
            </button>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 pb-2 overflow-x-auto">
          <Link to="/products" className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${location.pathname==='/products' ? 'bg-orange-50 text-orange-700' : 'text-gray-600 hover:text-orange-600 hover:bg-gray-50'}`}>All Products</Link>
          {CATS.map(c => (
            <Link key={c} to={`/category/${c}`} className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${location.pathname===`/category/${c}` ? 'bg-orange-50 text-orange-700' : 'text-gray-600 hover:text-orange-600 hover:bg-gray-50'}`}>{c}</Link>
          ))}
        </nav>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="relative mb-3">
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..." className="w-full border border-gray-200 rounded-xl px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            <Link to="/products" className="badge bg-gray-100 text-gray-700">All</Link>
            {CATS.map(c => <Link key={c} to={`/category/${c}`} onClick={()=>setMenuOpen(false)} className="badge bg-gray-100 text-gray-700">{c}</Link>)}
          </div>
        </div>
      )}
    </header>
  );
}
