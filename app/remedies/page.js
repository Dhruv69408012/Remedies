'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { useCart } from '@/context/CartContext';
import translations from '@/lib/translations';

export default function RemediesPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { addRemedy, cartRemedies } = useCart();
  const tr = translations[lang];

  const [remedies, setRemedies] = useState([]);
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [addedIds, setAddedIds] = useState(new Set());

  useEffect(() => {
    setSelectedIssue('');
    setPage(1);
    fetch(`/api/remedies/issues?lang=${lang}`)
      .then((r) => r.json())
      .then((d) => setIssues(d.issues || []))
      .catch(() => setIssues([]));
  }, [lang]);

  const fetchRemedies = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ lang, page });
    if (selectedIssue) params.set('issue', selectedIssue);
    fetch(`/api/remedies?${params}`)
      .then((r) => r.json())
      .then((d) => { setRemedies(d.remedies || []); setTotalPages(d.totalPages || 1); setTotal(d.total || 0); })
      .catch(() => setRemedies([]))
      .finally(() => setLoading(false));
  }, [lang, page, selectedIssue]);

  useEffect(() => { fetchRemedies(); }, [fetchRemedies]);
  useEffect(() => { setAddedIds(new Set(cartRemedies.map((r) => r._id))); }, [cartRemedies]);

  const handleIssueChange = (e) => { setSelectedIssue(e.target.value); setPage(1); };

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="page-header">
            <h1 className="page-title">{tr.remedies_title}</h1>
            <p className="page-subtitle">
              {total > 0 ? tr.remedies_subtitle(total) : tr.remedies_subtitle_default}
            </p>
          </div>

          <div className="filters-bar">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {tr.remedies_filter}
            </span>
            <select id="issue-select" className="form-select" value={selectedIssue} onChange={handleIssueChange} style={{ maxWidth: 280 }}>
              <option value="">{tr.remedies_all}</option>
              {issues.map((iss) => <option key={iss} value={iss}>{iss}</option>)}
            </select>
            {selectedIssue && (
              <button id="clear-filter-btn" className="btn btn-ghost btn-sm" onClick={() => { setSelectedIssue(''); setPage(1); }}>
                {tr.remedies_clear}
              </button>
            )}
          </div>

          {loading ? (
            <div className="spinner-container"><div className="spinner" /></div>
          ) : remedies.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🌿</div>
              <p className="empty-text">{tr.remedies_empty}</p>
            </div>
          ) : (
            <div className="remedy-grid">
              {remedies.map((remedy) => {
                const isAdded = addedIds.has(remedy._id);
                return (
                  <article key={remedy._id} className="remedy-card">
                    <div><span className="remedy-issue-badge">🏥 {remedy.issue || '—'}</span></div>
                    <h2 className="remedy-name">{remedy.name}</h2>
                    <div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {tr.remedies_ingredients}
                      </p>
                      <div className="remedy-ingredients">
                        {(remedy.ingredients || []).map((ing, i) => (
                          <span key={i} className="ingredient-pill">{ing}</span>
                        ))}
                      </div>
                    </div>
                    <button
                      id={`add-remedy-${remedy._id}`}
                      className={`btn ${isAdded ? 'btn-ghost' : 'btn-primary'} btn-sm`}
                      style={{ marginTop: 'auto', width: '100%' }}
                      onClick={() => addRemedy(remedy)}
                      disabled={isAdded}
                    >
                      {isAdded ? tr.remedies_added : tr.remedies_add}
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="pagination">
              <button id="prev-page-btn" className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>←</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                .reduce((acc, p, idx, arr) => { if (idx > 0 && p - arr[idx - 1] > 1) acc.push('…'); acc.push(p); return acc; }, [])
                .map((item, idx) =>
                  item === '…'
                    ? <span key={`e-${idx}`} style={{ color: 'var(--text-muted)', padding: '0 4px' }}>…</span>
                    : <button key={item} id={`page-btn-${item}`} className={`page-btn ${page === item ? 'active' : ''}`} onClick={() => setPage(item)}>{item}</button>
                )}
              <button id="next-page-btn" className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>→</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
