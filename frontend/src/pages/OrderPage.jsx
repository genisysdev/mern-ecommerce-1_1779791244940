import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import { fetchOrderById } from '../redux/slices/orderSlice';

const STATUS_COLORS = {
  Pending: '#f59e0b', Confirmed: '#3b82f6', Processing: '#8b5cf6',
  Shipped: '#06b6d4', Delivered: '#16a34a', Cancelled: '#ef4444', Refunded: '#6b7280',
};

const OrderPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { order, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchOrderById(id)); }, [id, dispatch]);

  if (loading || !order) return <div style={{ padding: 40, textAlign: 'center' }}>Loading order...</div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Order #{order._id?.slice(-8).toUpperCase()}</h1>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <span style={{ padding: '6px 14px', borderRadius: 20, background: STATUS_COLORS[order.orderStatus] + '20', color: STATUS_COLORS[order.orderStatus], fontWeight: 600, fontSize: 14 }}>
          {order.orderStatus}
        </span>
        <span style={{ padding: '6px 14px', borderRadius: 20, background: order.paymentStatus === 'Paid' ? '#16a34a20' : '#f59e0b20', color: order.paymentStatus === 'Paid' ? '#16a34a' : '#f59e0b', fontWeight: 600, fontSize: 14 }}>
          {order.paymentStatus}
        </span>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 16 }}>
        <h2 style={{ fontWeight: 600, marginBottom: 16 }}>Items</h2>
        {order.items?.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
            <span>{item.name} × {item.quantity}</span>
            <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
          </div>
        ))}
        <div style={{ marginTop: 12, textAlign: 'right', fontWeight: 700, fontSize: 17 }}>
          Total: ₹{order.totalPrice?.toLocaleString('en-IN')}
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
        <h2 style={{ fontWeight: 600, marginBottom: 12 }}>Shipping Address</h2>
        <p>{order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
        <p>{order.shippingAddress?.state} - {order.shippingAddress?.postalCode}</p>
        <p>{order.shippingAddress?.country}</p>
      </div>
    </div>
  );
};

export default OrderPage;
