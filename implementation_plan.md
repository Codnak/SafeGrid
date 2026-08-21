# SafeGrid — Full-Stack Implementation Plan
**Team TRUST ME BRO · HA-101-6954 · HACQUIRE 2026**  
*Speed-optimized: leverage existing repos instead of building from scratch*

---

## PART 1 — GitHub Repos & npm Packages Per Module

> **Strategy:** Don't clone these repos wholesale. Read their source code for patterns, copy specific components/logic, and adapt to your Firebase + Next.js stack. This is faster than building blind and avoids license issues in the demo.

---

### MODULE 1 — GridReport *(Incident Intake & Triage Engine)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`BafanaCode/Emergency-Management-And-Response-System`](https://github.com/BafanaCode/Emergency-Management-And-Response-System) | GitHub Repo | Role-based Firestore structure, incident form layout, auth guards |
| [`Jessemwangi/sos`](https://github.com/Jessemwangi/sos) | GitHub Repo | Mobile-first SOS submit flow, TypeScript + Firestore patterns |
| `react-hook-form` | npm | Form state, validation, submit handling — zero boilerplate |
| `zod` | npm | Schema validation for incident submission payload |
| `react-dropzone` | npm | Drag-and-drop + camera-capture photo upload UI |
| `@radix-ui/react-switch` | npm | Anonymous toggle component (included in shadcn/ui) |

**What to build vs. reuse:**
- ✅ Reuse: Firestore write pattern + role auth guard from BafanaCode repo
- ✅ Reuse: Mobile SOS form layout from Jessemwangi/sos
- 🔨 Build: Keyword severity scorer (20 lines of TS, unique to SafeGrid)
- 🔨 Build: Step-by-step wizard layout (category → description → photo → location)

---

### MODULE 2 — GridPulse *(Live Situational Map & Alert Broadcast)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`danishx99/campus-safety-app`](https://github.com/danishx99/campus-safety-app) | GitHub Repo | Live incident map with role views, campus geofencing approach |
| [`perliedman/leaflet-realtime`](https://github.com/perliedman/leaflet-realtime) | npm | Real-time GeoJSON updates on Leaflet map (swap with Firestore onSnapshot) |
| [`geoman-io/leaflet-geoman`](https://github.com/geoman-io/leaflet-geoman) | npm | Draw campus zone polygons for overlay (M2-F7) |
| [`open-ews/open-ews`](https://github.com/open-ews/open-ews) | GitHub Repo | Emergency broadcast alert architecture reference |
| `leaflet` + `react-leaflet` | npm | Map core — install both |
| `@turf/turf` | npm | Haversine + geofence point-in-polygon calculations |
| `react-hot-toast` | npm | Alert banner + connection lost toasts |

**What to build vs. reuse:**
- ✅ Reuse: `leaflet-realtime` pattern → replace its polling with Firestore `onSnapshot`
- ✅ Reuse: Haversine distance → use `@turf/distance` instead of hand-rolling
- 🔨 Build: AlertBanner component (slide-down, red, dismissible)
- 🔨 Build: Pulsing red CSS keyframe for critical pins

---

### MODULE 3 — GridOps *(Responder Dashboard & Analytics)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`rahulpatel84/incident-io-heatmap-monitoring`](https://github.com/rahulpatel84/incident-io-heatmap-monitoring) | GitHub Repo | React 18 + Next.js + Recharts dashboard layout, SLA countdown timers |
| [`nicholashidalgo/da-ops-command-center`](https://github.com/nicholashidalgo/da-ops-command-center) | GitHub Repo | SLA tracking UI, Recharts + Tailwind layout, demand queue |
| `recharts` | npm | Bar chart (category breakdown), line chart (incidents over time) |
| `date-fns` | npm | Resolution time calculations, relative timestamps ("8 min ago") |
| `papaparse` | npm | CSV export for M8 hotspot report |

**What to build vs. reuse:**
- ✅ Reuse: Dashboard layout skeleton from `incident-io-heatmap-monitoring`
- ✅ Reuse: Recharts bar chart config from `da-ops-command-center`
- 🔨 Build: Firestore atomic transaction for "Claim" (prevents double-claim)
- 🔨 Build: 50m grid cell hotspot grouping logic (lat/lng rounding)

---

### MODULE 4 — GridVault *(Anonymous Reporting & Evidence Vault)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`globaleaks/globaleaks-whistleblowing-software`](https://github.com/globaleaks/globaleaks-whistleblowing-software) | GitHub Repo | Chain-of-custody access log UI pattern, evidence access control concepts |
| [`openwhistle/openwhistle`](https://github.com/openwhistle/openwhistle) | GitHub Repo | Multi-step anonymous submission wizard, token-based tracking |
| `crypto-js` | npm | Client-side AES encryption for reporter token (optional, visual wow) |
| `qrcode.react` | npm | QR code of incident ID on confirmation screen (15-min wow feature) |

**What to build vs. reuse:**
- ✅ Reuse: Access log timeline UI from GlobaLeaks reference
- 🔨 Build: Firebase Storage signed URL Cloud Function (core security feature)
- 🔨 Build: `viewedBy` append + identity shield in Firestore rules

---

### MODULE 5 — GridEscalate *(SLA & Escalation Rules Engine)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`Prajwalkadam29/incident-management-system`](https://github.com/Prajwalkadam29/incident-management-system) | GitHub Repo | PagerDuty-style escalation pipeline, SLA timer UI |
| `date-fns` | npm | `differenceInMinutes`, `isPast` for SLA deadline checks |
| `firebase/functions` | npm | Scheduled Cloud Function (`*/5 * * * *`) for SLA breach scan |

**What to build vs. reuse:**
- ✅ Reuse: SLA countdown timer component from IMS repo
- 🔨 Build: `onIncidentCreate` writing `slaDeadline` field
- 🔨 Build: Scheduled function + escalation notification write

---

### MODULE 6 — GridTrust *(Reporter Trust & Verification Layer)*

| Resource | Type | What to steal |
|----------|------|---------------|
| No direct repo — build from spec | — | Trust score is 30 lines of logic max |
| `@radix-ui/react-badge` | npm | Trust score badge chip (green/yellow/red) |
| `firebase/functions` | npm | `onFalseReport` Cloud Function trigger |

**What to build vs. reuse:**
- 🔨 Build everything — it's minimal:  
  `trustScore` field on user doc + decrement Cloud Function + badge component

---

### MODULE 7 — GridStatus *(Public Safety Status Widget & API)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`openstatusHQ/openstatus`](https://github.com/openstatusHQ/openstatus) | GitHub Repo | Embeddable status widget pattern, public JSON API design |
| [`cachethq/cachet`](https://github.com/cachethq/cachet) | GitHub Repo | Status page UI (Calm/Elevated/Critical indicator design) |

**What to build vs. reuse:**
- ✅ Reuse: Shield/status indicator visual from Cachet design patterns
- 🔨 Build: Next.js `/api/status` route (reads Firestore aggregates)
- 🔨 Build: `/status?embed=true` stripped view + iframe embed code snippet

---

### MODULE 8 — GridForecast *(Hotspot Intelligence & Predictive Risk)*

| Resource | Type | What to steal |
|----------|------|---------------|
| [`rahulpatel84/incident-io-heatmap-monitoring`](https://github.com/rahulpatel84/incident-io-heatmap-monitoring) | GitHub Repo | Heatmap grid visualization, trend indicators |
| `papaparse` | npm | CSV export (reuse from M3) |
| `recharts` | npm | Trend sparklines per hotspot (reuse from M3) |

**What to build vs. reuse:**
- ✅ Reuse: Heatmap visual from `incident-io-heatmap-monitoring`
- 🔨 Build: 30d vs. 60d comparison logic (10 lines)
- 🔨 Build: CSV export button (1 function call to papaparse)

---

## PART 2 — Complete npm Install Command

Run this once after scaffolding Next.js. This is your entire dependency set:

```bash
npm install \
  firebase \
  react-hook-form \
  zod \
  @hookform/resolvers \
  leaflet \
  react-leaflet \
  @types/leaflet \
  @turf/turf \
  recharts \
  date-fns \
  papaparse \
  @types/papaparse \
  react-dropzone \
  react-hot-toast \
  qrcode.react \
  leaflet-geoman-free \
  crypto-js \
  @types/crypto-js

npm install -D \
  @types/react \
  @types/node \
  typescript
```

---

## PART 3 — Module Trading Strategy (Hackathon Marketplace)

> This is the core hackathon mechanic: **you sell modules you built; you buy modules other teams built to plug into SafeGrid.** Here's how to play it fast and smart.

### Modules You Sell (Your Inventory)

Package each module as a **named export from its `lib/modules/<name>/index.ts` file** so other teams can drop it in immediately.

| Module | Price Ask | Who Would Buy |
|--------|-----------|---------------|
| **GridReport** | High value | Any team with an incident/complaint system |
| **GridVault** | High value | Any team handling sensitive data or anonymous input |
| **GridPulse** | Medium value | Any team with a map or location feature |
| **GridTrust** | Medium value | Any team with crowd-sourced input (reviews, reports) |
| **GridEscalate** | Medium value | Any team with tasks/tickets needing SLA |
| **GridStatus** | Low value (easy to build) | Give away free as demo honey |
| **GridOps** | High value | Any team needing a management dashboard |
| **GridForecast** | Medium value | Any team needing analytics + export |

### Modules You Want to Buy

These are gaps SafeGrid benefits from that other teams may have built:

| Feature Gap | What to Look For in Other Teams' Marketplace |
|-------------|----------------------------------------------|
| **Push Notifications / SMS** | A team building a notification or messaging app may have a real FCM/SMS module |
| **User Onboarding Flow** | A team with a polished auth + profile setup flow |
| **AI Chatbot / Help Bot** | A team building a support or FAQ bot that could be embedded in SafeGrid's reporter view |
| **Payment / Token System** | If marketplace trading requires virtual currency, another team may have built a token wallet |
| **Map Heatmap Layer** | If another team built a density heatmap (not just pins), buy it for GridForecast |

### Trading Protocol (Do This in the First 10 Minutes of Marketplace Time)

1. **Package your modules first.** Before trading opens, ensure each module has:
   - A `README.md` in its folder: name, tagline, input/output types, 3-line install instructions
   - A working demo route in your app
   - The TypeScript interface exported cleanly

2. **Pitch format (30 seconds per team):**  
   *"We have GridVault — anonymous evidence vault with chain-of-custody logging. Drop our `lib/modules/evidence/` folder in, call `requestPhotoAccess()`, it gates Firebase Storage behind a signed URL and logs every access. No backend changes needed on your end."*

3. **Integration of bought modules:** Give yourself a **30-minute integration buffer** in the build plan. Any bought module that doesn't fit in 15 minutes → drop it, don't break your demo.

4. **API contract for trading:**
   - Your module must expose: `types`, `hooks`, and `service functions`
   - Bought modules must match: you call their exported functions, pass your Firestore instance

---

## PART 4 — Full-Stack Architecture

### Frontend (Next.js 14 App Router)

```
safegrid/
├── app/
│   ├── layout.tsx                  ← global nav, auth guard, location update
│   ├── page.tsx                    ← Landing (/), campus status hero
│   ├── login/page.tsx              ← Firebase email/password login
│   ├── report/page.tsx             ← GridReport: incident form
│   ├── map/page.tsx                ← GridPulse: live map
│   ├── dashboard/page.tsx          ← GridOps: responder queue
│   ├── analytics/page.tsx          ← GridOps + GridForecast: admin analytics
│   ├── status/page.tsx             ← GridStatus: public widget
│   ├── marketplace/page.tsx        ← all 8 module pitch cards
│   ├── admin/
│   │   ├── evidence/[id]/page.tsx  ← GridVault: chain-of-custody
│   │   └── escalations/page.tsx    ← GridEscalate: SLA breach panel
│   └── api/
│       └── status/route.ts         ← GridStatus: public JSON API
├── components/
│   ├── IncidentForm.tsx            ← M1 form wizard
│   ├── IncidentMap.tsx             ← M2 Leaflet map
│   ├── IncidentCard.tsx            ← M3 queue card
│   ├── AlertBanner.tsx             ← M2 geofenced alert
│   ├── SLATimer.tsx               ← M5 countdown
│   ├── TrustBadge.tsx              ← M6 score badge
│   ├── StatusShield.tsx            ← M7 shield indicator
│   ├── HotspotTable.tsx            ← M8 ranked table
│   └── ModuleCard.tsx              ← marketplace card
├── lib/
│   ├── firebase.ts                 ← Firebase app init (singleton)
│   ├── auth.ts                     ← useAuth hook
│   ├── geo.ts                      ← Haversine via @turf/turf
│   └── modules/
│       ├── intake/index.ts         ← GridReport API
│       ├── map/index.ts            ← GridPulse API
│       ├── responder/index.ts      ← GridOps API
│       ├── evidence/index.ts       ← GridVault API
│       ├── sla/index.ts            ← GridEscalate API
│       ├── trust/index.ts          ← GridTrust API
│       ├── status/index.ts         ← GridStatus API
│       └── hotspot/index.ts        ← GridForecast API
├── functions/                      ← Firebase Cloud Functions (TypeScript)
│   ├── src/
│   │   ├── onIncidentCreate.ts     ← severity score + SLA deadline + alert trigger
│   │   ├── onCriticalAlert.ts      ← geofenced notification write
│   │   ├── onSLACheck.ts           ← scheduled every 5 min
│   │   └── onFalseReport.ts        ← trust score decrement
│   └── package.json
├── scripts/
│   └── seed.ts                     ← 10 demo incidents seeder
├── public/
│   └── manifest.json               ← PWA manifest
├── firestore.rules
├── storage.rules
└── firebase.json
```

### Backend (Firebase)

| Service | Role |
|---------|------|
| **Firestore** | Primary DB — real-time `onSnapshot` for map, queue, alerts |
| **Firebase Auth** | Email/password, role stored in `users/{uid}.role` |
| **Cloud Storage** | Photo uploads for incidents (private bucket) |
| **Cloud Functions** | 4 functions: severity, broadcast, SLA check (scheduled), trust decrement |
| **Firebase Hosting** | Deploy with `firebase deploy` |

### Data Flow Diagram

```
Reporter submits form
       │
       ▼
  Firestore write (incidents collection)
       │
       ├──► onIncidentCreate (Cloud Fn)
       │         ├── scores severity
       │         ├── writes slaDeadline
       │         └── if critical → writes to alerts collection
       │                  │
       │                  └──► onCriticalAlert (Cloud Fn)
       │                            └── writes notifications to all nearby users
       │
       ├──► GridPulse (client onSnapshot)
       │         └── new pin appears on map in real-time
       │
       ├──► GridOps (client onSnapshot)
       │         └── new card appears in responder queue
       │
       └──► GridStatus (client onSnapshot aggregate)
                 └── shield changes color if critical
```

---

## PART 5 — Hour-by-Hour Build Plan

> Total time: **5 hours**. Every minute is accounted for. No rabbit holes.

### ⏱ H0:00 – H0:20 | SCAFFOLD (20 min)

```bash
# 1. Create Next.js app
npx create-next-app@latest safegrid --typescript --tailwind --app --src-dir=false

# 2. Install shadcn/ui
npx shadcn-ui@latest init

# 3. Install all deps (paste the npm install command from Part 2)

# 4. Create Firebase project in console, enable:
#    Firestore, Auth (email/password), Storage, Functions, Hosting

# 5. Copy firebase config into lib/firebase.ts
```

Deliverable: App boots on `localhost:3000`. Firebase connected.

---

### ⏱ H0:20 – H0:40 | AUTH + ROUTING (20 min)

- `lib/firebase.ts` — Firebase singleton init
- `lib/auth.ts` — `useAuth()` hook (reads `users/{uid}` for role)
- `app/login/page.tsx` — simple email/password form, role redirect on login
- `app/layout.tsx` — `useAuth` guard, navbar (logo + role badge + bell icon)
- `firestore.rules` — paste rules from PRD §12
- Pre-create 3 demo accounts in Firebase Console:
  - `reporter@safegrid.demo`, `responder@safegrid.demo`, `admin@safegrid.demo`

Deliverable: Login works. Role redirect works. Auth guard on protected routes.

---

### ⏱ H0:40 – H1:30 | MODULE 1: GridReport (50 min)

**Priority: This is your demo entry point — make it feel great.**

- `components/IncidentForm.tsx`
  - Step 1: 6 category icon cards (grid layout, tap to select, ring highlight on select)
  - Step 2: Description textarea + live severity badge (keyword scorer running client-side)
  - Step 3: Photo dropzone + anonymous toggle
  - Step 4: Location — call `navigator.geolocation`, show "Locating..." then confirm pin
  - Submit → write to `incidents` collection → show confirmation with incident ID + status tracker
- `lib/modules/intake/index.ts` — `submitIncident()`, `computeSeverityScore()`
- `app/report/page.tsx` — mount form

**Copy from:** Form validation pattern from `react-hook-form` + `zod` docs. Category icon layout from shadcn Card.

Deliverable: Reporter can submit a full incident in < 30 seconds. Confirmation screen shows severity badge.

---

### ⏱ H1:30 – H2:20 | MODULE 2: GridPulse (50 min)

- `components/IncidentMap.tsx`
  - Full-viewport Leaflet map with `react-leaflet`
  - `onSnapshot` on `incidents` → add/update/remove markers
  - Severity-colored DivIcon markers (red pulse CSS for critical)
  - Click pin → popup with details + Claim button
- `components/AlertBanner.tsx`
  - `onSnapshot` on `alerts` → compute Haversine to user's stored location
  - If ≤ 500m → slide banner down from top
- `lib/modules/map/index.ts` — `subscribeToAllIncidents()`, `haversineDistanceMeters()` using `@turf/distance`
- `functions/src/onIncidentCreate.ts` — severity scoring + if critical → write `alerts` doc
- `app/map/page.tsx` — mount map

**Copy from:** Marker pattern from `danishx99/campus-safety-app`. Pulse CSS from CodePen (search "leaflet pulse marker css").

Deliverable: Submit a fire report → pin appears on open map tab in real time, pulsing red. Alert banner fires.

---

### ⏱ H2:20 – H3:20 | MODULE 3: GridOps (60 min)

- `components/IncidentCard.tsx` — severity badge, age, category icon, "Claim" button
- `app/dashboard/page.tsx`
  - Left: sorted queue (critical → high → medium → low, then oldest first)
  - Right: detail panel — description, photo (gated), status dropdown, SLA timer, resolution notes
  - `claimIncident()` — Firestore transaction
  - `updateStatus()` — writes status + statusLog entry
- `functions/src/onIncidentCreate.ts` — add `slaDeadline` write (extend existing function)
- `components/SLATimer.tsx` — live countdown using `date-fns/differenceInSeconds`
- Notification bell: `onSnapshot` on `notifications/{uid}/items` → badge count

**Copy from:** Split-panel layout from `incident-io-heatmap-monitoring`. SLA countdown logic from the same repo.

Deliverable: Responder can claim, dispatch, and resolve an incident end-to-end.

---

### ⏱ H3:20 – H4:00 | ANALYTICS + THIN SLICES (40 min)

**Analytics page (20 min):**
- `app/analytics/page.tsx`
  - 4 stat cards (total active, critical open, avg resolution time, SLA breach rate)
  - Recharts `<BarChart>` — incidents by category
  - Recharts `<LineChart>` — incidents per day, last 7d
  - Hotspot table — top 5, with trend arrows
  - "Export CSV" button — `papaparse.unparse()` → download link

**Thin slices (20 min total — 4 min each):**
- **GridVault (M4):** Add `viewedBy` check to photo render. Show "Access Log" timeline in detail panel.
- **GridEscalate (M5):** SLATimer already built. Add escalation badge count to nav bell. Deploy `onSLACheck` scheduled function.
- **GridTrust (M6):** Add `trustScore` field to user creation. Show colored badge on incident cards.
- **GridStatus (M7):** `app/status/page.tsx` — shield + counts, no auth. `/api/status/route.ts` — JSON.
- **GridForecast (M8):** CSV export already in analytics. Add trend column to hotspot table.

---

### ⏱ H4:00 – H4:40 | DEPLOY + SEED + POLISH (40 min)

**Deploy (15 min):**
```bash
firebase deploy --only firestore:rules,storage:rules,functions,hosting
```

**Seed (10 min):**
```bash
npx ts-node scripts/seed.ts
```
Seeds 10 demo incidents across KIIT campus coordinates (from PRD §13).

**Polish (15 min):**
- `/` landing page — hero with live status shield + 3 CTA buttons
- `/marketplace` — 8 module cards (GridReport through GridForecast), names + taglines
- PWA `manifest.json`
- Test full 3-screen demo flow end-to-end

---

### ⏱ H4:40 – H5:00 | PITCH PREP (20 min)

1. Open 3 browser tabs:
   - Tab 1: `/report` logged in as `reporter@safegrid.demo` (mobile portrait emulation)
   - Tab 2: `/map` logged in as `responder@safegrid.demo`
   - Tab 3: `/analytics` logged in as `admin@safegrid.demo`

2. Practice the demo script from PRD §13 twice. Time it — must be under 3 minutes.

3. Navigate to `/marketplace` — be ready to pitch each module's standalone value in 10 seconds.

4. Have `/api/status` URL ready to paste in browser — show the live JSON.

---

## PART 6 — Module Packaging for Trading

Before marketplace trading begins, ensure each module folder has this structure:

```
lib/modules/gridreport/
├── index.ts          ← all exported functions + types
├── README.md         ← name, tagline, 3-line install, API surface
└── types.ts          ← shared TypeScript interfaces
```

### GridReport README Template (copy for all 8):
```markdown
# GridReport — Incident Intake & Triage Engine
> "Report in seconds, triaged instantly."

## Install
1. Copy this folder into your `lib/modules/`
2. Install: `npm install react-hook-form zod react-dropzone`
3. Import: `import { submitIncident, computeSeverityScore } from './modules/gridreport'`

## API
- `submitIncident(submission: IncidentSubmission): Promise<string>` — returns incidentId
- `computeSeverityScore(category, description): number` — returns 0-100
- `subscribeToIncident(id, callback): Unsubscribe` — real-time status updates

## Requires
- Firebase Firestore `incidents` collection (schema in types.ts)
- Firebase Auth (any authenticated user can submit)
```

---

## PART 7 — Critical Path Risks & Mitigations

| Risk | Probability | Mitigation |
|------|-------------|------------|
| Geolocation denied by browser | High (HTTPS required in prod) | Always show zone picker fallback — never block form submission |
| Cloud Functions cold start delay during demo | Medium | Trigger each function manually 5 min before demo to warm up |
| Leaflet SSR error in Next.js App Router | High | Wrap `<IncidentMap>` in `dynamic(() => import(...), { ssr: false })` |
| Double-claim race condition in demo | Low | Firestore transaction in `claimIncident()` is atomic |
| Bought module doesn't fit your schema | Medium | Spend max 15 min on integration; drop it if it breaks your demo |
| Firebase free tier rate limit | Low | Hackathon traffic is tiny; no risk |

---

## Quick Reference Card (Pin This During Build)

```
H0:00  Scaffold + Firebase setup
H0:20  Auth + routing + demo accounts
H0:40  GridReport (incident form)
H1:30  GridPulse (live map + alerts)
H2:20  GridOps (responder dashboard)
H3:20  Analytics + all thin slices
H4:00  Deploy + seed + landing + marketplace
H4:40  Pitch prep + demo rehearsal
H5:00  DONE
```

**Non-negotiable rule:** If you are behind by 30+ minutes at the H2:20 checkpoint, drop ALL thin slices (M4-M8) and focus on making M1-M3 flawless. A perfect 3-module demo beats a broken 8-module demo every single time.
