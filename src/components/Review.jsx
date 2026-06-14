import React, { useState, useMemo } from 'react';
import {
  LOUNGES, TEMPLATES, ESTATE_TOTAL, fmtDate, fmtEventDate, loungeById, initials,
  targetLounges, sumAudience,
} from '../data.js';
import { StatusPill, TemplateBadge, EmailPreview } from './Shared.jsx';
import { LoungeStack } from './SiteFlow.jsx';

const REV_TABS = [
  { id: 'review',   label: 'In review' },
  { id: 'changes',  label: 'Changes requested' },
  { id: 'approved', label: 'Scheduled' },
  { id: 'live',     label: 'Sent' },
  { id: 'all',      label: 'All' },
];

export function ReviewQueue({ submissions, onOpen }) {
  const [tab, setTab] = useState('review');
  const [q, setQ] = useState('');
  const [loungeFilter, setLoungeFilter] = useState('all');

  const counts = useMemo(() => {
    const c = { all: submissions.length };
    submissions.forEach(s => { c[s.status] = (c[s.status] || 0) + 1; });
    return c;
  }, [submissions]);

  const rows = submissions.filter(s => {
    if (tab !== 'all' && s.status !== tab) return false;
    if (loungeFilter !== 'all' && !targetLounges(s).includes(loungeFilter)) return false;
    if (q) {
      const hay = (s.headline + ' ' + targetLounges(s).map(id => (loungeById(id) || {}).name).join(' ')).toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const pending = submissions.filter(s => s.status === 'review').length;
  const needChanges = submissions.filter(s => s.status === 'changes').length;
  const scheduled = submissions.filter(s => s.status === 'approved').length;
  const activeLounges = new Set(submissions.flatMap(targetLounges)).size;

  return (
    <div className="content">
      <div className="page-head">
        <div className="page-head__main">
          <h1>Community content — review queue</h1>
          <p>Content submitted by lounges across the estate. Review, approve and schedule into each site’s email — or send it back with a note.</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat"><div className="stat__label">Awaiting your review</div><div className="stat__value">{pending}</div><div className="stat__sub">submissions in queue</div></div>
        <div className="stat"><div className="stat__label">Sent back</div><div className="stat__value">{needChanges}</div><div className="stat__sub">changes requested</div></div>
        <div className="stat"><div className="stat__label">Scheduled</div><div className="stat__value">{scheduled}</div><div className="stat__sub">approved &amp; queued</div></div>
        <div className="stat"><div className="stat__label">Active lounges</div><div className="stat__value">{activeLounges}<span className="mini"> / {ESTATE_TOTAL}</span></div><div className="stat__sub">submitting content</div></div>
      </div>

      <div className="filterbar">
        {REV_TABS.map(t => (
          <button key={t.id} className={`chip-tab${tab === t.id ? ' is-on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}{counts[t.id] ? <span className="chip-tab__n">{counts[t.id]}</span> : null}
          </button>
        ))}
        <select className="select" style={{ width: 'auto', marginLeft: '0.4rem' }} value={loungeFilter} onChange={e => setLoungeFilter(e.target.value)}>
          <option value="all">All lounges</option>
          {LOUNGES.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <div className="searchbox"><input placeholder="Search lounges or headlines…" value={q} onChange={e => setQ(e.target.value)} /></div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-cc"><p style={{ margin: 0 }}>Queue’s clear. Nothing matching this filter.</p></div>
      ) : (
        <table className="rev-table">
          <thead>
            <tr><th>Lounge</th><th>Template</th><th>Headline</th><th>Submitted</th><th>Status</th></tr>
          </thead>
          <tbody>
            {rows.map(s => {
              const targets = targetLounges(s);
              const l = loungeById(targets[0]);
              const multi = targets.length > 1;
              return (
                <tr className="rev-row" key={s.id} onClick={() => onOpen(s)}>
                  <td>
                    <div className="rev-lounge">
                      {multi
                        ? <LoungeStack ids={targets} max={3} />
                        : <span className="rev-lounge__chip" style={{ background: l.color }}>{initials(l.name)}</span>}
                      <div className="rev-lounge__meta">
                        <b>{multi ? `${l.name} +${targets.length - 1}` : l.name}</b>
                        <span>{multi ? `${targets.length} sites · ${sumAudience(targets).toLocaleString()} regulars` : l.town}</span>
                      </div>
                    </div>
                  </td>
                  <td><TemplateBadge template={s.template} /></td>
                  <td>
                    <div className="rev-head-strong">{s.headline || <em style={{ color: 'var(--fg-subtle)' }}>Untitled</em>}</div>
                    <div className="rev-sub">by {s.submittedBy}{s.aiPolished ? ' · AI-polished' : ''}</div>
                  </td>
                  <td><div className="rev-head-strong" style={{ fontWeight: 400 }}>{fmtDate(s.submittedAt)}</div>
                    {s.scheduledFor && <div className="rev-sub">{s.scheduledFor}</div>}</td>
                  <td><StatusPill status={s.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ======================= DETAIL ======================= */
export function ReviewDetail({ submission, onBack, onApprove, onRequestChanges, readOnly }) {
  const s = submission;
  const targets = targetLounges(s);
  const multi = targets.length > 1;
  const l = loungeById(targets[0]);
  const tmpl = TEMPLATES[s.template];
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');
  const [previewId, setPreviewId] = useState(targets[0]);
  const previewLounge = loungeById(targets.includes(previewId) ? previewId : targets[0]);

  const canAct = !readOnly && (s.status === 'review' || s.status === 'changes');

  return (
    <div className="content content--narrow">
      <button className="crumb" onClick={onBack}>Back to queue</button>
      <div className="page-head" style={{ marginBottom: '1.2rem' }}>
        <div className="page-head__main">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.5rem' }}>
            {multi
              ? <LoungeStack ids={targets} max={4} />
              : <span className="rev-lounge__chip" style={{ background: l.color, width: 40, height: 40, fontSize: '0.9rem' }}>{initials(l.name)}</span>}
            <div>
              <h1 style={{ fontSize: '1.5rem' }}>{multi ? `${targets.length} sites` : l.name}</h1>
              <div className="rev-sub">{multi
                ? `${targets.map(id => loungeById(id).name).join(', ')}`
                : `${l.town} · ${l.audience.toLocaleString()} regulars`} · submitted by {s.submittedBy} · {fmtDate(s.submittedAt)}</div>
            </div>
          </div>
        </div>
        <div className="page-head__actions"><StatusPill status={s.status} /></div>
      </div>

      <div className="detail">
        <div className="detail-card">
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <TemplateBadge template={s.template} />
            {s.aiPolished && <span className="ai-flag" style={{ marginLeft: 0 }}>Polished by Airship AI</span>}
          </div>

          {s.status === 'changes' && s.note && (
            <div className="card" style={{ background: '#FDF3F3', borderColor: '#F4C9C9', marginBottom: '1.2rem' }}>
              <div className="kv__k" style={{ color: 'var(--danger)' }}>Changes requested</div>
              <div className="kv__v" style={{ marginTop: 4 }}>{s.note}</div>
            </div>
          )}

          <div className="kv"><span className="kv__k">Headline</span><span className="kv__v">{s.headline || '—'}</span></div>
          <div className="kv"><span className="kv__k">Description</span><span className="kv__v">{s.body || '—'}</span></div>
          {s.template === 'recap' && s.raised && <div className="kv"><span className="kv__k">Amount raised</span><span className="kv__v">£{Number(s.raised).toLocaleString()}</span></div>}
          {s.eventDate && <div className="kv"><span className="kv__k">Date</span><span className="kv__v">{fmtEventDate(s.eventDate)}</span></div>}
          <div className="kv"><span className="kv__k">Button</span><span className="kv__v">{s.ctaText} → {s.ctaUrl}</span></div>
          <div className="kv"><span className="kv__k">Image</span><span className="kv__v">{s.images && s.images.length ? (s.images[0].name || s.images[0].ph) : 'None supplied'}</span></div>
          <div className="kv">
            <span className="kv__k">Sending to · {multi ? `${targets.length} sites · ${sumAudience(targets).toLocaleString()} recipients` : `${l.audience.toLocaleString()} regulars`}</span>
            {multi && <div className="target-list">
              {targets.map(id => { const t = loungeById(id); return (
                <span className="target-pill" key={id}><span className="mini-chip" style={{ background: t.color, width: 20, height: 20, fontSize: '0.58rem', borderRadius: 5 }}>{initials(t.name)}</span>{t.name} · {t.audience.toLocaleString()}</span>
              ); })}
            </div>}
          </div>
          {s.scheduledFor && <div className="kv"><span className="kv__k">{s.status === 'live' ? 'Sent' : 'Scheduled'}</span><span className="kv__v">{s.scheduledFor}{s.sent ? ` · ${s.sent.toLocaleString()} delivered` : ''}</span></div>}

          {canAct && (
            <div className="review-actions">
              <button className="btn btn--success btn--lg" onClick={() => onApprove(s)}>
                <span className="bic" style={{ background: 'url(assets/icons/tick.svg) center/contain no-repeat', filter: 'brightness(0) invert(1)' }}></span>
                Approve &amp; schedule
              </button>
              <button className="btn btn--danger-ghost" onClick={() => setNoteOpen(true)}>Request changes</button>
              <button className="btn btn--quiet">Edit copy</button>
            </div>
          )}
        </div>

        <div className="preview-wrap">
          <div className="preview-head"><span className="preview-head__t">Email preview</span><TemplateBadge template={s.template} /></div>
          {multi && (
            <div className="preview-switch">
              {targets.map(id => { const t = loungeById(id);
                return <button key={id} className={`preview-switch__opt${id === previewLounge.id ? ' is-on' : ''}`} onClick={() => setPreviewId(id)}>
                  <span className="mini-chip" style={{ background: t.color, width: 18, height: 18, fontSize: '0.55rem', borderRadius: 5 }}>{initials(t.name)}</span>
                  {t.name.replace(' Lounge', '')}
                </button>; })}
            </div>
          )}
          <EmailPreview lounge={previewLounge} template={s.template} data={s} />
        </div>
      </div>

      {noteOpen && (
        <div className="mask" onClick={() => setNoteOpen(false)}>
          <div className="modal modal--lg" onClick={e => e.stopPropagation()}>
            <div className="modal__title">Request changes</div>
            <div className="modal__body">Send this back to {s.submittedBy}{multi ? ` (${targets.length} sites)` : ` at ${l.name}`} with a note on what to tweak.</div>
            <textarea className="textarea" placeholder="e.g. Please confirm the charity’s registered name and the final total…"
              value={note} onChange={e => setNote(e.target.value)} style={{ minHeight: 110 }} autoFocus></textarea>
            <div className="modal__actions" style={{ marginTop: '1.2rem' }}>
              <button className="btn btn--quiet" onClick={() => setNoteOpen(false)}>Cancel</button>
              <button className="btn btn--primary" disabled={!note.trim()} onClick={() => { onRequestChanges(s, note); setNoteOpen(false); }}>Send back</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
