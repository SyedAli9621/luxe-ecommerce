import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-orange-600 rounded-md flex items-center justify-center">
                <span className="text-white font-bold text-xs">L</span>
              </div>
              <span className="text-white font-bold text-lg">LUXE</span>
            </div>
            <p className="text-sm">Curated fashion delivered to your door.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Categories</h4>
            <div className="space-y-1">
              {['Men','Women','Kids','Electronics','Shoes','Other'].map(c => (
                <Link key={c} to={`/category/${c}`} className="block text-sm hover:text-orange-400">{c}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Account</h4>
            <div className="space-y-1">
              <Link to="/login"  className="block text-sm hover:text-orange-400">Sign In</Link>
              <Link to="/signup" className="block text-sm hover:text-orange-400">Sign Up</Link>
              <Link to="/orders" className="block text-sm hover:text-orange-400">My Orders</Link>
              <Link to="/cart"   className="block text-sm hover:text-orange-400">Cart</Link>
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Info</h4>
            <div className="space-y-1 text-sm">
              <p>Cash on Delivery</p>
              <p>Free shipping ₹999+</p>
              <p>30-day returns</p>
              <p>Secure checkout</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} LUXE Ecommerce. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
