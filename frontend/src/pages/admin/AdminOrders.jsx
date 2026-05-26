import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const VALID_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
  Refunded: [],
};

const STATUS_COLORS = {
  Pending: '#f59e0b', Confirmed: '#3b82f6', Processing: '#8b5cf6',
  Shipped: '#06b6d4', Delivered: '#16a34a', Cancelled: '#ef4444', Refunded: '#6b7280',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    const params = new URLSearchParams({ page, ...(statusFilter && { status: statusFilter }) }).toString();
    api.get(`/admin/orders?${params}`)
      .then(({ data }) => { setOrders(data.orders); setPages(data.pages); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order updated to ${newStatus}`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 20 }}>Orders</h1>

      <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        style={{ padding: '10px 14px', border: '1px solid #d1d5db', borderRadius: 8, marginBottom: 20 }}>
        <option value="">All Statuses</option>
        {Object.keys(VALID_TRANSITIONS).map((s) => <option key={s} value={s}>{s}</option>)}
      </select>

      {loading ? <p>Loading...</p> : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 12, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
            <thead>
              <tr style={{ background: '#f9fafb' }}>
                {['Order ID', 'Customer', 'Total', 'Payment', 'Status', 'Date', 'Action'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#6b7280', borderBottom: '1px solid #e5e7eb' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px', fontSize: 13, fontFamily: 'monospace' }}>#{order._id?.slice(-8).toUpperCase()}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13 }}>{order.user?.name}<br /><span style={{ color: '#9ca3af', fontSize: 12 }}>{order.user?.email}</span></td>
                  <td style={{ padding: '14px 16px', fontWeight: 600 }}>₹{order.totalPrice?.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: order.paymentStatus === 'Paid' ? '#dcfce7' : '#fef3c7', color: order.paymentStatus === 'Paid' ? '#16a34a' : '#92400e' }}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: (STATUS_COLORS[order.orderStatus] || '#6b7280') + '20', color: STATUS_COLORS[order.orderStatus] || '#6b7280' }}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <select
                      onChange={(e) => e.target.value && handleStatusUpdate(order._id, e.target.value)}
                      defaultValue=""
                      disabled={VALID_TRANSITIONS[order.orderStatus]?.length === 0}
                      style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13 }}>
                      <option value="" disabled>Move to...</option>
                      {(VALID_TRANSITIONS[order.orderStatus] || []).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 24 }}>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button key={n} onClick={() => setPage(n)}
              style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #d1d5db', background: page === n ? '#2563eb' : '#fff', color: page === n ? '#fff' : '#111', fontWeight: page === n ? 700 : 400, cursor: 'pointer' }}>
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
