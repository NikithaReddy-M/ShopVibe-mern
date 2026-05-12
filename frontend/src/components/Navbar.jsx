import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems, setIsOpen } = useCart();
  const navigate = useNavigate();

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo}>ShopVibe</Link>

      <div className={styles.links}>
        <Link to="/" className={styles.link}>Shop</Link>
        {user && <Link to="/orders" className={styles.link}>My Orders</Link>}
        {user?.role === 'admin' && <Link to="/admin" className={styles.link}>Admin</Link>}
      </div>

      <div className={styles.actions}>
        <button className={styles.cartBtn} onClick={() => setIsOpen(true)}>
          🛒 Cart <span className={styles.badge}>{totalItems}</span>
        </button>

        {user ? (
          <div className={styles.userMenu}>
            <span className={styles.userName}>👤 {user.name.split(' ')[0]}</span>
            <button className={styles.logoutBtn} onClick={logout}>Logout</button>
          </div>
        ) : (
          <button className={styles.loginBtn} onClick={() => navigate('/login')}>Login</button>
        )}
      </div>
    </nav>
  );
}
