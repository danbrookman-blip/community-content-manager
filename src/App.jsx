import React, { useState, useCallback, useEffect } from 'react';
import { DEFAULT_MY_SITES, SUBMISSIONS, loungeById, targetLounges } from './data.js';
import { Sidenav, Topbar } from './components/Chrome.jsx';
import { SiteDashboard, Wizard, ManageSitesModal } from './components/SiteFlow.jsx';
import { ReviewQueue, ReviewDetail } from './components/Review.jsx';

const MY_SITES_KEY = 'ccm.mySites';
function loadMySites() {
  try { const v = JSON.parse(localStorage.getItem(MY_SITES_KEY)); if (Array.isArray(v) && v.length) return v; } catch (e) {}
  return DEFAULT_MY_SITES;
}

export default function App() {
  const [role, setRole] = useState('site');
  const [submissions, setSubmissions] = useState(SUBMISSIONS);
  const [mySites, setMySites] = useState(loadMySites);
  const [scope, setScope] = useState('all');          // 'all' | loungeId
  const [route, setRoute] = useState({ name: 'dashboard' });
  const [manageOpen, setManageOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [done, setDone] = useState(null);

  useEffect(() => { try { localStorage.setItem(MY_SITES_KEY, JSON.stringify(mySites)); } catch (e) {} }, [mySites]);

  const showToast = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(null), 2800); }, []);

  const switchRole = (r) => { setRole(r); setRoute(r === 'site' ? { name: 'dashboard' } : { name: 'queue' }); };

  const saveSites = (ids) => {
    setMySites(ids);
    setManageOpen(false);
    if (scope !== 'all' && !ids.includes(scope)) setScope('all');
    showToast(`Saved — you manage ${ids.length} ${ids.length === 1 ? 'site' : 'sites'}`);
  };

  // SITE
  const submitContent = (sub) => {
    setSubmissions(list => [sub, ...list]);
    setRoute({ name: 'dashboard' });
    setDone(sub);
  };

  // REVIEWER
  const approve = (s) => {
    setSubmissions(list => list.map(x => x.id === s.id ? { ...x, status: 'approved', scheduledFor: 'Mon 15 Jun, 09:00', note: undefined } : x));
    setRoute({ name: 'queue' });
    const n = targetLounges(s).length;
    showToast(`Approved — scheduled for ${n > 1 ? n + ' sites' : loungeById(s.lounge).name}`);
  };
  const requestChanges = (s, note) => {
    setSubmissions(list => list.map(x => x.id === s.id ? { ...x, status: 'changes', note } : x));
    setRoute({ name: 'queue' });
    showToast(`Sent back to ${loungeById(targetLounges(s)[0]).name}`);
  };

  // initial selection for the wizard = current scope (a specific lounge) or none
  const wizardInitial = (scope !== 'all') ? [scope] : [];

  let view;
  if (role === 'site') {
    if (route.name === 'wizard') {
      view = <Wizard mySites={mySites} initialSelection={wizardInitial}
        onCancel={() => setRoute({ name: 'dashboard' })} onSubmit={submitContent}
        onManage={() => setManageOpen(true)} />;
    } else if (route.name === 'detail') {
      view = <ReviewDetail submission={route.sub} readOnly onBack={() => setRoute({ name: 'dashboard' })} />;
    } else {
      view = <SiteDashboard mySites={mySites} scope={scope} submissions={submissions}
        onNew={() => setRoute({ name: 'wizard' })}
        onOpen={(s) => setRoute({ name: 'detail', sub: s })}
        onScope={setScope} onManage={() => setManageOpen(true)} />;
    }
  } else {
    if (route.name === 'detail') {
      view = <ReviewDetail submission={route.sub} onBack={() => setRoute({ name: 'queue' })}
        onApprove={approve} onRequestChanges={requestChanges} />;
    } else {
      view = <ReviewQueue submissions={submissions} onOpen={(s) => setRoute({ name: 'detail', sub: s })} />;
    }
  }

  return (
    <div className="app">
      <Sidenav />
      <div className="main">
        <Topbar role={role} onRole={switchRole} siteCount={mySites.length} />
        {view}
      </div>

      {manageOpen && <ManageSitesModal mySites={mySites} onSave={saveSites} onClose={() => setManageOpen(false)} />}

      {done && (
        <div className="mask" onClick={() => setDone(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal__icon modal__icon--ok"></div>
            <div className="modal__title">Submitted for review</div>
            <div className="modal__body">
              Nice one. Your content for <b>{targetLounges(done).length > 1 ? `${targetLounges(done).length} sites` : loungeById(done.lounge).name}</b> is now with the central team.
              You’ll get a notification when it’s approved and scheduled — or if they need a small tweak.
            </div>
            <div className="modal__actions">
              <button className="btn btn--ghost" onClick={() => { setDone(null); switchRole('reviewer'); }}>See the reviewer view</button>
              <button className="btn btn--primary" onClick={() => setDone(null)}>Done</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
