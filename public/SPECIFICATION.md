# Community Content Manager — Build Specification

**Status:** Draft for engineering · **Owner:** Dan Brookman · **Last updated:** 2026-06-14

A new tool inside the Airship **Content Manager** platform (the *Tools* area of the in-app nav). It lets **multi-site managers** at a hospitality group (modelled on the Loungers café-bar estate) submit local stories and charity appeals for the lounges they look after, and lets the **central marketing team** review, approve and schedule that content into each site's pre-designed email — replacing the spreadsheet-and-copy-paste workflow.

This document is the build spec for engineering. Two working references exist:

| Reference | What it is | Where |
|---|---|---|
| **Live demo** | Click-through React prototype, all screens & flows | https://danbrookman-blip.github.io/community-content-manager/ |
| **React source** | Self-contained Vite/React build | `github.com/danbrookman-blip/community-content-manager` |
| **Production implementation** | Native re-platform into the real Airship CRM | `airship-crm-dashboard`, branch `feat/community-content-manager` (Nuxt 2 / Vue 2.7) |

> The demo uses **placeholder data** (lounge names, people, charities are invented). Treat copy as final (British English, Toggle's calm product voice); treat data as illustrative.

---

## 1. Goals & non-goals

**Goals**
- Let a multi-site manager produce on-brand community/charity emails for one or many of their sites in one pass, without copy-pasting between spreadsheets and the email builder.
- Give central marketing a single queue to review, approve+schedule, or send back submissions across the estate.
- Guarantee brand consistency: managers fill fixed fields inside approved creative templates; they never touch layout or styling.
- Each targeted site's email renders with that site's own branding (logo colour) and audience.

**Non-goals (v1)**
- No free-form email design by site managers (templates only).
- No direct send — approved content is *scheduled* into the existing email pipeline.
- No new auth/role system — reuse the platform's existing user roles and permissions.
- Not a replacement for the main email builder; it's a constrained, template-driven feeder.

---

## 2. Users & roles

| Role | Who | Capabilities |
|---|---|---|
| **Site manager** (multi-site) | e.g. an area/venue manager looking after a cluster of lounges | Configure which sites they manage; create submissions via the wizard; track their submissions; read-only view of their own submitted items. |
| **Reviewer** (central marketing) | central team | See all submissions across the estate; open a submission; approve & schedule, or request changes with a note. |

- In production, **role is derived from the authenticated user** and their permissions — a user sees one side. Wire into the existing permission model (see the CRM's `validateUserPermissions` / role-permission checks).
- The prototype's **top-bar role switch is a demo affordance only** so both sides can be shown; it must not ship as a user-facing toggle.

---

## 3. Information architecture

- Lives under **Tools → Community content** in the existing left side-nav (sibling to *Create contact*, *Contact uploader*, *Content manager*).
- App shell (side-nav + top bar) is the existing platform chrome; this feature only owns the content area.
- Navigation within the feature (prototype uses in-memory routing): **dashboard / wizard / detail / queue**. In production, back these with real routes:
  - `/community-content` — site dashboard (or reviewer queue, by role)
  - `/community-content/new` — create wizard
  - `/community-content/:id` — submission detail
- Gate the route(s) behind auth + the relevant permission, like other Tools pages.

---

## 4. Domain model

### 4.1 Entities

**Site (a.k.a. Lounge / Unit)** — maps to an existing CRM *unit*.
| Field | Type | Notes |
|---|---|---|
| `id` | string/int | unit id |
| `name` | string | e.g. "Curio Lounge" |
| `town` | string | display only |
| `audience` | int | opted-in recipient count (for "X regulars" + reach totals) |
| `color` | hex | site brand colour — drives chips and the email logo block |
| `region` | enum | grouping for the site picker (South West, South East & London, Wales, Midlands, North, …) |

The estate is large (**265** sites in the model); the demo ships a 23-site subset. Region grouping mirrors the regional-manager structure.

**Template** — a creative published by central marketing.
| Field | Type | Notes |
|---|---|---|
| `id` | string | `loungeaid`, `recap`, `xmas`, `course` |
| `name` | string | display name |
| `desc` | string | one-line description |
| `kicker` | string | email eyebrow text |
| `accent` | hex | CTA + kicker colour |
| `art` | gradient | hero/card art when no image |
| `fields` | Field[] | see 4.2 — the editable fields for this template |
| `soon` | bool | "Coming soon" → selectable=false |

v1 live templates: **LoungeAid charity appeal** (`loungeaid`), **Local charity event recap** (`recap`). Coming soon (visible, disabled): **Festive at the Lounge** (`xmas`), **Community course or class** (`course`). Templates must be data-driven/extensible — adding one is a config change, not a code change.

**Submission** — one piece of content targeting one or more sites.
| Field | Type | Notes |
|---|---|---|
| `id` | string | e.g. `cc-1042` |
| `lounges` | Site.id[] | target sites (1..n). (Prototype also keeps a scalar `lounge` = first id for convenience; backend should standardise on the array.) |
| `template` | Template.id | |
| `headline` | string | |
| `body` | text | the paragraph; AI-polishable |
| `eventDate` | datetime? | optional |
| `raised` | number? | recap template only |
| `ctaText` | string | button label |
| `ctaUrl` | url | button link |
| `images` | Image[] | max 1 in v1; object URL in prototype, real upload in prod |
| `status` | enum | see 5.1 |
| `aiPolished` | bool | body was AI-improved |
| `note` | text? | reviewer's change-request note |
| `submittedBy` | string | user display name |
| `submittedAt` | datetime | |
| `scheduledFor` | string? | human schedule string once approved/sent |
| `sent` | int? | delivered count once live |

**Managed sites (per user)** — the set of `Site.id`s a manager looks after. Prototype persists to `localStorage` (`ccm.mySites`); production should persist server-side against the user.

### 4.2 Field definitions & constraints

Fields are defined **per template**. Character limits are hard and exist so copy fits the email layout.

| Field | Type | Limit | Required | Templates | Notes |
|---|---|---|---|---|---|
| `headline` | text | **55** | yes | all | email H1 |
| `body` | textarea | **320** | yes | all | AI "Improve" available |
| `eventDate` | datetime-local | — | no | all | optional event date/time |
| `raised` | number (£) | — | no | recap | shows "Raised together £X" block when > 0 |
| `ctaText` | text | **24** | yes | all | defaults to template's default CTA |
| `ctaUrl` | url | **120** | yes | all | |
| image | file (jpg/png) | 1 image, ≤5MB | no | all | upload or "use a sample" placeholder |

Counter behaviour: live character count; turns **amber at >85%** of limit, **red over limit**; over-limit blocks progression.

---

## 5. Workflows & states

### 5.1 Submission lifecycle

```
draft ──▶ review ──▶ approved ──▶ live (sent)
              │  ▲
              ▼  │
           changes ─┘   (resubmit returns to review)
```

| Status | Label | Set when | Visible to |
|---|---|---|---|
| `draft` | Draft | saved but not submitted | site manager |
| `review` | In review | submitted | both |
| `changes` | Changes requested | reviewer sends back (with note) | both |
| `approved` | Approved | reviewer approves (schedule attached) | both |
| `live` | Sent | scheduled email has gone out | both |

Status pill colours (from design tokens): draft `#EEF1F4/#6D90B4`, review `#FFF1DB/#B47A12`, changes `#FDE3E3/#C9494A`, approved `#DFEED4/#54922A`, live `#DCEBFF/#2769D6` (the live dot blinks as a "sent" indicator).

### 5.2 Create flow (site manager, 4-step wizard)

1. **Sites** — multi-select from the manager's sites (toggle to all sites + search; "select all my sites / clear / manage my sites"). Live summary: *N selected · X recipients* (recipients = sum of audiences). Cannot continue with 0 selected.
2. **Template** — pick a live template; coming-soon cards are dimmed/disabled.
3. **Details** — the template's fields with live counters + an image dropzone, beside a **live email preview**. When >1 site is selected, a preview switcher re-renders the email per site's branding. "Improve with Airship AI" on the body (see §6). Continue blocked while any required field empty or any field over limit.
4. **Review** — read-only summary (sites + per-site recipients, template, all fields, image) + final preview. **Submit for review** → creates submission with `status: review`, returns to dashboard, shows success modal.

The **same copy is applied to every targeted site**; only the per-site branding/audience differs.

### 5.3 Review flow (reviewer)

- **Queue**: table of all submissions; filter tabs (In review *default*, Changes requested, Scheduled, Sent, All) with counts; lounge filter; search (headline + lounge name). Stats: awaiting review, sent back, scheduled, active lounges (n / 265).
- **Detail**: full submission + email preview (+ per-site switcher for multi-site). Actions (only when status is `review` or `changes`):
  - **Approve & schedule** → `status: approved`, attach schedule, toast naming site count / lounge.
  - **Request changes** → modal for a note (required) → `status: changes` + note attached; toast "Sent back to {Lounge}".
  - **Edit copy** (stub in prototype — define whether reviewers can edit inline or only send back).

### 5.4 Manage my sites

Modal: region-grouped multi-select of the whole estate, search, per-region select-all, live "*N of 265 selected*" + total recipients. Save persists the manager's site set. If the currently-scoped site is removed, scope resets to "all my sites".

---

## 6. Airship AI — copy improvement

- On the **body** field only. Button "Improve with Airship AI" → ~1.4s "thinking" state (3 pulsing dots, field disabled) → replaces body with improved copy → shows "Polished by Airship AI" tag + **Undo** (restores the pre-polish text).
- Prototype uses canned copy (`aiPolish()`); **production calls a real Airship AI copy-improvement endpoint** on the body text (and ideally the template/site context). `submission.aiPolished` records whether AI was used (surfaced to reviewers).
- Define: rate limits, failure/timeout handling, and whether the polished result is editable afterwards (prototype: yes, it's just text in the field).

---

## 7. Email preview

A faithful render of the resulting email, used in the wizard and review detail:
- Warm canvas (`#FBF6EE`), deliberately distinct from the cool product chrome.
- Per-site **logo block** coloured by `Site.color`; mock mail-client bar ("From {Lounge} · to N regulars").
- Template kicker, headline, optional date pill, optional "Raised together £X" block (recap), body, coloured CTA, footer.
- Placeholder text (muted italic) until the manager types.
- Uses Montserrat for the creative headings; Lato for product UI.

Define how the preview maps to the **actual** templated email in the send pipeline (the preview must match what recipients get).

---

## 8. Business rules

- A submission targets **1..n sites**; recipient totals sum site audiences; the preview switcher iterates sites.
- Required fields + character limits gate submission (per §4.2).
- Only `review` and `changes` submissions are actionable by reviewers.
- Request-changes **requires** a non-empty note.
- Approve attaches a schedule and moves to `approved`; the send pipeline later flips to `live` with a delivered count.
- Managers only see/submit to their managed sites (reviewers see all).
- Coming-soon templates are non-selectable.

---

## 9. Backend / API requirements

The CRM uses an axios `apiCall` util against a REST backend (Bearer token, `withCredentials`). Suggested endpoints (align naming with existing conventions):

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/community-content/sites` | estate directory (id, name, town, audience, color, region); paginated/searchable |
| `GET` | `/community-content/my-sites` · `PUT` | get/set the user's managed sites |
| `GET` | `/community-content/templates` | published templates + their field definitions |
| `GET` | `/community-content/submissions?status=&lounge=&scope=&q=&page=` | list (role-scoped) |
| `POST` | `/community-content/submissions` | create (status `review` or `draft`) |
| `GET` | `/community-content/submissions/:id` | detail |
| `POST` | `/community-content/submissions/:id/approve` | → `approved` + schedule |
| `POST` | `/community-content/submissions/:id/request-changes` | body: `{ note }` → `changes` |
| `POST` | `/community-content/submissions/:id/resubmit` | → `review` |
| `POST` | `/community-content/ai/improve-copy` | body: `{ text, template, siteId? }` → improved text |
| `POST` | `/community-content/images` | image upload → URL |
| `POST` | `/community-content/submissions/:id/schedule` (internal) | hook into existing scheduled-email pipeline per site |

Cross-cutting: role/permission enforcement server-side; audit trail (who submitted/approved/changed, when); the approve action must create the actual scheduled email per targeted site in the existing pipeline.

---

## 10. Non-functional

- **Responsive:** two-column builder/detail collapse to one column ≤1080px; stat row → 2 cols; site grids → 1 col ≤720px.
- **Accessibility:** keyboard-operable wizard, modals, pickers; visible focus; `prefers-reduced-motion` should gate the hover lifts, blinking "sent" dot and AI pulse (prototype does not).
- **Performance:** estate is 265+ sites — site pickers/queue must paginate/virtualise/search server-side, not load everything.
- **i18n:** copy is British English; keep strings externalisable.
- **Persistence:** managed sites server-side per user (prototype uses localStorage); submissions are server-backed (prototype is in-memory).

---

## 11. Design system & assets

- Build on the existing **Toggle/Airship** design tokens (colours, type, radii, spacing, shadows, motion). Primary `#3180FF`; success `#71BE37`; danger `#ED7B7C`; warning `#E6A831`; text `#354B64`. Airship brand gradient (pink→purple) is reserved for AI features, the logo and accents.
- Type: **Lato** for product UI, **Montserrat** for email creative headings.
- Reuse existing **Toggle components** (buttons, inputs, modals, tables, badges, side-nav) rather than rebuilding — the Nuxt implementation already does this (`toggle-components-library`). Bespoke pieces (email preview, content cards, wizard stepper, lounge chips, multi-site picker) have no library equivalent and are custom.
- Icons via the platform's icon set (background-image convention) — not Lucide/Heroicons.

---

## 12. Implementation notes (current state)

- **Production code already exists** on `airship-crm-dashboard` branch `feat/community-content-manager` (Nuxt 2 / Vue 2.7): page at `pages/community-content/index.vue`, components under `components/CommunityContent/`, Vuex module `store/communityContent.js`, data/helpers in `utils/communityContent.js`, styles in `assets/scss/_community-content.scss`, nav wired into `components/SideNav.vue`. It is **demo-data / in-memory** — §9 (API), §2 (real role gating) and §6 (real AI call) are the remaining production wiring.
- The React build is the design source of truth for look & behaviour.

---

## 13. Open questions for the team

1. **Edit copy** by reviewers — inline edit, or send-back only?
2. AI copy improvement — endpoint, rate limits, context passed, post-polish editability.
3. Scheduling — does approve pick a slot automatically, or does the reviewer choose date/time per site?
4. Images — 1 only, or several? Asset library vs upload? Size/format rules.
5. Drafts — can managers save drafts (status exists in the model) and resume? Auto-save?
6. Notifications — how are managers told of approve/changes (in-app, email)?
7. Permissions — exact role/permission IDs that gate site vs reviewer capabilities.
8. Multi-site at scale — selecting hundreds of sites: caps, "all in region" shortcuts, performance.

---

## 14. Acceptance criteria (v1)

- [ ] Tools → Community content is reachable by permitted users; role determines site vs reviewer experience.
- [ ] A manager can create a submission across 1..n of their sites via the 4-step wizard, with live preview per site, character-limit enforcement, optional image, and optional AI copy improvement; submitting creates a `review` item and notifies the reviewer.
- [ ] A reviewer can filter/search the queue, open a submission, and either approve+schedule (content is queued into each site's email pipeline) or request changes with a required note.
- [ ] Status lifecycle and all transitions behave per §5.1; statuses/counts are accurate across both views.
- [ ] Managed-sites configuration persists per user server-side.
- [ ] Renders correctly and is usable at the breakpoints in §10; meets the a11y bar in §10.
- [ ] All data is server-backed via §9 (no localStorage/in-memory state in production).
```
