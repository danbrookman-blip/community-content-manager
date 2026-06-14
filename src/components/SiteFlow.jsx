import React, { useState, useRef, useMemo } from 'react';
import {
  LOUNGES, REGION_ORDER, ESTATE_TOTAL, TEMPLATES, TEMPLATE_LIST, FIELDS, aiPolish,
  fmtDate, fmtEventDate, loungeById, initials, targetLounges, sumAudience,
} from '../data.js';
import { StatusPill, TemplateBadge, LoungeChip, EmailPreview } from './Shared.jsx';

/* ======================= shared: stacked lounge chips ======================= */
export function LoungeStack({ ids, max = 3 }) {
  const shown = ids.slice(0, max);
  const extra = ids.length - shown.length;
  return (
    <span className="lstack">
      {shown.map((id, i) => {
        const l = loungeById(id);
        return <span key={id} className="lstack__chip" style={{ background: l.color, zIndex: max - i }}>{initials(l.name)}</span>;
      })}
      {extra > 0 && <span className="lstack__more">+{extra}</span>}
    </span>
  );
}

/* ======================= DASHBOARD ======================= */
const SITE_TABS = [
  { id: 'all',      label: 'All' },
  { id: 'draft',    label: 'Drafts' },
  { id: 'review',   label: 'In review' },
  { id: 'changes',  label: 'Needs changes' },
  { id: 'approved', label: 'Scheduled' },
  { id: 'live',     label: 'Sent' },
];

export function SiteDashboard({ mySites, scope, submissions, onNew, onOpen, onScope, onManage }) {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  const myLounges = mySites.map(loungeById).filter(Boolean);
  const isAll = scope === 'all';
  const scopeIds = isAll ? mySites : [scope];
  const scopeSet = new Set(scopeIds);
  const scopeLounge = isAll ? null : loungeById(scope);

  const mine = submissions.filter(s => targetLounges(s).some(id => scopeSet.has(id)));
  const counts = useMemo(() => {
    const c = { all: mine.length };
    mine.forEach(s => { c[s.status] = (c[s.status] || 0) + 1; });
    return c;
  }, [mine]);

  const filtered = mine.filter(s => {
    if (tab !== 'all' && s.status !== tab) return false;
    if (q && !(s.headline || '').toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const liveCount = mine.filter(s => s.status === 'live').length;
  const pendingCount = mine.filter(s => s.status === 'review' || s.status === 'changes').length;
  const reach = mine.filter(s => s.status === 'live').reduce((a, s) => a + (s.sent || 0), 0);

  return (
    <div className="content content--narrow">
      <div className="page-head">
        <div className="page-head__main">
          <h1>Community content</h1>
          <p>Submit local stories and appeals from the lounges you manage. We’ll slot them into the right scheduled emails once the team has given them a quick check.</p>
        </div>
        <div className="page-head__actions">
          <button className="btn btn--primary btn--lg" onClick={onNew}>
            <span className="bic" style={{ background: 'url(assets/icons/add_circle.svg) center/contain no-repeat', filter: 'brightness(0) invert(1)' }}></span>
            New community content
          </button>
        </div>
      </div>

      <div className="legacy-note">
        <span className="legacy-note__ic"></span>
        <p>No more copy-pasting from spreadsheets. Pick your sites and a template, fill in the details once, and the same story is queued for every lounge you manage — each with its own logo and audience.</p>
      </div>

      {/* scope picker + stats */}
      <div className="stat-row">
        <div className="dropdown" style={{ gridColumn: 'span 1' }}>
          <div className="lounge-context" onClick={() => setMenu(m => !m)}>
            {isAll
              ? <span className="lounge-chip lounge-chip--all">{mySites.length}</span>
              : <LoungeChip lounge={scopeLounge} />}
            <div className="lounge-context__meta">
              <b>{isAll ? 'All my sites' : scopeLounge.name}</b>
              <span>{isAll
                ? `${mySites.length} lounges · ${sumAudience(mySites).toLocaleString()} regulars`
                : `${scopeLounge.town} · ${scopeLounge.audience.toLocaleString()} regulars`}</span>
            </div>
            <span className="lounge-context__chev"></span>
          </div>
          {menu && (
            <div className="dropdown__menu" onMouseLeave={() => setMenu(false)}>
              <div className={`dropdown__item${isAll ? ' is-on' : ''}`} onClick={() => { onScope('all'); setMenu(false); }}>
                <span className="lounge-chip lounge-chip--all" style={{ width: 30, height: 30, fontSize: '0.72rem', borderRadius: 7 }}>{mySites.length}</span>
                <div className="lounge-context__meta"><b>All my sites</b><span>{mySites.length} lounges · {sumAudience(mySites).toLocaleString()} regulars</span></div>
              </div>
              <div className="dropdown__divide"></div>
              {myLounges.map(l => (
                <div key={l.id} className={`dropdown__item${l.id === scope ? ' is-on' : ''}`}
                     onClick={() => { onScope(l.id); setMenu(false); }}>
                  <span className="mini-chip" style={{ background: l.color }}>{initials(l.name)}</span>
                  <div className="lounge-context__meta"><b>{l.name}</b><span>{l.town} · {l.audience.toLocaleString()}</span></div>
                </div>
              ))}
              <div className="dropdown__divide"></div>
              <div className="dropdown__item dropdown__item--action" onClick={() => { onManage(); setMenu(false); }}>
                <span className="mini-chip mini-chip--ghost"></span>
                <div className="lounge-context__meta"><b>Manage my sites…</b><span>Add or remove the lounges you look after</span></div>
              </div>
            </div>
          )}
        </div>
        <div className="stat">
          <div className="stat__label">Awaiting review</div>
          <div className="stat__value">{pendingCount}</div>
          <div className="stat__sub">{isAll ? 'across your sites' : 'at this lounge'}</div>
        </div>
        <div className="stat">
          <div className="stat__label">Sent this year</div>
          <div className="stat__value">{liveCount}</div>
          <div className="stat__sub">community emails live</div>
        </div>
        <div className="stat">
          <div className="stat__label">People reached</div>
          <div className="stat__value">{reach > 0 ? reach.toLocaleString() : '—'}</div>
          <div className="stat__sub">from your stories</div>
        </div>
      </div>

      <div className="filterbar">
        {SITE_TABS.map(t => (
          <button key={t.id} className={`chip-tab${tab === t.id ? ' is-on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}{counts[t.id] ? <span className="chip-tab__n">{counts[t.id]}</span> : null}
          </button>
        ))}
        <div className="searchbox">
          <input placeholder="Search your content…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-cc">
          <p style={{ fontWeight: 700, color: 'var(--fg)', marginBottom: 6 }}>Nothing here yet</p>
          <p style={{ margin: 0 }}>When you submit content it’ll show up here so you can track its progress.</p>
        </div>
      ) : (
        <div className="cc-grid">
          {filtered.map(s => <ContentCard key={s.id} s={s} onOpen={() => onOpen(s)} showLounge />)}
        </div>
      )}
    </div>
  );
}

function ContentCard({ s, onOpen, showLounge }) {
  const t = TEMPLATES[s.template];
  const img = s.images && s.images[0];
  const targets = targetLounges(s);
  const primary = loungeById(targets[0]);
  return (
    <div className="cc-card" onClick={onOpen}>
      <div className="cc-card__media" style={{ background: t.art }}>
        {img && img.url
          ? <img src={img.url} alt="" />
          : <div className="cc-card__media-ph"><span>{img ? (img.ph || t.heroNote) : t.kicker}</span></div>}
        <span className="cc-card__tbadge"><TemplateBadge template={s.template} /></span>
      </div>
      <div className="cc-card__body">
        {showLounge && (
          <div className="cc-card__lounge">
            <LoungeStack ids={targets} max={3} />
            <span>{targets.length > 1 ? `${primary.name} +${targets.length - 1} more` : primary.name}</span>
          </div>
        )}
        <div className="cc-card__title">{s.headline || <span style={{ color: 'var(--fg-subtle)', fontStyle: 'italic' }}>Untitled draft</span>}</div>
        <div className="cc-card__excerpt">{s.body}</div>
        <div className="cc-card__foot">
          <StatusPill status={s.status} />
          <span className="cc-card__meta">
            {(s.status === 'approved' || s.status === 'live') && s.scheduledFor ? s.scheduledFor : fmtDate(s.submittedAt)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ======================= MANAGE MY SITES (user configuration) ======================= */
export function ManageSitesModal({ mySites, onSave, onClose }) {
  const [sel, setSel] = useState(new Set(mySites));
  const [q, setQ] = useState('');

  const toggle = (id) => setSel(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const matches = (l) => !q || (l.name + ' ' + l.town).toLowerCase().includes(q.toLowerCase());

  const byRegion = REGION_ORDER.map(r => ({
    region: r,
    lounges: LOUNGES.filter(l => l.region === r && matches(l)),
  })).filter(g => g.lounges.length);

  const regionAllSelected = (g) => g.lounges.every(l => sel.has(l.id));
  const toggleRegion = (g) => setSel(s => {
    const n = new Set(s);
    const all = g.lounges.every(l => n.has(l.id));
    g.lounges.forEach(l => all ? n.delete(l.id) : n.add(l.id));
    return n;
  });

  return (
    <div className="mask" onClick={onClose}>
      <div className="modal modal--sites" onClick={e => e.stopPropagation()}>
        <div className="sites__head">
          <div>
            <div className="modal__title" style={{ marginBottom: 2 }}>Manage my sites</div>
            <div className="sites__sub">Choose the lounges you look after. These are the sites you’ll see and publish to.
              <b> {sel.size}</b> of {ESTATE_TOTAL} selected.</div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>

        <div className="sites__search">
          <div className="searchbox" style={{ flex: 1 }}>
            <input placeholder="Search all sites by name or town…" value={q} onChange={e => setQ(e.target.value)} autoFocus />
          </div>
          <button className="btn btn--quiet btn--sm" onClick={() => setSel(new Set())}>Clear all</button>
        </div>

        <div className="sites__body">
          {byRegion.map(g => (
            <div className="sites__region" key={g.region}>
              <div className="sites__region-head">
                <span>{g.region}</span>
                <button className="sites__region-all" onClick={() => toggleRegion(g)}>
                  {regionAllSelected(g) ? 'Deselect region' : 'Select all'}
                </button>
              </div>
              <div className="sites__grid">
                {g.lounges.map(l => (
                  <button key={l.id} className={`site-opt${sel.has(l.id) ? ' is-sel' : ''}`} onClick={() => toggle(l.id)}>
                    <span className={`site-opt__box${sel.has(l.id) ? ' is-on' : ''}`}></span>
                    <span className="mini-chip" style={{ background: l.color }}>{initials(l.name)}</span>
                    <span className="site-opt__meta"><b>{l.name}</b><span>{l.town}</span></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {byRegion.length === 0 && <div className="sites__empty">No sites match “{q}”.</div>}
        </div>

        <div className="sites__foot">
          <span className="sites__count"><b>{sel.size}</b> sites selected · {sumAudience([...sel]).toLocaleString()} regulars</span>
          <span style={{ flex: 1 }}></span>
          <button className="btn btn--quiet" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary" disabled={sel.size === 0} onClick={() => onSave([...sel])}>Save my sites</button>
        </div>
      </div>
    </div>
  );
}

/* ======================= WIZARD ======================= */
const STEPS = ['Sites', 'Template', 'Details', 'Review'];

export function Wizard({ mySites, initialSelection, onCancel, onSubmit, onManage }) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(initialSelection && initialSelection.length ? [...initialSelection] : []);
  const [template, setTemplate] = useState(null);
  const [form, setForm] = useState({ headline: '', body: '', eventDate: '', ctaText: '', ctaUrl: '', raised: '' });
  const [images, setImages] = useState([]);
  const [ai, setAi] = useState({ state: 'idle', prev: null });
  const [previewId, setPreviewId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [q, setQ] = useState('');
  const fileRef = useRef(null);

  const tmpl = template ? TEMPLATES[template] : null;
  const fields = template ? FIELDS[template] : [];
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // the lounge currently shown in the preview
  const activePreviewId = (previewId && selected.includes(previewId)) ? previewId : selected[0];
  const previewLounge = activePreviewId ? loungeById(activePreviewId) : null;

  const toggleSel = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const chooseTemplate = (id) => {
    setTemplate(id);
    setForm(f => ({ ...f, ctaText: f.ctaText || TEMPLATES[id].ctaDefault, ctaUrl: f.ctaUrl || 'https://thelounges.co.uk/' }));
  };

  const overLimit = fields.some(f => f.max > 0 && (form[f.key] || '').length > f.max);
  const missing = fields.some(f => f.required && !String(form[f.key] || '').trim());
  const canSubmit = !overLimit && !missing;

  const runAi = () => {
    setAi({ state: 'thinking', prev: form.body });
    setTimeout(() => {
      set('body', aiPolish(template, form.body, previewLounge));
      setAi({ state: 'done', prev: form.body });
    }, 1400);
  };
  const undoAi = () => { if (ai.prev != null) set('body', ai.prev); setAi({ state: 'idle', prev: null }); };

  const addSample = () => setImages([{ ph: tmpl.heroNote }]);
  const onFile = (e) => { const f = e.target.files && e.target.files[0]; if (f) setImages([{ url: URL.createObjectURL(f), name: f.name }]); };

  const goNext = () => setStep(s => Math.min(s + 1, 3));
  const goBack = () => setStep(s => Math.max(s - 1, 0));

  const submit = () => {
    onSubmit({
      id: 'cc-' + Math.floor(1044 + Math.random() * 50),
      lounge: selected[0], lounges: [...selected], template,
      headline: form.headline, body: form.body, eventDate: form.eventDate,
      ctaText: form.ctaText, ctaUrl: form.ctaUrl, raised: form.raised,
      images, status: 'review', aiPolished: ai.state === 'done',
      submittedBy: 'Megan Hill', submittedAt: new Date(),
    });
  };

  // site list for step 0
  const myLounges = mySites.map(loungeById).filter(Boolean);
  const matches = (l) => !q || (l.name + ' ' + l.town).toLowerCase().includes(q.toLowerCase());
  const baseList = showAll ? LOUNGES : myLounges;
  const totalAudience = sumAudience(selected);

  return (
    <div className="content content--narrow">
      <button className="crumb" onClick={onCancel}>Back to community content</button>
      <div className="wizard">
        <Stepper step={step} />

        {/* STEP 0 — Sites (multi-select) */}
        {step === 0 && (
          <div className="wizard__panel">
            <div className="sites-pick__head">
              <div>
                <h2 className="section-title">Which sites is this for?</h2>
                <p className="section-sub" style={{ margin: 0 }}>Pick one or more of the lounges you manage. Each gets the email with its own logo and audience.</p>
              </div>
              <div className="sites-pick__summary">
                <b>{selected.length}</b> selected
                <span>{totalAudience.toLocaleString()} recipients</span>
              </div>
            </div>

            <div className="sites-pick__bar">
              <button className={`seg${!showAll ? ' is-on' : ''}`} onClick={() => setShowAll(false)}>My sites ({myLounges.length})</button>
              <button className={`seg${showAll ? ' is-on' : ''}`} onClick={() => setShowAll(true)}>All sites ({LOUNGES.length})</button>
              <div className="searchbox" style={{ minWidth: 220, marginLeft: 'auto' }}>
                <input placeholder="Search sites…" value={q} onChange={e => setQ(e.target.value)} />
              </div>
            </div>

            <div className="sites-pick__actions">
              <button className="link-btn" onClick={() => setSelected(myLounges.map(l => l.id))}>Select all my sites</button>
              <span className="dot-sep">·</span>
              <button className="link-btn" onClick={() => setSelected([])}>Clear</button>
              <span style={{ flex: 1 }}></span>
              <button className="link-btn link-btn--muted" onClick={onManage}>Manage my sites</button>
            </div>

            {showAll
              ? REGION_ORDER.map(r => {
                  const ls = LOUNGES.filter(l => l.region === r && matches(l));
                  if (!ls.length) return null;
                  return (
                    <div className="sites__region" key={r}>
                      <div className="sites__region-head"><span>{r}</span></div>
                      <div className="lounge-grid">{ls.map(l => <SiteToggle key={l.id} l={l} on={selected.includes(l.id)} onClick={() => toggleSel(l.id)} />)}</div>
                    </div>
                  );
                })
              : <div className="lounge-grid">
                  {myLounges.filter(matches).map(l => <SiteToggle key={l.id} l={l} on={selected.includes(l.id)} onClick={() => toggleSel(l.id)} />)}
                </div>}
          </div>
        )}

        {/* STEP 1 — Template */}
        {step === 1 && (
          <div className="wizard__panel">
            <h2 className="section-title">Choose a creative template</h2>
            <p className="section-sub">These are designed and approved by the central team — you just bring the local story.</p>
            <div className="tmpl-grid">
              {TEMPLATE_LIST.map(t => (
                <button key={t.id}
                  className={`tmpl-card${template === t.id ? ' is-sel' : ''}${t.soon ? ' is-soon' : ''}`}
                  onClick={() => !t.soon && chooseTemplate(t.id)}>
                  <div className="tmpl-card__art" style={{ background: t.art }}>
                    <span className="tmpl-card__art-label">{t.id === 'loungeaid' ? 'LoungeAid' : t.id === 'recap' ? 'Charity recap' : t.name}</span>
                  </div>
                  <div className="tmpl-card__body">
                    <div className="tmpl-card__name">{t.name}</div>
                    <div className="tmpl-card__desc">{t.desc}</div>
                  </div>
                  {t.soon ? <span className="tmpl-card__soon">Coming soon</span> : <span className="tmpl-card__check"></span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 — Details + preview */}
        {step === 2 && (
          <div className="builder">
            <div className="wizard__panel">
              <h2 className="section-title">Add your details</h2>
              <p className="section-sub">Fields have limits so everything fits the template neatly{selected.length > 1 ? ' — this copy goes to all ' + selected.length + ' sites' : ''}. The preview updates as you type.</p>
              {fields.map(f => (
                <FormField key={f.key} f={f} value={form[f.key]} onChange={v => set(f.key, v)}
                  ai={f.ai ? { state: ai.state, run: runAi, undo: undoAi } : null} />
              ))}

              <div className="field">
                <div className="field__label"><label>Images</label><span className="field__count">{images.length}/1</span></div>
                {images.length === 0 ? (
                  <div className="dropzone" onClick={() => fileRef.current && fileRef.current.click()}>
                    <span className="dropzone__ic"></span>
                    <span className="dropzone__t">Upload a photo</span>
                    <span className="dropzone__s">JPG or PNG up to 5MB — great for charity events</span>
                    <button className="btn btn--ghost btn--sm" type="button" onClick={(e) => { e.stopPropagation(); addSample(); }} style={{ marginTop: 8 }}>Use a sample photo</button>
                  </div>
                ) : (
                  <div className="thumb-row">
                    {images.map((im, i) => (
                      <div className="thumb" key={i}>
                        {im.url ? <img src={im.url} alt="" /> : <div className="thumb__ph" style={{ background: tmpl.art }}>{im.ph}</div>}
                        <button className="thumb__del" onClick={() => setImages([])}>×</button>
                      </div>
                    ))}
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFile} />
              </div>
            </div>

            <div className="preview-wrap">
              <div className="preview-head"><span className="preview-head__t">Live preview</span><TemplateBadge template={template} /></div>
              {selected.length > 1 && (
                <div className="preview-switch">
                  {selected.map(id => {
                    const l = loungeById(id);
                    return <button key={id} className={`preview-switch__opt${id === activePreviewId ? ' is-on' : ''}`} onClick={() => setPreviewId(id)}>
                      <span className="mini-chip" style={{ background: l.color, width: 18, height: 18, fontSize: '0.55rem', borderRadius: 5 }}>{initials(l.name)}</span>
                      {l.name.replace(' Lounge', '')}
                    </button>;
                  })}
                </div>
              )}
              <EmailPreview lounge={previewLounge} template={template} data={{ ...form, images }} />
            </div>
          </div>
        )}

        {/* STEP 3 — Review */}
        {step === 3 && (
          <div className="builder">
            <div className="wizard__panel">
              <h2 className="section-title">Review &amp; submit</h2>
              <p className="section-sub">Check it over. Once you submit, the central team gives it a quick review before it’s scheduled.</p>
              <div className="kv">
                <span className="kv__k">Sending to · {selected.length} {selected.length === 1 ? 'site' : 'sites'} · {totalAudience.toLocaleString()} recipients</span>
                <div className="target-list">
                  {selected.map(id => { const l = loungeById(id); return (
                    <span className="target-pill" key={id}><span className="mini-chip" style={{ background: l.color, width: 20, height: 20, fontSize: '0.58rem', borderRadius: 5 }}>{initials(l.name)}</span>{l.name} · {l.audience.toLocaleString()}</span>
                  ); })}
                </div>
              </div>
              <div className="kv"><span className="kv__k">Template</span><span className="kv__v">{tmpl.name}</span></div>
              <div className="kv"><span className="kv__k">Headline</span><span className="kv__v">{form.headline || '—'}</span></div>
              <div className="kv"><span className="kv__k">Description {ai.state === 'done' && <span className="ai-flag">Airship AI</span>}</span><span className="kv__v">{form.body || '—'}</span></div>
              {template === 'recap' && form.raised && <div className="kv"><span className="kv__k">Amount raised</span><span className="kv__v">£{Number(form.raised).toLocaleString()}</span></div>}
              {form.eventDate && <div className="kv"><span className="kv__k">Date</span><span className="kv__v">{fmtEventDate(form.eventDate)}</span></div>}
              <div className="kv"><span className="kv__k">Button</span><span className="kv__v">{form.ctaText} → {form.ctaUrl}</span></div>
              <div className="kv"><span className="kv__k">Image</span><span className="kv__v">{images.length ? (images[0].name || images[0].ph) : 'None added'}</span></div>
            </div>
            <div className="preview-wrap">
              <div className="preview-head"><span className="preview-head__t">Final preview</span><TemplateBadge template={template} /></div>
              {selected.length > 1 && (
                <div className="preview-switch">
                  {selected.map(id => { const l = loungeById(id);
                    return <button key={id} className={`preview-switch__opt${id === activePreviewId ? ' is-on' : ''}`} onClick={() => setPreviewId(id)}>
                      <span className="mini-chip" style={{ background: l.color, width: 18, height: 18, fontSize: '0.55rem', borderRadius: 5 }}>{initials(l.name)}</span>
                      {l.name.replace(' Lounge', '')}
                    </button>; })}
                </div>
              )}
              <EmailPreview lounge={previewLounge} template={template} data={{ ...form, images }} />
            </div>
          </div>
        )}

        {/* footer nav */}
        <div className="wizard__foot">
          {step > 0
            ? <button className="btn btn--ghost" onClick={goBack}>Back</button>
            : <button className="btn btn--quiet" onClick={onCancel}>Cancel</button>}
          <span className="spacer"></span>
          {step === 0 && selected.length === 0 && <span className="wizard__hint">Pick at least one site to continue.</span>}
          {step === 2 && overLimit && <span className="wizard__hint" style={{ color: 'var(--danger)' }}>Trim the fields that are over the limit.</span>}
          {step === 2 && !overLimit && missing && <span className="wizard__hint">Fill the required fields to continue.</span>}
          {step === 0 && <button className="btn btn--primary" disabled={selected.length === 0} onClick={goNext}>Continue</button>}
          {step === 1 && <button className="btn btn--primary" disabled={!template} onClick={goNext}>Continue</button>}
          {step === 2 && <button className="btn btn--primary" disabled={!canSubmit} onClick={goNext}>Review</button>}
          {step === 3 && <button className="btn btn--success btn--lg" onClick={submit}>Submit for review</button>}
        </div>
      </div>
    </div>
  );
}

function SiteToggle({ l, on, onClick }) {
  return (
    <button className={`lounge-opt${on ? ' is-sel' : ''}`} onClick={onClick}>
      <span className={`site-opt__box${on ? ' is-on' : ''}`}></span>
      <LoungeChip lounge={l} size={38} />
      <div className="lounge-opt__meta">
        <b>{l.name}</b>
        <span>{l.town} · {l.audience.toLocaleString()}</span>
      </div>
    </button>
  );
}

function Stepper({ step }) {
  return (
    <div className="stepper">
      {STEPS.map((label, i) => (
        <React.Fragment key={label}>
          {i > 0 && <div className={`step__line${i <= step ? ' is-filled' : ''}`}></div>}
          <div className={`step${i === step ? ' is-active' : ''}${i < step ? ' is-done' : ''}`}>
            <div className="step__num"><span>{i + 1}</span></div>
            <div className="step__label">{label}</div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

function FormField({ f, value, onChange, ai }) {
  const v = value || '';
  const over = f.max > 0 && v.length > f.max;
  const near = f.max > 0 && !over && v.length > f.max * 0.85;
  const countCls = over ? ' is-over' : near ? ' is-near' : '';

  const label = (
    <div className="field__label">
      <label>{f.label}{f.required && <span className="field__req"> *</span>}</label>
      {f.max > 0 && <span className={`field__count${countCls}`}>{v.length}/{f.max}</span>}
    </div>
  );

  let control;
  if (f.type === 'textarea') {
    control = <textarea className={`textarea${over ? ' is-over' : ''}`} value={v} placeholder={f.ph}
      onChange={e => onChange(e.target.value)} disabled={ai && ai.state === 'thinking'} />;
  } else if (f.type === 'datetime') {
    control = <input type="datetime-local" className="input" value={v} onChange={e => onChange(e.target.value)} />;
  } else if (f.type === 'number') {
    control = <input type="number" className="input" value={v} placeholder={f.ph} min="0" onChange={e => onChange(e.target.value)} />;
  } else {
    control = <input type={f.type === 'url' ? 'url' : 'text'} className={`input${over ? ' is-over' : ''}`} value={v}
      placeholder={f.ph} onChange={e => onChange(e.target.value)} />;
  }

  return (
    <div className="field">
      {label}
      {control}
      {ai && (
        <div className="ai-row">
          {ai.state === 'thinking'
            ? <span className="ai-thinking"><span className="ai-dot"></span><span className="ai-dot"></span><span className="ai-dot"></span> Airship AI is polishing your copy…</span>
            : ai.state === 'done'
              ? <><span className="ai-tag">Polished by Airship AI</span><button className="ai-undo" onClick={ai.undo}>Undo</button></>
              : <button className="btn btn--ai btn--sm" type="button" onClick={ai.run} disabled={!v.trim()}>
                  <span className="bic" style={{ background: 'url(assets/icons/bolt-solid.svg) center/contain no-repeat', filter: 'brightness(0) invert(1)' }}></span>
                  Improve with Airship AI
                </button>}
        </div>
      )}
      {f.help && <p className="field__help">{f.help}</p>}
    </div>
  );
}
