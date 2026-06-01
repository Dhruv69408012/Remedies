'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

const AUTH_CHECK_INTERVAL_MS = 30_000;

export default function ShowPage() {
  const router = useRouter();
  const { cartRemedies, clearCart } = useCart();
  const { lang } = useLanguage();
  const tr = translations[lang];

  const [remedies, setRemedies] = useState([]);
  const [address, setAddress] = useState(null);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [authValid, setAuthValid] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const hasCleared = useRef(false);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      setAuthValid(res.ok && data.valid);
    } catch {
      setAuthValid(false);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    if (!hasCleared.current) {
      setRemedies([...cartRemedies]);
      const hadProducts = sessionStorage.getItem('checkout-had-products') === 'true';
      setRequiresAuth(hadProducts);

      try {
        const addr = sessionStorage.getItem('delivery-address');
        if (addr) setAddress(JSON.parse(addr));
      } catch { /* ignore */ }

      clearCart();
      sessionStorage.removeItem('delivery-address');
      sessionStorage.removeItem('checkout-had-products');
      hasCleared.current = true;

      if (hadProducts) checkAuth();
      else setAuthChecked(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!requiresAuth || !authValid) return undefined;

    const interval = setInterval(checkAuth, AUTH_CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [requiresAuth, authValid, checkAuth]);

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, []);

  if (remedies.length === 0) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-bg)', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🌿</div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 10 }}>{tr.show_empty_title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28, lineHeight: 1.6 }}>{tr.show_empty_text}</p>
          <button id="go-to-remedies-btn" className="btn btn-primary" onClick={() => router.push('/remedies')}>{tr.show_go}</button>
        </div>
      </main>
    );
  }

  if (requiresAuth && authChecked && !authValid) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-bg)', padding: 24 }}>
        <div style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🔒</div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 10 }}>{tr.show_session_expired_title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28, lineHeight: 1.6 }}>{tr.show_session_expired_text}</p>
          <button id="show-relogin-btn" className="btn btn-primary" onClick={() => router.push('/')}>{tr.show_session_login}</button>
        </div>
      </main>
    );
  }

  if (requiresAuth && !authChecked) {
    return (
      <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gradient-bg)' }}>
        <span className="spinner" style={{ width: 36, height: 36 }} />
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: 'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(124,58,237,0.25) 0%, transparent 60%), var(--gradient-bg)', padding: '40px 24px 80px' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>

        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📜</div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
            {tr.show_title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{tr.show_selected(remedies.length)}</p>
          {requiresAuth && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8 }}>{tr.show_auth_notice}</p>
          )}
        </div>

        <div className="caution-banner" role="alert">
          <span className="caution-icon">⚠️</span>
          <div>
            <p style={{ fontWeight: 700, color: '#fbbf24', marginBottom: 4 }}>{tr.show_caution_head}</p>
            <p className="caution-text">{tr.show_caution}</p>
          </div>
        </div>

        {address && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 28, backdropFilter: 'blur(12px)' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-light)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{tr.show_delivery}</p>
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{address.fullName}</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {address.email && (<>{address.email}<br /></>)}
              {address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />
              {address.city}, {address.state} — {address.pin}<br />
              📞 {address.phone}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {remedies.map((remedy, index) => (
            <article key={remedy._id} className="show-remedy-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, background: 'var(--gradient)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{index + 1}</div>
                <h2 className="show-remedy-name">{remedy.name}</h2>
              </div>

              {remedy['name-en'] && remedy['name-en'] !== remedy.name && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 12, marginLeft: 44 }}>
                  {remedy['name-en']}{remedy['name-hi'] ? ` · ${remedy['name-hi']}` : ''}
                </p>
              )}

              <div style={{ marginLeft: 44 }}>
                <p className="show-section-label">{tr.show_issue}</p>
                <span className="remedy-issue-badge" style={{ marginBottom: 12, display: 'inline-flex' }}>🏥 {remedy.issue}</span>

                <p className="show-section-label" style={{ marginTop: 14 }}>{tr.show_ingredients}</p>
                <div className="remedy-ingredients" style={{ marginBottom: 4 }}>
                  {(remedy.ingredients || []).map((ing, i) => (
                    <span key={i} className="ingredient-pill" style={{ fontSize: '0.82rem', padding: '4px 12px' }}>🌱 {ing}</span>
                  ))}
                </div>

                <p className="show-section-label" style={{ marginTop: 14 }}>{tr.show_procedure}</p>
                <p className="show-section-text">{remedy.procedure || '—'}</p>

                {remedy.precautions && (
                  <>
                    <p className="show-section-label" style={{ marginTop: 14 }}>{tr.show_precautions}</p>
                    <div className="precaution-box">{remedy.precautions}</div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 48, padding: '24px', background: 'rgba(124,58,237,0.06)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
            {tr.show_disclaimer}<br />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{tr.show_disclaimer_sub}</span>
          </p>
        </div>
      </div>
    </main>
  );
}
