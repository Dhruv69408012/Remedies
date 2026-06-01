'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import translations from '@/lib/translations';

const INITIAL = { fullName: '', email: '', phone: '', line1: '', line2: '', city: '', state: '', pin: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddressPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const tr = translations[lang];

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = tr.address_err_name;
    if (!form.email.trim()) errs.email = tr.address_err_email;
    else if (!EMAIL_RE.test(form.email.trim())) errs.email = tr.address_err_email_invalid;
    if (!/^\d{10}$/.test(form.phone.trim())) errs.phone = tr.address_err_phone;
    if (!form.line1.trim()) errs.line1 = tr.address_err_line1;
    if (!form.city.trim()) errs.city = tr.address_err_city;
    if (!form.state.trim()) errs.state = tr.address_err_state;
    if (!/^\d{6}$/.test(form.pin.trim())) errs.pin = tr.address_err_pin;
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    sessionStorage.setItem('delivery-address', JSON.stringify(form));
    sessionStorage.setItem('checkout-had-products', 'true');
    setTimeout(() => router.push('/show'), 600);
  };

  const field = (id, label, key, type = 'text', placeholder = '', fullWidth = false) => (
    <div className={`form-group${fullWidth ? ' full-width' : ''}`}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <input id={id} className="form-input" type={type} placeholder={placeholder} value={form[key]} onChange={set(key)} />
      {errors[key] && <span style={{ fontSize: '0.75rem', color: '#f87171', marginTop: 2 }}>{errors[key]}</span>}
    </div>
  );

  return (
    <main className="centered-page" style={{ alignItems: 'flex-start', paddingTop: 60 }}>
      <div className="address-card">
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: '2rem', marginBottom: 10 }}>📦</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {tr.address_title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 4 }}>{tr.address_sub}</p>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="address-grid">
            {field('addr-name', tr.address_name, 'fullName', 'text', tr.address_ph_name, true)}
            {field('addr-email', tr.address_email, 'email', 'email', tr.address_ph_email, true)}
            {field('addr-phone', tr.address_phone, 'phone', 'tel', tr.address_ph_phone)}
            {field('addr-pin', tr.address_pin, 'pin', 'text', tr.address_ph_pin)}
            {field('addr-line1', tr.address_line1, 'line1', 'text', tr.address_ph_line1, true)}
            {field('addr-line2', tr.address_line2, 'line2', 'text', tr.address_ph_line2, true)}
            {field('addr-city', tr.address_city, 'city', 'text', tr.address_ph_city)}
            {field('addr-state', tr.address_state, 'state', 'text', tr.address_ph_state)}
          </div>
          <button id="submit-address-btn" type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 28 }} disabled={submitting}>
            {submitting ? (<><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />{tr.address_saving}</>) : tr.address_submit}
          </button>
        </form>
      </div>
    </main>
  );
}
