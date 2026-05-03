'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

const REMEDY_COST = 10;

export default function CartPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { cartRemedies, cartProducts, removeRemedy, removeProduct, addProduct } = useCart();
  const tr = translations[lang];

  const [recommended, setRecommended] = useState([]);
  const [loadingRec, setLoadingRec] = useState(false);
  const [addedProductIds, setAddedProductIds] = useState(new Set());

  useEffect(() => { setAddedProductIds(new Set(cartProducts.map((p) => p._id))); }, [cartProducts]);

  useEffect(() => {
    const allIngredients = cartRemedies.flatMap((r) => r.ingredients || []);
    const unique = [...new Set(allIngredients)];
    if (unique.length === 0) { setRecommended([]); return; }
    setLoadingRec(true);
    const params = new URLSearchParams({ lang });
    unique.forEach((ing) => params.append('ingredients', ing));
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((d) => setRecommended(d.products || []))
      .catch(() => setRecommended([]))
      .finally(() => setLoadingRec(false));
  }, [cartRemedies, lang]);

  const isEmpty = cartRemedies.length === 0 && cartProducts.length === 0;
  const hasProducts = cartProducts.length > 0;
  const hasRemedies = cartRemedies.length > 0;

  const remedyTotal = cartRemedies.length * REMEDY_COST;
  const productTotal = cartProducts.reduce((sum, p) => sum + (p.cost || 0), 0);
  const grandTotal = remedyTotal + productTotal;

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="page-header">
            <h1 className="page-title">{tr.cart_title}</h1>
            <p className="page-subtitle">
              {isEmpty ? tr.cart_empty : tr.cart_items(cartRemedies.length, cartProducts.length)}
            </p>
          </div>

          {isEmpty ? (
            <div className="empty-state">
              <div className="empty-icon">🛒</div>
              <p className="empty-text">{tr.cart_no_items}</p>
              <button id="browse-remedies-btn" className="btn btn-primary" style={{ marginTop: 24 }} onClick={() => router.push('/remedies')}>
                {tr.cart_browse}
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
              <div>
                {/* Remedies */}
                {cartRemedies.length > 0 && (
                  <section style={{ marginBottom: 32 }}>
                    <h2 className="cart-section-title"><span>{tr.cart_sec_remedies}</span></h2>
                    {cartRemedies.map((remedy) => (
                      <div key={remedy._id} className="cart-item">
                        <div className="cart-item-info">
                          <p className="cart-item-name">{remedy.name}</p>
                          <p className="cart-item-sub">{remedy.issue}</p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                            {(remedy.ingredients || []).map((ing, i) => <span key={i} className="ingredient-pill">{ing}</span>)}
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                          <span style={{ fontWeight: 700, color: 'var(--accent-light)', fontSize: '0.9rem' }}>₹{REMEDY_COST}</span>
                          <button id={`remove-remedy-${remedy._id}`} className="btn btn-danger btn-sm" onClick={() => removeRemedy(remedy._id)}>
                            {tr.cart_remove}
                          </button>
                        </div>
                      </div>
                    ))}
                  </section>
                )}

                {/* Products */}
                {cartProducts.length > 0 && (
                  <section style={{ marginBottom: 32 }}>
                    <h2 className="cart-section-title"><span>{tr.cart_sec_products}</span></h2>
                    {cartProducts.map((product) => (
                      <div key={product._id} className="cart-item">
                        <div className="cart-item-info">
                          <p className="cart-item-name">{product.name}</p>
                          {product.cost != null && <p className="cart-item-sub" style={{ color: 'var(--accent-light)' }}>₹{product.cost}</p>}
                        </div>
                        <button id={`remove-product-${product._id}`} className="btn btn-danger btn-sm" onClick={() => removeProduct(product._id)} style={{ flexShrink: 0 }}>
                          {tr.cart_remove}
                        </button>
                      </div>
                    ))}
                  </section>
                )}

                {/* Recommended */}
                {cartRemedies.length > 0 && (
                  <section>
                    <h2 className="cart-section-title"><span>{tr.cart_sec_recommended}</span></h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 16 }}>{tr.cart_rec_sub}</p>
                    {loadingRec ? (
                      <div className="spinner-container" style={{ padding: 40 }}><div className="spinner" /></div>
                    ) : recommended.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                        {tr.cart_no_rec}
                      </div>
                    ) : (
                      <div className="product-grid" style={{ marginTop: 0 }}>
                        {recommended.map((product) => {
                          const isAdded = addedProductIds.has(product._id);
                          return (
                            <article key={product._id} className="product-card">
                              <div className="product-img-placeholder">{product.image ? <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🌿'}</div>
                              <div className="product-body">
                                <h3 className="product-name">{product.name}</h3>
                                {product.cost != null && <p className="product-price">₹{product.cost}</p>}
                              </div>
                              <div className="product-footer">
                                <button id={`rec-add-product-${product._id}`} className={`btn ${isAdded ? 'btn-ghost' : 'btn-outline'} btn-sm`} style={{ width: '100%' }} onClick={() => addProduct(product)} disabled={isAdded}>
                                  {isAdded ? tr.products_added : tr.products_add}
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                )}
              </div>

              {/* Summary */}
              <aside style={{ position: 'sticky', top: 90 }}>
                <div className="card" style={{ padding: 28 }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>{tr.cart_summary}</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      <span>{tr.cart_sec_remedies} ({cartRemedies.length} × ₹{REMEDY_COST})</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>₹{remedyTotal}</span>
                    </div>
                    {cartProducts.length > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <span>{tr.cart_sec_products} ({cartProducts.length})</span>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>₹{productTotal}</span>
                      </div>
                    )}
                    <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                      <span style={{ fontWeight: 600 }}>{tr.cart_total}</span>
                      <span style={{ fontWeight: 700, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>₹{grandTotal}</span>
                    </div>
                  </div>
                  <div style={{ padding: '10px 14px', background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 'var(--radius-sm)', fontSize: '0.78rem', color: 'var(--accent-light)', marginBottom: 16, lineHeight: 1.5 }}>
                    {hasProducts ? tr.cart_flow_products : tr.cart_flow_no_products}
                  </div>
                  <button id="proceed-btn" className="btn btn-primary" style={{ width: '100%' }} disabled={!hasRemedies} onClick={() => router.push('/payment')}>
                    {tr.cart_proceed}
                  </button>
                  {!hasRemedies && <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 10 }}>{tr.cart_need_remedy}</p>}
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
