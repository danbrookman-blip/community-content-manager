import React from 'react';
import { TEMPLATES, STATUS_META, fmtEventDate, initials } from '../data.js';

export function StatusPill({ status }) {
  const m = STATUS_META[status] || STATUS_META.draft;
  return <span className={`status status--${m.cls}`}>{m.label}</span>;
}

export function TemplateBadge({ template }) {
  const t = TEMPLATES[template];
  if (!t) return null;
  return (
    <span className="tbadge" style={{ background: t.badgeBg, color: t.badgeFg }}>
      <span className="tbadge__dot" style={{ background: t.accent }}></span>
      {t.id === 'loungeaid' ? 'LoungeAid' : 'Charity recap'}
    </span>
  );
}

export function LoungeChip({ lounge, size = 46 }) {
  if (!lounge) return null;
  return (
    <span className="lounge-chip" style={{ background: lounge.color, width: size, height: size,
      fontSize: size * 0.42, borderRadius: size * 0.24 }}>
      {initials(lounge.name)}
    </span>
  );
}

/* ---------------- The email preview (warm canvas, distinct from the app) ---------------- */
export function EmailPreview({ lounge, template, data }) {
  const t = TEMPLATES[template] || TEMPLATES.loungeaid;
  const d = data || {};
  const accent = t.accent;
  const heroImg = (d.images && d.images[0] && d.images[0].url) ? d.images[0].url : null;
  const heroPh  = (d.images && d.images[0]) ? (d.images[0].ph || t.heroNote) : null;
  const subj = d.headline || (template === 'recap' ? 'A thank you from your local Lounge' : 'Back LoungeAid this year');

  return (
    <div className="preview-device">
      <div className="preview-mailbar">
        <div className="preview-mailbar__subj">{subj}</div>
        <div className="preview-mailbar__meta">
          From {lounge ? lounge.name : 'Your Lounge'} · to {lounge ? lounge.audience.toLocaleString() : '—'} regulars
        </div>
      </div>
      <div className="email">
        <div className="email__head">
          <span className="email__logo" style={{ background: lounge ? lounge.color : '#ccc' }}>
            {lounge ? lounge.name.replace(' Lounge', '') : 'Lounge'}
          </span>
        </div>

        {(heroImg || heroPh) && (
          heroImg
            ? <img className="email__hero" src={heroImg} alt="" />
            : <div className="email__hero-ph" style={{ background: t.art }}><span>{heroPh}</span></div>
        )}

        <div className="email__body">
          <div className="email__kicker" style={{ color: accent }}>{t.kicker}</div>
          <h1 className="email__h1">
            {d.headline || <span className="email__placeholder-text">Your headline appears here</span>}
          </h1>

          {d.eventDate && fmtEventDate(d.eventDate) &&
            <div className="email__date">{fmtEventDate(d.eventDate)}</div>}

          {template === 'recap' && d.raised && Number(d.raised) > 0 && (
            <div className="email__raised" style={{ background: t.badgeBg, color: t.badgeFg }}>
              <b>£{Number(d.raised).toLocaleString()}</b>
              <span>{t.raisedLabel}</span>
            </div>
          )}

          <p className="email__p">
            {d.body || <span className="email__placeholder-text">Your description will appear here once you start writing. Keep it warm and local — this is the bit your regulars actually read.</span>}
          </p>

          <a className="email__cta" style={{ background: accent }}>
            {d.ctaText || t.ctaDefault}
          </a>
        </div>

        <div className="email__foot">
          <p><b>{lounge ? lounge.name : 'Your Lounge'}</b>{lounge ? ` · ${lounge.town}` : ''}</p>
          <p>You’re receiving this because you’re part of our community.</p>
          <p>Unsubscribe · View in browser · Powered by Airship</p>
        </div>
      </div>
    </div>
  );
}
