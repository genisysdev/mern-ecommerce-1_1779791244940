import React, { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../redux/slices/cartSlice';
import { toast } from 'react-toastify';

const ProductCard = React.memo(({ product }) => {
  const dispatch = useDispatch();

  const handleAddToCart = useCallback(() => {
    dispatch(addToCart({ productId: product._id, quantity: 1 }))
      .unwrap()
      .then(() => toast.success(`${product.name} added to cart`))
      .catch((err) => toast.error(err));
  }, [dispatch, product._id, product.name]);

  const discountedPrice = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  return (
    <div style={styles.card}>
      <Link to={`/products/${product.slug}`} style={styles.imageWrapper}>
        <img
          src={product.images?.[0]?.url || '/placeholder.jpg'}
          alt={product.images?.[0]?.alt || product.name}
          style={styles.image}
          loading="lazy"
        />
        {discountedPrice && <span style={styles.badge}>{discountedPrice}% OFF</span>}
      </Link>
      <div style={styles.body}>
        <p style={styles.brand}>{product.brand}</p>
        <Link to={`/products/${product.slug}`} style={styles.name}>
          {product.name}
        </Link>
        <div style={styles.ratingRow}>
          <span style={styles.stars}>{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
          <span style={styles.numReviews}>({product.numReviews})</span>
        </div>
        <div style={styles.priceRow}>
          <span style={styles.price}>₹{product.price.toLocaleString('en-IN')}</span>
          {product.comparePrice && (
            <span style={styles.comparePrice}>₹{product.comparePrice.toLocaleString('en-IN')}</span>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          disabled={product.countInStock === 0}
          style={{ ...styles.btn, opacity: product.countInStock === 0 ? 0.5 : 1 }}
        >
          {product.countInStock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
});

const styles = {
  card: { border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden', background: '#fff', transition: 'box-shadow 0.2s' },
  imageWrapper: { display: 'block', position: 'relative', aspectRatio: '1', overflow: 'hidden' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  badge: { position: 'absolute', top: 8, left: 8, background: '#ef4444', color: '#fff', fontSize: 12, padding: '2px 8px', borderRadius: 20, fontWeight: 600 },
  body: { padding: '12px 16px 16px' },
  brand: { fontSize: 12, color: '#6b7280', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { display: 'block', fontSize: 15, fontWeight: 500, color: '#111827', textDecoration: 'none', marginBottom: 6, lineHeight: 1.4 },
  ratingRow: { display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 },
  stars: { color: '#f59e0b', fontSize: 14 },
  numReviews: { fontSize: 12, color: '#6b7280' },
  priceRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 },
  price: { fontSize: 17, fontWeight: 700, color: '#111827' },
  comparePrice: { fontSize: 13, color: '#9ca3af', textDecoration: 'line-through' },
  btn: { width: '100%', padding: '10px 0', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer' },
};

export default ProductCard;
