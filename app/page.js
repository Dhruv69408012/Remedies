'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

const LANGS = [
  { code: 'te', label: 'తె' },
  { code: 'hi', label: 'हि' },
  { code: 'en', label: 'EN' },
];

export default function LoginPage() {
  const router = useRouter();
  const { lang, changeLang } = useLanguage();
  const tr = translations[lang];

  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: form.username.trim(), password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Login failed');
      else router.push('/remedies');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        {/* Language toggle on login */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <div className="lang-toggle">
            {LANGS.map((l) => (
              <button
                key={l.code}
                id={`login-lang-${l.code}`}
                className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                onClick={() => changeLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="auth-logo">
          <div className="auth-logo-icon">🌿</div>
          <h1 className="auth-title">{tr.login_title}</h1>
          <p className="auth-subtitle">{tr.login_subtitle}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="auth-error" role="alert">{error}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="login-username">{tr.login_username}</label>
            <input
              id="login-username" className="form-input" type="text"
              placeholder={tr.login_username_ph} autoComplete="username"
              value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">{tr.login_password}</label>
            <input
              id="login-password" className="form-input" type="password"
              placeholder={tr.login_password_ph} autoComplete="current-password"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required
            />
          </div>

          <button id="login-submit-btn" type="submit" className="btn btn-primary btn-lg"
            disabled={loading} style={{ width: '100%', marginTop: 8 }}>
            {loading ? (<><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />{tr.login_submitting}</>) : tr.login_submit}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {tr.login_demo} <strong style={{ color: 'var(--text-secondary)' }}>admin</strong> / <strong style={{ color: 'var(--text-secondary)' }}>Admin@123</strong>
        </p>
      </div>
    </main>
  );
}
