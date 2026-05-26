import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import api from '../utils/api';
import { createOrder } from '../redux/slices/orderSlice';
import { clearCart } from '../redux/slices/cartSlice';
import { toast } from 'react-toastify';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

// Inner payment form — uses Stripe hosted PaymentElement (no raw card data touches our server)
const PaymentForm = ({ orderId, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/order/${orderId}` },
      redirect: 'if_required',
    });

    if (error) {
      toast.error(error.message);
      setProcessing(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        type="submit"
        disabled={!stripe || processing}
        style={styles.payBtn}
      >
        {processing ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};

// Main checkout page
const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, coupon, discountAmount } = useSelector((s) => s.cart);
  const { userInfo } = useSelector((s) => s.auth);

  const [clientSecret, setClientSecret] = useState('');
  const [orderId, setOrderId] = useState('');
  const [step, setStep] = useState('address'); // address | payment
  const [shippingAddress, setShippingAddress] = useState({
    street: '', city: '', state: '', postalCode: '', country: 'India',
  });

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const shippingPrice = subtotal >= 500 ? 0 : 50;
  const taxPrice = parseFloat((subtotal * 0.18).toFixed(2));
  const total = subtotal + shippingPrice + taxPrice - (discountAmount || 0);

  useEffect(() => {
    if (!userInfo) navigate('/login?redirect=checkout');
    if (items.length === 0) navigate('/cart');
  }, [userInfo, items, navigate]);

  const handlePlaceOrder = async () => {
    const orderData = {
      items: items.map((i) => ({ product: i.product._id || i.product, quantity: i.quantity })),
      shippingAddress,
      paymentMethod: 'stripe',
      couponCode: coupon?.code || undefined,
    };

    try {
      const result = await dispatch(createOrder(orderData)).unwrap();
      const { data } = await api.post('/payment/create-intent', { orderId: result._id });
      setClientSecret(data.clientSecret);
      setOrderId(result._id);
      setStep('payment');
    } catch (err) {
      toast.error(err);
    }
  };

  const handlePaymentSuccess = () => {
    dispatch(clearCart());
    toast.success('Order placed successfully!');
    navigate(`/order/${orderId}`);
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Checkout</h1>
      <div style={styles.layout}>

        {/* Left: Form steps */}
        <div style={styles.left}>
          {step === 'address' && (
            <div style={styles.card}>
              <h2 style={styles.cardTitle}>Shipping Address</h2>
              {Object.keys(shippingAddress).map((field) => (
                <input
                  key={field}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={shippingAddress[field]}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, [field]: e.target.value })}
                  style={styles.input}
                />
              ))}
              <button onClick={handlePlaceOrder} style={styles.btn}>Continue to Payment</button>
            </div>
          )}

          {step === 'payment' && clientSecret && (
            <div style={styles.card}>
              <h2 style={styles.cardTitle}>Payment</h2>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <PaymentForm orderId={orderId} onSuccess={handlePaymentSuccess} />
              </Elements>
            </div>
          )}
        </div>

        {/* Right: Order summary */}
        <div style={styles.right}>
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Order Summary</h2>
            {items.map((item) => (
              <div key={item.product._id || item.product} style={styles.summaryItem}>
                <span>{item.product?.name || 'Item'} × {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <hr style={styles.divider} />
            <div style={styles.summaryRow}><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
            <div style={styles.summaryRow}><span>Shipping</span><span>{shippingPrice === 0 ? 'Free' : `₹${shippingPrice}`}</span></div>
            <div style={styles.summaryRow}><span>Tax (18%)</span><span>₹{taxPrice.toLocaleString('en-IN')}</span></div>
            {discountAmount > 0 && (
              <div style={{ ...styles.summaryRow, color: '#16a34a' }}>
                <span>Discount ({coupon?.code})</span>
                <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <hr style={styles.divider} />
            <div style={{ ...styles.summaryRow, fontWeight: 700, fontSize: 17 }}>
              <span>Total</span><span>₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '32px 16px' },
  title: { fontSize: 28, fontWeight: 700, marginBottom: 24 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32 },
  left: {},
  right: {},
  card: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: 600, marginBottom: 16 },
  input: { display: 'block', width: '100%', padding: '10px 14px', marginBottom: 12, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
  btn: { width: '100%', padding: 14, background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer', marginTop: 8 },
  payBtn: { width: '100%', padding: 14, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer', marginTop: 20 },
  summaryItem: { display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '6px 0', color: '#374151' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: 15 },
  divider: { border: 'none', borderTop: '1px solid #e5e7eb', margin: '12px 0' },
};

export default CheckoutPage;
