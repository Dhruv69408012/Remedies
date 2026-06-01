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

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', password: '', name: '', email: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setForm({ username: '', password: '', name: '', email: '', confirmPassword: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (form.password !== form.confirmPassword) {
        setError(tr.signup_err_match);
        return;
      }
      if (form.password.length < 6) {
        setError(tr.signup_err_short);
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const body =
        mode === 'login'
          ? { username: form.username.trim(), password: form.password }
          : {
              username: form.username.trim(),
              password: form.password,
              name: form.name.trim() || undefined,
              email: form.email.trim() || undefined,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || (mode === 'login' ? 'Login failed' : 'Signup failed'));
      else router.push('/remedies');
    } catch {
      setError(tr.login_network_error);
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <main className="auth-page">
      <div className="auth-card">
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
          <p className="auth-subtitle">{isLogin ? tr.login_subtitle : tr.signup_subtitle}</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isLogin}
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            {tr.login_tab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isLogin}
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            {tr.signup_tab}
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="auth-error" role="alert">{error}</div>}

          {!isLogin && (
            <div className="form-group">
              <label className="form-label" htmlFor="signup-name">{tr.signup_name}</label>
              <input
                id="signup-name"
                className="form-input"
                type="text"
                placeholder={tr.signup_name_ph}
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-username">{tr.login_username}</label>
            <input
              id="login-username"
              className="form-input"
              type="text"
              placeholder={tr.login_username_ph}
              autoComplete="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">{tr.login_password}</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              placeholder={tr.login_password_ph}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label" htmlFor="signup-confirm">{tr.signup_confirm}</label>
              <input
                id="signup-confirm"
                className="form-input"
                type="password"
                placeholder={tr.signup_confirm_ph}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
              />
            </div>
          )}

          <button
            id="login-submit-btn"
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', marginTop: 8 }}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                {isLogin ? tr.login_submitting : tr.signup_submitting}
              </>
            ) : (
              isLogin ? tr.login_submit : tr.signup_submit
            )}
          </button>
        </form>

        
      </div>
    </main>
  );
}
