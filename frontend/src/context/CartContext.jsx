import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setLoading(true);
      api.get('/api/cart')
        .then(res => setItems(res.data.items || []))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      try { setItems(JSON.parse(localStorage.getItem('guestCart')) || []); }
      catch { setItems([]); }
    }
  }, [user]);

  const addToCart = useCallback(async (product, quantity = 1) => {
    if (!user) {
      setItems(prev => {
        const idx = prev.findIndex(i => i.productId === product.id || i.productId === product._id);
        let updated;
        if (idx > -1) {
          updated = prev.map((item, i) => i === idx ? { ...item, quantity: item.quantity + quantity } : item);
        } else {
          updated = [...prev, { productId: product._id || product.id, name: product.name, price: product.price, image: product.images?.[0] || '', category: product.category, quantity }];
        }
        localStorage.setItem('guestCart', JSON.stringify(updated));
        return updated;
      });
      toast.success('Added to cart');
      return;
    }
    try {
      const res = await api.post('/api/cart/add', { productId: product._id || product.id, quantity });
      setItems(res.data.cart.items || []);
      toast.success('Added to cart');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add to cart');
    }
  }, [user]);

  const updateQuantity = useCallback(async (productId, quantity) => {
    if (!user) {
      setItems(prev => {
        const updated = quantity <= 0 ? prev.filter(i => i.productId !== productId) : prev.map(i => i.productId === productId ? { ...i, quantity } : i);
        localStorage.setItem('guestCart', JSON.stringify(updated));
        return updated;
      });
      return;
    }
    try {
      const res = await api.put('/api/cart/update', { productId, quantity });
      setItems(res.data.cart.items || []);
    } catch (err) { toast.error('Failed to update cart'); }
  }, [user]);

  const removeFromCart = useCallback(async (productId) => {
    if (!user) {
      setItems(prev => { const u = prev.filter(i => i.productId !== productId); localStorage.setItem('guestCart', JSON.stringify(u)); return u; });
      toast.success('Removed');
      return;
    }
    try {
      const res = await api.delete(`/api/cart/remove/${productId}`);
      setItems(res.data.cart.items || []);
      toast.success('Removed');
    } catch (err) { toast.error('Failed to remove'); }
  }, [user]);

  const clearCart = useCallback(async () => {
    if (!user) { setItems([]); localStorage.removeItem('guestCart'); return; }
    try { await api.delete('/api/cart/clear'); setItems([]); } catch {}
  }, [user]);

  const cartTotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, loading, cartTotal, cartCount, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
