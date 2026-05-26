import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { updateCartItem, removeFromCart, applyCoupon, removeCoupon } from '../redux/slices/cartSlice';
import { toast } from 'react-toastify';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, coupon, discountAmount } = useSelector((s) => s.cart);
  const [couponCode, setCouponCode] = useState('');

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shippingPrice = subtotal >= 500 ? 0 : 50;
  const taxPrice = parseFloat((subtotal * 0.18).toFixed(2));
  const total = subtotal + shippingPrice + taxPrice - (discountAmount || 0);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    const result = await dispatch(applyCoupon({ code: couponCode, cartTotal: subtotal }));
    if (applyCoupon.fulfilled.match(result)) toast.success('Coupon applied!');
    else toast.error(result.payload);
  };

  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <h2 style={{ fontSize: 22, marginBottom: 16 }}>Your cart is empty</h2>
        <Link to="/products" style={{ color: '#2563eb', fontWeight: 600 }}>Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>Shopping Cart</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32 }}>
        <div>
          {items.map((item) => (
            <div key={item.product._id || item.product} style={{ display: 'flex', gap: 16, padding: 16, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, marginBottom: 12 }}>
              <img src={item.product?.images?.[0]?.url || '/placeholder.jpg'} alt={item.product?.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600 }}>{item.product?.name}</p>
                <p style={{ color: '#6b7280', fontSize: 14 }}>₹{item.price.toLocaleString('en-IN')}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <button onClick={() => dispatch(updateCartItem({ productId: item.product._id || item.product, quantity: item.quantity - 1 }))}
                    style={qtyBtn}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => dispatch(updateCartItem({ productId: item.product._id || item.product, quantity: item.quantity + 1 }))}
                    style={qtyBtn}>+</button>
                  <button onClick={() => dispatch(removeFromCart(item.product._id || item.product))}
                    style={{ marginLeft: 16, color: '#ef4444', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer' }}>
                    Remove
                  </button>
                </div>
              </div>
              <p style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>

        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, height: 'fit-content' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>Order Summary</h2>
          <div style={row}><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
          <div style={row}><span>Shipping</span><span>{shippingPrice === 0 ? 'Free' : `₹${shippingPrice}`}</span></div>
          <div style={row}><span>Tax (18%)</span><span>₹{taxPrice.toLocaleString('en-IN')}</span></div>
          {discountAmount > 0 && <div style={{ ...row, color: '#16a34a' }}><span>Discount ({coupon?.code})</span><span>−₹{discountAmount.toLocaleString('en-IN')}</span></div>}
          <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '12px 0' }} />
          <div style={{ ...row, fontWeight: 700, fontSize: 17 }}><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>

          {/* Coupon input */}
          {!coupon ? (
            <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Coupon code" style={{ flex: 1, padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13 }} />
              <button onClick={handleApplyCoupon}
                style={{ padding: '10px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13 }}>
                Apply
              </button>
            </div>
          ) : (
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: '#16a34a', fontWeight: 500 }}>✓ {coupon.code} applied</span>
              <button onClick={() => dispatch(removeCoupon())} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13 }}>Remove</button>
            </div>
          )}

          <button onClick={() => navigate('/checkout')}
            style={{ width: '100%', marginTop: 20, padding: 14, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

const qtyBtn = { width: 32, height: 32, border: '1px solid #d1d5db', borderRadius: 6, background: '#f9fafb', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const row = { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 15 };

export default CartPage;
