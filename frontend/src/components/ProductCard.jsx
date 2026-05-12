import { useState } from 'react';
import { useCart } from '../context/CartContext';
import styles from './ProductCard.module.css';

const BG_MAP = {
  Electronics: '#1a1040', Fashion: '#1a0d2a',
  Home: '#2a1a0d', Sports: '#2a0d0d', Books: '#1a1a0d',
};

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [liked, setLiked] = useState(false);

  const handleAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  return (
    <div className={styles.card}>
      <div className={styles.imgWrap} style={{ background: BG_MAP[product.category] || '#1a1040' }}>
        <span className={styles.emoji}>{product.emoji}</span>
        {product.badge && (
          <span className={`badge badge-${product.badge} ${styles.badge}`}>
            {product.badge === 'new' ? 'New' : product.badge === 'sale' ? 'Sale' : '🔥 Hot'}
          </span>
        )}
        <button
          className={`${styles.wishBtn} ${liked ? styles.liked : ''}`}
          onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
        >
          {liked ? '❤️' : '🤍'}
        </button>
      </div>

      <div className={styles.info}>
        <div className={styles.cat}>{product.category}</div>
        <div className={styles.name}>{product.name}</div>
        <div className={styles.rating}>
          <span className={styles.stars}>
            {'★'.repeat(Math.floor(product.rating || 0))}
          </span>
          <span className={styles.ratingCount}>
            {(product.rating || 0).toFixed(1)} ({(product.numReviews || 0).toLocaleString()})
          </span>
        </div>
        <div className={styles.footer}>
          <div>
            <span className={styles.price}>₹{product.price}</span>
            {product.ogPrice && <span className={styles.ogPrice}>₹{product.ogPrice}</span>}
          </div>
          <button className={styles.addBtn} onClick={handleAdd}>Add +</button>
        </div>
      </div>
    </div>
  );
}
