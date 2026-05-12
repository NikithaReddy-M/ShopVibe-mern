import { useState, useEffect } from 'react';
import API from '../utils/api';
import styles from './Orders.module.css';

const STATUS_COLOR = {
  processing: '#f7a26a', confirmed: '#7c6af7',
  shipped: '#6af7c8', delivered: '#6af7a2', cancelled: '#f76a6a',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>My Orders</h1>
      {orders.length === 0 ? (
        <div className={styles.empty}>
          <div>📦</div>
          <p>No orders yet. Start shopping!</p>
        </div>
      ) : (
        orders.map(order => (
          <div key={order._id} className={`card ${styles.orderCard}`}>
            <div className={styles.orderHeader}>
              <div>
                <div className={styles.orderId}>Order #{order._id.slice(-8).toUpperCase()}</div>
                <div className={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
              </div>
              <span className={styles.status} style={{ color: STATUS_COLOR[order.status], borderColor: STATUS_COLOR[order.status] }}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
            <div className={styles.items}>
              {order.items.map((item, i) => (
                <div key={i} className={styles.item}>
                  <span>{item.emoji} {item.name} ×{item.qty}</span>
                  <span>₹{(item.price * item.qty * 83).toFixed(0)}</span>
                </div>
              ))}
            </div>
            <div className={styles.orderFooter}>
              <span className={styles.address}>📍 {order.shippingAddress.city}, {order.shippingAddress.state}</span>
              <span className={styles.total}>Total: ₹{(order.totalPrice * 83).toFixed(0)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
