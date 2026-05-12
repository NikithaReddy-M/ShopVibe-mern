import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './CartPanel.module.css';

export default function CartPanel() {
  const { cart, isOpen, setIsOpen, removeFromCart, changeQty, subtotal, shipping, total, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsOpen(false);
    if (!user) { navigate('/login'); return; }
    navigate('/checkout');
  };

  return (
    <>
      <div className={`${styles.overlay} ${isOpen ? styles.open : ''}`} onClick={() => setIsOpen(false)} />
      <div className={`${styles.panel} ${isOpen ? styles.open : ''}`}>
        <div className={styles.header}>
          <h3>Your Cart 🛒</h3>
          <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>✕</button>
        </div>

        <div className={styles.items}>
          {cart.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🛒</div>
              <p>Your cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item._id} className={styles.item}>
                <div className={styles.itemImg}>{item.emoji}</div>
                <div className={styles.itemInfo}>
                  <div className={styles.itemName}>{item.name}</div>
                  <div className={styles.itemPrice}>₹{item.price}</div>
                  <div className={styles.controls}>
                    <button className={styles.qtyBtn} onClick={() => changeQty(item._id, -1)}>−</button>
                    <span className={styles.qty}>{item.qty}</span>
                    <button className={styles.qtyBtn} onClick={() => changeQty(item._id, 1)}>+</button>
                    <button className={styles.removeBtn} onClick={() => removeFromCart(item._id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.row}><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
            <div className={styles.row}><span>Shipping</span><span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span></div>
            <div className={`${styles.row} ${styles.total}`}>
              <span>Total</span><span>₹{total.toFixed(2)}</span>
            </div>
            <button className={styles.checkoutBtn} onClick={handleCheckout}>
              {user ? 'Checkout →' : 'Login to Checkout →'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
