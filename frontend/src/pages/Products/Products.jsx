import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useParams } from 'react-router-dom';
import api from '../../utils/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import { ProductCardSkeleton } from '../../components/LoadingSpinner/LoadingSpinner';

const CATEGORIES = ['All','Men','Women','Kids','Electronics','Shoes','Other'];
const SORTS = [
  { value:'createdAt_DESC', label:'Newest' },
  { value:'price_ASC',      label:'Price: Low to High' },
  { value:'price_DESC',     label:'Price: High to Low' },
];

export default function Products() {
  const { cat } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products,   setProducts]   = useState([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  const category = cat || searchParams.get('category') || 'All';
  const search   = searchParams.get('search')   || '';
  const page     = Number(searchParams.get('page')) || 1;
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'All') next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const params = { page, limit: 12 };
      if (category !== 'All') params.category = category;
      if (search)   params.search   = search;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      const res = await api.get('/api/products', { params });
      setProducts(res.data.products   || []);
      setTotal(res.data.total         || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError('Failed to load products. Please try again.');
    } finally { setLoading(false); }
  }, [category, search, page, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const applyPrice = () => {
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin); else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax); else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>
          {category !== 'All' ? category : search ? `Results for "${search}"` : 'All Products'}
        </h1>
        {!loading && <p className="text-gray-500 text-sm mt-1">{total} product{total !== 1 ? 's' : ''} found</p>}
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-56 flex-shrink-0 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Category</h3>
            <div className="space-y-1">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => updateParam('category', c)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === c ? 'bg-orange-50 text-orange-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Price Range</h3>
            <div className="space-y-2">
              <input type="number" placeholder="Min ₹" value={localMin} onChange={e=>setLocalMin(e.target.value)} className="input text-sm py-2" />
              <input type="number" placeholder="Max ₹" value={localMax} onChange={e=>setLocalMax(e.target.value)} className="input text-sm py-2" />
              <button onClick={applyPrice} className="w-full btn-primary py-2 text-sm">Apply</button>
              {(minPrice || maxPrice) && (
                <button onClick={() => { setLocalMin(''); setLocalMax(''); const n = new URLSearchParams(searchParams); n.delete('minPrice'); n.delete('maxPrice'); setSearchParams(n); }} className="w-full text-sm text-gray-500 hover:text-red-500">Clear Price</button>
              )}
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {error && <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm mb-6">{error}</div>}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({length:12}).map((_,i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 text-gray-400">
              <p className="text-6xl mb-4">🔍</p>
              <p className="font-medium text-lg">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({length: totalPages}, (_,i) => i+1).map(p => (
                <button key={p} onClick={() => { const n = new URLSearchParams(searchParams); n.set('page', p); setSearchParams(n); }}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${page === p ? 'bg-orange-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
