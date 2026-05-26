import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductBySlug } from '../redux/slices/productSlice';
import { addToCart } from '../redux/slices/cartSlice';
import { toast } from 'react-toastify';
import api from '../utils/api';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { product, loading } = useSelector((s) => s.products);
  const { userInfo } = useSelector((s) => s.auth);

  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchProductBySlug(slug));
    setSelectedImage(0);
  }, [slug, dispatch]);

  const handleAddToCart = useCallback(() => {
    dispatch(addToCart({ productId: product._id, quantity: qty }))
      .unwrap()
      .then(() => toast.success('Added to cart'))
      .catch((err) => toast.error(err));
  }, [dispatch, product?._id, qty]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, review);
      toast.success('Review submitted');
      dispatch(fetchProductBySlug(slug));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !product) return <div style={{ padding: 60, textAlign: 'center' }}>Loading...</div>;

  const discountPct = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100) : null;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 48 }}>
        {/* Images */}
        <div>
          <div style={{ aspectRatio: '1', background: '#f3f4f6', borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
            <img src={product.images?.[selectedImage]?.url || '/placeholder.jpg'}
              alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: 8 }}>
              {product.images.map((img, i) => (
                <img key={i} src={img.url} alt={img.alt} onClick={() => setSelectedImage(i)}
                  style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, cursor: 'pointer', border: selectedImage === i ? '2px solid #2563eb' : '2px solid transparent' }} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p style={{ color: '#6b7280', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>{product.brand}</p>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 12 }}>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{ color: '#f59e0b' }}>{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
            <span style={{ color: '#6b7280', fontSize: 14 }}>({product.numReviews} reviews)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <span style={{ fontSize: 28, fontWeight: 800 }}>₹{product.price.toLocaleString('en-IN')}</span>
            {product.comparePrice && <span style={{ fontSize: 18, color: '#9ca3af', textDecoration: 'line-through' }}>₹{product.comparePrice.toLocaleString('en-IN')}</span>}
            {discountPct && <span style={{ background: '#dcfce7', color: '#16a34a', padding: '3px 10px', borderRadius: 20, fontSize: 13, fontWeight: 600 }}>{discountPct}% off</span>}
          </div>
          <p style={{ color: '#374151', lineHeight: 1.7, marginBottom: 24 }}>{product.description}</p>
          {product.countInStock > 0 ? (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))}
                style={{ padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 }}>
                {Array.from({ length: Math.min(product.countInStock, 10) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>Qty: {n}</option>
                ))}
              </select>
              <button onClick={handleAddToCart}
                style={{ flex: 1, padding: '12px 0', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>
                Add to Cart
              </button>
            </div>
          ) : (
            <p style={{ color: '#ef4444', fontWeight: 600, marginBottom: 20 }}>Out of Stock</p>
          )}
          <p style={{ fontSize: 13, color: product.countInStock > 5 ? '#16a34a' : '#f59e0b', fontWeight: 500 }}>
            {product.countInStock > 5 ? `In Stock (${product.countInStock} available)` : product.countInStock > 0 ? `Only ${product.countInStock} left!` : 'Out of Stock'}
          </p>
        </div>
      </div>

      {/* Reviews */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 20 }}>Customer Reviews</h2>
        {product.reviews?.length === 0 && <p style={{ color: '#6b7280' }}>No reviews yet. Be the first to review!</p>}
        {product.reviews?.map((r, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: 600 }}>{r.name}</span>
              <span style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            <p style={{ color: '#374151', fontSize: 14 }}>{r.comment}</p>
          </div>
        ))}

        {userInfo && (
          <form onSubmit={handleSubmitReview} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginTop: 20 }}>
            <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Write a Review</h3>
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
              style={{ display: 'block', width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, marginBottom: 12 }}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
            </select>
            <textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Share your experience with this product..."
              rows={4} required
              style={{ display: 'block', width: '100%', padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, resize: 'vertical', boxSizing: 'border-box', marginBottom: 12 }} />
            <button type="submit" disabled={submittingReview}
              style={{ padding: '10px 28px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
