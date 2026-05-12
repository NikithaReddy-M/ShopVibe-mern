import { useState, useEffect } from 'react';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';
import styles from './Home.module.css';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home', 'Sports', 'Books'];

export default function Home() {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('All');
  const [sort, setSort]           = useState('default');

  useEffect(() => {
    fetchProducts();
  }, [category, sort]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'All') params.category = category;
      if (sort !== 'default') params.sort = sort;
      const { data } = await API.get('/products', { params });
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* HERO */}
      <div className={styles.hero}>
        <div className={styles.heroBadge}>✨ New Season Collection</div>
        <h1>Shop the <span>Future</span><br />of Style</h1>
        <p>Curated products. Unbeatable prices. Delivered to your door.</p>
        <div className={styles.heroBtns}>
          <button className="btn-primary" onClick={() => document.getElementById('shop').scrollIntoView({ behavior: 'smooth' })}>
            Browse Collection
          </button>
          <button className="btn-outline">View Deals</button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className={styles.bar}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text" placeholder="Search products..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className={styles.chips}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`${styles.chip} ${category === cat ? styles.active : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <select className={styles.sort} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="default">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* PRODUCTS */}
      <div className={styles.section} id="shop">
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>Products</span>
          <span className={styles.sectionCount}>{filtered.length} items</span>
        </div>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <p style={{ color: 'var(--text3)', padding: '2rem' }}>No products found.</p>
        ) : (
          <div className={styles.grid}>
            {filtered.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
