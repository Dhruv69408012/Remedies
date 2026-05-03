'use client';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

const LANGS = [
  { code: 'te', label: 'తె' },
  { code: 'hi', label: 'हि' },
  { code: 'en', label: 'EN' },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalCount } = useCart();
  const { lang, changeLang } = useLanguage();
  const tr = translations[lang];

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="navbar">
      <Link href="/remedies" className="navbar-logo">🌿 {tr.login_title}</Link>

      <div className="navbar-links">
        <Link href="/remedies" className={`navbar-link ${pathname === '/remedies' ? 'active' : ''}`}>
          {tr.nav_remedies}
        </Link>
        <Link href="/products" className={`navbar-link ${pathname === '/products' ? 'active' : ''}`}>
          {tr.nav_products}
        </Link>
      </div>

      <div className="navbar-actions">
        <div className="lang-toggle" role="group" aria-label="Language selector">
          {LANGS.map((l) => (
            <button key={l.code} id={`lang-btn-${l.code}`}
              className={`lang-btn ${lang === l.code ? 'active' : ''}`}
              onClick={() => changeLang(l.code)}>
              {l.label}
            </button>
          ))}
        </div>

        <button id="cart-nav-btn" className="cart-btn" onClick={() => router.push('/cart')} title={tr.nav_cart}>
          🛒 {tr.nav_cart}
          {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
        </button>

        <button id="logout-btn" className="btn btn-ghost btn-sm" onClick={handleLogout}>
          ← {tr.nav_logout}
        </button>
      </div>
    </nav>
  );
}
