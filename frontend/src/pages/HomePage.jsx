// HomePage.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../redux/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const dispatch = useDispatch();
  const { items: products, loading } = useSelector((s) => s.products);

  useEffect(() => {
    dispatch(fetchProducts({ isFeatured: true, limit: 8 }));
  }, [dispatch]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ background: '#2563eb', borderRadius: 16, padding: '48px 40px', marginBottom: 48, color: '#fff' }}>
        <h1 style={{ fontSize: 40, fontWeight: 800, marginBottom: 12 }}>Shop the Latest</h1>
        <p style={{ fontSize: 18, opacity: 0.85, marginBottom: 24 }}>Top brands, best prices, fast delivery.</p>
        <Link to="/products" style={{ background: '#fff', color: '#2563eb', padding: '12px 28px', borderRadius: 8, fontWeight: 700, fontSize: 15 }}>
          Browse Products
        </Link>
      </div>

      <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>Featured Products</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 }}>
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
};

export default HomePage;
