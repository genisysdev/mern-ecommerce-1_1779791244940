import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';

const StatCard = ({ label, value, color }) => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
    <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>{label}</p>
    <p style={{ fontSize: 28, fontWeight: 800, color: color || '#111827' }}>{value}</p>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>Admin Dashboard</h1>
      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        {[
          { to: '/admin/orders', label: 'Manage Orders' },
          { to: '/admin/products', label: 'Manage Products' },
        ].map((link) => (
          <Link key={link.to} to={link.to}
            style={{ padding: '10px 20px', background: '#2563eb', color: '#fff', borderRadius: 8, fontWeight: 600, fontSize: 14 }}>
            {link.label}
          </Link>
        ))}
      </div>

      {loading ? <p>Loading stats...</p> : stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          <StatCard label="Total Orders" value={stats.totalOrders} color="#2563eb" />
          <StatCard label="Total Users" value={stats.totalUsers} color="#7c3aed" />
          <StatCard label="Active Products" value={stats.totalProducts} color="#0891b2" />
          <StatCard label="Total Revenue" value={`₹${stats.totalRevenue?.toLocaleString('en-IN')}`} color="#16a34a" />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
