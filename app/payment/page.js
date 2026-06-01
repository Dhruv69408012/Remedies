'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

export default function PaymentPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const tr = translations[lang];
  const [paid, setPaid] = useState(false);
  const [hasProducts, setHasProducts] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('cart-products');
      const products = saved ? JSON.parse(saved) : [];
      setHasProducts(products.length > 0);
    } catch { setHasProducts(false); }
  }, []);

  const handlePay = () => {
    setPaid(true);
    if (hasProducts) {
      sessionStorage.setItem('checkout-had-products', 'true');
    } else {
      sessionStorage.removeItem('checkout-had-products');
    }
    setTimeout(() => router.push(hasProducts ? '/address' : '/show'), 1200);
  };

  return (
    <main className="centered-page">
      <div className="payment-card">
        <div className="payment-icon">💳</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>
          {paid ? tr.payment_success_title : tr.payment_title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 40, lineHeight: 1.6 }}>
          {paid ? (hasProducts ? tr.payment_success_sub_addr : tr.payment_success_sub_show) : tr.payment_sub}
        </p>
        {!paid ? (
          <button id="pay-btn" className="btn btn-primary btn-lg" style={{ width: '100%', fontSize: '1.05rem' }} onClick={handlePay}>
            {tr.payment_btn}
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#10b981,#34d399)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', boxShadow: '0 0 30px rgba(16,185,129,0.4)' }}>✓</div>
            <p style={{ color: '#6ee7b7', fontWeight: 600 }}>{tr.payment_confirmed}</p>
          </div>
        )}
        <p style={{ marginTop: 32, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{tr.payment_note}</p>
      </div>
    </main>
  );
}
