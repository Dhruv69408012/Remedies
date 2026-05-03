'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import translations from '@/lib/translations';

export default function ProductsPage() {
  const { lang } = useLanguage();
  const { addProduct, cartProducts } = useCart();
  const tr = translations[lang];

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedIds, setAddedIds] = useState(new Set());

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?lang=${lang}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [lang]);

  useEffect(() => { setAddedIds(new Set(cartProducts.map((p) => p._id))); }, [cartProducts]);

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="page-header">
            <h1 className="page-title">{tr.products_title}</h1>
            <p className="page-subtitle">
              {products.length > 0 ? tr.products_subtitle(products.length) : tr.products_subtitle_default}
            </p>
          </div>

          {loading ? (
            <div className="spinner-container"><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧴</div>
              <p className="empty-text">{tr.products_empty}</p>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => {
                const isAdded = addedIds.has(product._id);
                return (
                  <article key={product._id} className="product-card">
                    <div className="product-img-placeholder">
                      {product.image
                        ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : '🌿'}
                    </div>
                    <div className="product-body">
                      <h2 className="product-name">{product.name}</h2>
                      {product.cost != null && <p className="product-price">₹{product.cost}</p>}
                    </div>
                    <div className="product-footer">
                      <button
                        id={`add-product-${product._id}`}
                        className={`btn ${isAdded ? 'btn-ghost' : 'btn-primary'} btn-sm`}
                        style={{ width: '100%' }}
                        onClick={() => addProduct(product)}
                        disabled={isAdded}
                      >
                        {isAdded ? tr.products_added : tr.products_add}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
