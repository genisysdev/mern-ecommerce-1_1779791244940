import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../redux/slices/orderSlice';

const STATUS_COLORS = {
  Pending: '#f59e0b', Confirmed: '#3b82f6', Processing: '#8b5cf6',
  Shipped: '#06b6d4', Delivered: '#16a34a', Cancelled: '#ef4444', Refunded: '#6b7280',
};

const MyOrdersPage = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading orders...</div>;

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24 }}>My Orders</h1>
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p style={{ color: '#6b7280', marginBottom: 16 }}>You haven't placed any orders yet.</p>
          <Link to="/products" style={{ color: '#2563eb', fontWeight: 600 }}>Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((order) => (
            <Link to={`/order/${order._id}`} key={order._id}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 20, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, textDecoration: 'none', color: 'inherit' }}>
              <div>
                <p style={{ fontWeight: 600, marginBottom: 4 }}>#{order._id?.slice(-8).toUpperCase()}</p>
                <p style={{ fontSize: 13, color: '#6b7280' }}>{new Date(order.createdAt).toLocaleDateString()} · {order.items?.length} item(s)</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 600, background: (STATUS_COLORS[order.orderStatus] || '#6b7280') + '20', color: STATUS_COLORS[order.orderStatus] || '#6b7280', marginBottom: 6 }}>
                  {order.orderStatus}
                </span>
                <p style={{ fontWeight: 700 }}>₹{order.totalPrice?.toLocaleString('en-IN')}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
