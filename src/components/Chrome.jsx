import React from 'react';

/* ---------------- Sidenav (mirrors the live Content Manager) ---------------- */
const NAV = [
  { id: 'ask',       label: 'Ask Airship',   icon: 'airship-plane' },
  { id: 'insights',  label: 'Insights',       icon: 'airship-pie-chart', caret: true },
  { id: 'segments',  label: 'Segments',       icon: 'airship-audiences', caret: true },
  { id: 'emails',    label: 'Emails',         icon: 'airship-megaphone',  caret: true },
  { id: 'journeys',  label: 'Journeys',       icon: 'airship-flight-assist-icon', badge: 'New' },
  { id: 'sms',       label: 'SMS campaigns',  icon: 'airship-sms',        caret: true },
  { id: 'rewards',   label: 'Rewards',        heart: true },
  { id: 'feedback',  label: 'Feedback',       icon: 'airship-feedback' },
  { id: 'forms',     label: 'Forms',          icon: 'form_icon' },
  { id: 'database',  label: 'Database',       icon: 'airship-circle-user-icon', caret: true },
];

function Heart() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M12 21s-7.5-4.9-9.7-9.2C.7 8.5 2.3 5 5.6 5c2 0 3.3 1.2 4.4 2.6C11.1 6.2 12.4 5 14.4 5c3.3 0 4.9 3.5 3.3 6.8C19.5 16.1 12 21 12 21z"
        stroke="#5b7790" strokeWidth="1.7" strokeLinejoin="round"></path>
    </svg>
  );
}

export function Sidenav() {
  return (
    <aside className="sidenav">
      <img className="sidenav__logo" src="assets/airship-logo-purple.png" alt="Airship" />
      {NAV.map(n => (
        <a key={n.id} className="nav-item">
          {n.heart
            ? <span className="ic ic--heart"><Heart /></span>
            : <span className="ic" style={{ backgroundImage: `url(assets/icons/${n.icon}.svg)` }}></span>}
          {n.label}
          {n.badge && <span className="nav-badge">{n.badge}</span>}
          {n.caret && <span className="nav-item__chev"></span>}
        </a>
      ))}
      {/* Tools — expanded, active section */}
      <a className="nav-item is-active">
        <span className="ic" style={{ backgroundImage: 'url(assets/icons/airship-wrench-hover.svg)' }}></span>
        Tools
        <span className="nav-item__chev is-open" style={{ borderColor: 'var(--primary)' }}></span>
      </a>
      <div className="nav-sub">
        <a className="nav-sub__item">Create contact</a>
        <a className="nav-sub__item">Contact uploader</a>
        <a className="nav-sub__item">Content manager</a>
        <a className="nav-sub__item is-active">Community content</a>
      </div>
      <a className="nav-item">
        <span className="ic" style={{ backgroundImage: 'url(assets/icons/airship-cog.svg)' }}></span>
        Settings <span className="nav-item__chev"></span>
      </a>
      <a className="nav-item">
        <span className="ic" style={{ backgroundImage: 'url(assets/icons/clipboard.svg)' }}></span>
        Console <span className="nav-item__chev"></span>
      </a>
    </aside>
  );
}

/* ---------------- Topbar with role switch ---------------- */
export function Topbar({ role, onRole, siteCount }) {
  const user = role === 'site'
    ? { name: 'Megan Hill', sub: `Multi-site manager · ${siteCount || 0} sites`, av: 'MH', col: 'var(--airship-gradient)' }
    : { name: 'Jo Patel', sub: 'Central Marketing', av: 'JP', col: 'linear-gradient(135deg,#3180FF,#1571dd)' };
  return (
    <header className="topbar">
      <div className="topbar__title">Content <strong>Manager</strong></div>
      <div className="topbar__spacer"></div>
      <div className="roleswitch" role="tablist" aria-label="View as">
        <button className={`roleswitch__opt${role === 'site' ? ' is-on' : ''}`} onClick={() => onRole('site')}>
          <span className="roleswitch__dot"></span> Site view
        </button>
        <button className={`roleswitch__opt${role === 'reviewer' ? ' is-on' : ''}`} onClick={() => onRole('reviewer')}>
          <span className="roleswitch__dot"></span> Reviewer view
        </button>
      </div>
      <div className="userchip">
        <div className="userchip__av" style={{ background: user.col }}>{user.av}</div>
        <div className="userchip__meta"><b>{user.name}</b><span>{user.sub}</span></div>
      </div>
    </header>
  );
}
