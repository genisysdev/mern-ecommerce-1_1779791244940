import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts } from '../redux/slices/productSlice';
import ProductCard from '../components/product/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Footwear', 'Home', 'Books'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const ProductListPage = () => {
  const dispatch = useDispatch();
  const { items: products, loading, pages, page } = useSelector((s) => s.products);
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || 'newest',
    search: searchParams.get('search') || '',
    page: searchParams.get('page') || 1,
  });

  const applyFilters = useCallback(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    setSearchParams(params);
    dispatch(fetchProducts(params));
  }, [filters, dispatch, setSearchParams]);

  useEffect(() => { applyFilters(); }, [filters.category, filters.sort, filters.page]);

  const handleSearch = (e) => {
    e.preventDefault();
    applyFilters();
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px', display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32 }}>
      {/* Sidebar filters */}
      <aside>
        <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Category</h3>
        {CATEGORIES.map((cat) => (
          <label key={cat} style={{ display: 'block', marginBottom: 8, cursor: 'pointer' }}>
            <input
              type="radio" name="category" value={cat}
              checked={filters.category === cat}
              onChange={() => setFilters({ ...filters, category: cat, page: 1 })}
              style={{ marginRight: 8 }}
            />
            {cat}
          </label>
        ))}
        <button onClick={() => setFilters({ ...filters, category: '' })} style={{ marginTop: 8, fontSize: 13, color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer' }}>
          Clear filter
        </button>
      </aside>

      {/* Main content */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, gap: 12 }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: 1 }}>
            <input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search products..."
              style={{ flex: 1, padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 }}
            />
            <button type="submit" style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600 }}>
              Search
            </button>
          </form>
          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
            style={{ padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8 }}
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {loading ? <p>Loading...</p> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
            {/* Pagination */}
            {pages > 1 && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 32 }}>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => setFilters({ ...filters, page: n })}
                    style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #d1d5db', background: page === n ? '#2563eb' : '#fff', color: page === n ? '#fff' : '#111', fontWeight: page === n ? 700 : 400 }}>
                    {n}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductListPage;
