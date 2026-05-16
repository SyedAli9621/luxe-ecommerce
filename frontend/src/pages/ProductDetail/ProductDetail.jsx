import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';

export default function ProductDetail() {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { addToCart } = useCart();
  const { user }      = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [imgIdx,  setImgIdx]  = useState(0);
  const [qty,     setQty]     = useState(1);
  const [adding,  setAdding]  = useState(false);

  useEffect(() => {
    api.get(`/api/products/${id}`)
      .then(res => setProduct(res.data))
      .catch(() => setError('Product not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    await addToCart({ ...product, id: product._id, _id: product._id }, qty);
    setAdding(false);
  };

  if (loading) return <LoadingSpinner />;
  if (error || !product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-5xl">😕</p>
      <p className="text-lg font-medium text-gray-700">{error || 'Product not found'}</p>
      <Link to="/products" className="btn-primary">Back to Products</Link>
    </div>
  );

  const discount = product.originalPrice > product.price
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-orange-600">Home</Link><span>/</span>
        <Link to="/products" className="hover:text-orange-600">Products</Link><span>/</span>
        <Link to={`/category/${product.category}`} className="hover:text-orange-600">{product.category}</Link><span>/</span>
        <span className="text-gray-900 truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden">
            {product.images?.[imgIdx] ? (
              <img src={product.images[imgIdx]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-6xl">📦</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={`w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-colors ${i === imgIdx ? 'border-orange-600' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <Link to={`/category/${product.category}`} className="badge bg-orange-50 text-orange-600 text-xs uppercase tracking-wider mb-2 inline-block">
              {product.category}
            </Link>
            <h1 className="text-3xl font-bold text-gray-900" style={{fontFamily:'Playfair Display,serif'}}>{product.name}</h1>
            {product.brand && <p className="text-gray-500 mt-1">by <span className="font-medium">{product.brand}</span></p>}
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-gray-900">₹{product.price?.toLocaleString()}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-xl text-gray-400 line-through">₹{product.originalPrice?.toLocaleString()}</span>
                <span className="badge bg-red-100 text-red-600">{discount}% off</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
            </span>
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          {product.stock > 0 && (
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-lg">−</button>
                <span className="w-12 text-center text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q+1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-lg">+</button>
              </div>
              <button onClick={handleAddToCart} disabled={adding} className="flex-1 btn-primary py-3 text-base">
                {adding ? 'Adding to Cart…' : 'Add to Cart'}
              </button>
            </div>
          )}

          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {product.tags.map(tag => <span key={tag} className="badge bg-gray-100 text-gray-600 text-xs">{tag}</span>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
