import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const emptyForm = { name: '', slug: '', description: '', price: '', comparePrice: '', category: '', brand: '', countInStock: '', sku: '' };

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchProducts = () => {
    setLoading(true);
    api.get('/products?limit=50')
      .then(({ data }) => setProducts(data.products))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        toast.success('Product updated');
      } else {
        await api.post('/products', form);
        toast.success('Product created');
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({ name: product.name, slug: product.slug, description: product.description, price: product.price, comparePrice: product.comparePrice || '', category: product.category, brand: product.brand, countInStock: product.countInStock, sku: product.sku || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product removed');
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  const inputStyle = { display: 'block', width: '100%', padding: '9px 12px', marginBottom: 10, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Products</h1>
        <button onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}
          style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
          + Add Product
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontWeight: 600, marginBottom: 16 }}>{editingId ? 'Edit Product' : 'New Product'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
            {[['name', 'Name'], ['slug', 'Slug'], ['brand', 'Brand'], ['category', 'Category'], ['price', 'Price (₹)'], ['comparePrice', 'Compare Price (₹)'], ['countInStock', 'Stock'], ['sku', 'SKU']].map(([key, label]) => (
              <div key={key}>
                <label style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>{label}</label>
                <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required={key !== 'comparePrice' && key !== 'sku'} style={inputStyle} />
              </div>
            ))}
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={3}
                style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: 12 }}>
              <button type="submit" style={{ padding: '10px 24px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
                {editingId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: '10px 24px', background: '#f3f4f6', color: '#374151', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? <p>Loading...</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Name', 'Category', 'Brand', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px', fontWeight: 500 }}>{p.name}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{p.category}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{p.brand}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>₹{p.price?.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ color: p.countInStock > 0 ? '#16a34a' : '#ef4444', fontWeight: 600 }}>{p.countInStock}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: p.isActive !== false ? '#dcfce7' : '#fee2e2', color: p.isActive !== false ? '#16a34a' : '#ef4444' }}>
                      {p.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', display: 'flex', gap: 8 }}>
                    <button onClick={() => handleEdit(p)}
                      style={{ padding: '6px 14px', background: '#f3f4f6', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(p._id)}
                      style={{ padding: '6px 14px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
