import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import styles from './Checkout.module.css';

export default function Checkout() {
  const { cart, subtotal, shipping, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '', street: '', city: '',
    state: '', zip: '', phone: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePayment = async (e) => {
    e.preventDefault();
    if (cart.length === 0) { toast.error('Cart is empty!'); return; }
    setLoading(true);

    try {
      // 1. Create Razorpay order on backend
      const { data: rzpOrder } = await API.post('/payment/create-order', {
        amount: total * 83, // convert USD to INR approx
      });

      // 2. Open Razorpay checkout
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: 'ShopVibe',
        description: 'Order Payment',
        order_id: rzpOrder.orderId,
        handler: async (response) => {
          try {
            // 3. Create order in DB
            const { data: order } = await API.post('/orders', {
              items: cart.map(i => ({
                product: i._id, name: i.name, emoji: i.emoji,
                price: i.price, qty: i.qty,
              })),
              shippingAddress: form,
              itemsPrice: subtotal,
              shippingPrice: shipping,
              totalPrice: total,
              paymentInfo: { status: 'pending' },
            });

            // 4. Verify payment
            await API.post('/payment/verify', {
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId: order._id,
            });

            clearCart();
            toast.success('🎉 Order placed successfully!');
            navigate('/orders');
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        prefill: { name: form.name, contact: form.phone, email: user?.email },
        theme: { color: '#7c6af7' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className={styles.empty}>
        <div>🛒</div>
        <h2>Your cart is empty</h2>
        <button className="btn-primary" onClick={() => navigate('/')}>Shop Now</button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Checkout</h1>
      <div className={styles.layout}>

        {/* FORM */}
        <form className={styles.form} onSubmit={handlePayment}>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 className={styles.sectionTitle}>📦 Shipping Address</h3>
            <div className="form-group">
              <label>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Ravi Kumar" required />
            </div>
            <div className="form-group">
              <label>Street Address</label>
              <input name="street" value={form.street} onChange={handleChange} placeholder="123 MG Road" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input name="city" value={form.city} onChange={handleChange} placeholder="Hyderabad" required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input name="state" value={form.state} onChange={handleChange} placeholder="Telangana" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>PIN Code</label>
                <input name="zip" value={form.zip} onChange={handleChange} placeholder="500001" required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" required />
              </div>
            </div>
          </div>

          <button className={`btn-primary ${styles.payBtn}`} type="submit" disabled={loading}>
            {loading ? 'Processing...' : `Pay ₹${(total * 83).toFixed(0)} with Razorpay`}
          </button>
          <p className={styles.secure}>🔒 100% Secure Payment via Razorpay</p>
        </form>

        {/* ORDER SUMMARY */}
        <div>
          <div className="card">
            <h3 className={styles.sectionTitle}>🧾 Order Summary</h3>
            {cart.map(item => (
              <div key={item._id} className={styles.orderItem}>
                <span>{item.emoji} {item.name} ×{item.qty}</span>
                <span>₹{(item.price * item.qty * 83).toFixed(0)}</span>
              </div>
            ))}
            <div className={styles.divider} />
            <div className={styles.orderItem}>
              <span style={{ color: 'var(--text2)' }}>Subtotal</span>
              <span>₹{(subtotal * 83).toFixed(0)}</span>
            </div>
            <div className={styles.orderItem}>
              <span style={{ color: 'var(--text2)' }}>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `₹${(shipping * 83).toFixed(0)}`}</span>
            </div>
            <div className={styles.divider} />
            <div className={`${styles.orderItem} ${styles.totalRow}`}>
              <span>Total</span>
              <span>₹{(total * 83).toFixed(0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
