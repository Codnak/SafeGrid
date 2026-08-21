# Smart Campus Emergency Response — Build Plan
**Team TRUST ME BRO · HA-101-6954 · PS-01 · 5-hour build**

---

## 1. Problem Analysis

**Core problem:** Campus incidents (medical, fire, harassment, unsafe areas, infra failures) go unreported or unresolved because there's no fast, trusted, location-aware reporting channel that routes to the right responder and tracks resolution.

**Users:**
- **Reporters** — students/staff who witness or experience an incident (need speed, anonymity option, low friction)
- **Responders** — security, medical staff, wardens, facilities (need triage, location, context)
- **Admins** — campus safety office (need analytics, accountability, repeat-incident patterns)

**Best solution for a 5-hour build:** A real-time incident pipeline — report → geolocate → auto-prioritize by severity/category → push to the right responder role → live map + status tracking → resolution log feeding analytics. Skip anything requiring heavy infra (no custom ML training, no native mobile app — PWA is enough).

---

## 2. The Mandatory "3 Separable Modules" Rule

Judges will explicitly check this. Build these as **genuinely decoupled** services/packages (own data model, own API surface, could be sold standalone):

| # | Module | What it sells as standalone |
|---|--------|------------------------------|
| 1 | **Incident Intake & Triage Engine** | Report form + auto-severity scoring + category routing. Sellable to any org needing structured incident intake (HR, facilities, retail). |
| 2 | **Live Situational Map & Alert Broadcast** | Real-time map + geofenced push/SMS alerts. Sellable as a standalone campus/event safety broadcast tool. |
| 3 | **Responder Ops Dashboard & Analytics** | Assignment, SLA/status tracking, repeat-incident heatmaps. Sellable as a case-management/analytics SaaS to any response team. |
| 4 | **Anonymous Reporting & Evidence Vault** | Encrypted photo/evidence storage with access-controlled chain-of-custody logging. Sellable standalone to HR compliance, whistleblower hotlines, Title IX offices — anywhere sensitive evidence needs protected handling. |
| 5 | **SLA & Escalation Rules Engine** | Configurable rules ("if unresolved in X min, escalate to Y role") layered on top of the ops dashboard. Sellable as a plug-in to any existing ticketing/helpdesk system (IT support, facilities, customer service). |
| 6 | **Reporter Trust & Verification Layer** | Lightweight reputation scoring to flag likely false/duplicate reports without unmasking anonymous reporters. Sellable as a fraud/spam-prevention add-on to any crowd-reporting platform. |
| 7 | **Public Safety Status Widget/API** | Embeddable read-only widget + API showing live "campus safety status" (active incidents by zone, no sensitive detail). Sellable to universities/corporate campuses wanting a public transparency dashboard, or to insurers for risk scoring. |
| 8 | **Hotspot Intelligence & Predictive Risk Module** | Historical pattern analysis flagging recurring risk zones/times, exportable as a report. Sellable standalone to campus safety consultants, insurers, or facilities planning teams. |

Keep each in its own folder/module with a clean internal API — this is your strongest judging point beyond the demo, so call it out explicitly in your pitch.

**Given the 5-hour budget, don't build all 8 fully.** Ship modules 1–3 end-to-end (working, demoable). For modules 4–8, build a thin functional slice each — enough that it's real, clickable, and independently deployable in concept, even if minimal:
- **Module 4**: just gate the photo field behind a "restricted access" flag + log a `viewedBy` array on access — 10 min of work, but proves the concept.
- **Module 5**: one hardcoded rule ("Critical + unresolved 15 min → auto-escalate to Admin") wired via a Cloud Function — 15 min.
- **Module 6**: a static `trustScore` field on `users`, decremented on flagged/duplicate reports, shown as a badge — 10 min.
- **Module 7**: a single public route (`/status`) reading aggregate counts only, no auth needed — 15 min, and it's a great visual for the pitch.
- **Module 8**: reuse the analytics hotspot list from Module 3, just repackage it as an "exportable report" (CSV download button) — 10 min.

That's roughly one extra hour total to turn 3 modules into 8 credible, separately-pitchable products, which directly maximizes the "separable, sellable" judging criterion without eating into your core build time.

---

## 3. Must-Have vs. Innovative Features

**Must-have (build first, in this order):**
1. Report incident (category, description, photo, auto-location via browser geolocation)
2. Live map with severity-colored pins (Module 1 + 2)
3. Responder dashboard: claim incident → update status (received → dispatched → resolved)
4. Anonymous reporting toggle
5. Basic analytics: incidents by category/location/time, avg. resolution time

**Innovative (only if time remains, in this order):**
6. Auto-severity scoring from description text (simple keyword/LLM classifier — "fire", "unconscious" → Critical)
7. Broadcast alert to users within X meters of a Critical incident (this is your **wow factor**)
8. Repeat-incident hotspot detection (same location, 3+ reports → flagged on dashboard)
9. Evidence protection: photos stored with restricted access, only visible to assigned responder + admin

**Cut without hesitation if time is tight:** user auth beyond simple role login, native app, multi-language, offline mode.

---

## 4. Tech Stack (optimized for speed + Antigravity + low credit burn)

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js (App Router) + Tailwind + shadcn/ui** | Fast to scaffold, judge-friendly polish out of the box |
| Backend/DB | **Firebase (Firestore + Auth + Storage + Cloud Functions)** | Zero server to manage, real-time listeners built in (perfect for live map + status updates), generous free tier, Google Maps integrates cleanly |
| Map | **Google Maps JS API** (or Leaflet + OpenStreetMap if you want zero API key setup) | Leaflet is faster to wire up with no billing setup — use this if you're short on time |
| Auth | Firebase Auth, simple role field (`reporter` / `responder` / `admin`) on user doc | Skip complex RBAC — one boolean/string field is enough for a demo |
| Severity classifier | Simple keyword-weighted scoring function (client or Cloud Function) | An LLM call adds latency + cost for near-zero demo benefit vs. a rules-based scorer; only swap in an LLM if you have 30+ min spare and want the "AI" story |
| Alerts | Firestore `onSnapshot` listener → toast/push notification to in-range users (compute distance client-side with Haversine) | No need for real SMS/push infra — simulate "broadcast" visually in the demo, judges care about the concept working live |
| Hosting | **Firebase Hosting** or Vercel | One-command deploy |

**Why this stack minimizes Antigravity credit burn:** Firestore's real-time listeners mean you don't hand-roll polling/websocket logic (fewer agent iterations), and Firebase's SDK conventions are extremely well-represented in training data, so the agent gets code right on the first pass more often — fewer retry loops.

---

## 5. Architecture

```
┌─────────────────────────┐        ┌──────────────────────────┐
│   Reporter Client (PWA)  │        │   Responder/Admin Client   │
│  - Report form            │        │  - Live map                │
│  - Geolocation capture    │        │  - Incident queue/claim    │
│  - Anonymous toggle       │        │  - Analytics dashboard     │
└───────────┬──────────────┘        └────────────┬──────────────┘
            │  writes                              │ reads/writes
            ▼                                       ▼
     ┌────────────────────────────────────────────────────┐
     │                Firestore (real-time)                │
     │  collections: incidents, users, alerts, responses    │
     └───────────┬───────────────────────┬──────────────────┘
                 │ trigger                │ trigger
                 ▼                        ▼
       ┌──────────────────┐     ┌──────────────────────┐
       │ Cloud Function:    │     │ Cloud Function:        │
       │ severity scoring   │     │ geofenced broadcast    │
       │ on incident create │     │ on Critical incident   │
       └──────────────────┘     └──────────────────────┘
```

**Data model (Firestore, minimal):**
```
incidents/{id}
  category, description, photoUrl, location{lat,lng}, isAnonymous,
  severity (auto), status: received|dispatched|resolved,
  reporterId (null if anonymous), assignedResponderId, createdAt, resolvedAt

users/{id}
  role: reporter|responder|admin, name, campusZone

alerts/{id}
  incidentId, radiusMeters, sentAt, recipientCount
```

---

## 6. User Flow

1. Student sees a fire → opens app → taps "Report" → picks category "Fire", adds photo, location auto-captured → submits (anonymous toggle available)
2. Cloud Function scores severity → "Critical" → writes to `incidents`, triggers broadcast to responders + nearby users
3. Responder dashboard shows new pin pulsing red on live map, incident in top of queue
4. Responder claims it → status → `dispatched` → students within radius see an in-app alert banner
5. Responder marks `resolved` → analytics dashboard updates: resolution time, category trend, hotspot map

---

## 7. File Structure

```
campus-response/
├── app/
│   ├── report/page.tsx          # Module 1: reporter UI
│   ├── map/page.tsx             # Module 2: live map
│   ├── dashboard/page.tsx       # Module 3: responder ops
│   ├── analytics/page.tsx       # Module 3: analytics
│   └── api/                     # route handlers if needed beyond Cloud Functions
├── components/
│   ├── IncidentForm.tsx
│   ├── IncidentMap.tsx
│   ├── IncidentCard.tsx
│   └── AlertBanner.tsx
├── lib/
│   ├── firebase.ts
│   ├── severity.ts              # keyword scoring logic
│   └── geo.ts                   # haversine distance helper
├── functions/                   # Firebase Cloud Functions
│   ├── onIncidentCreate.ts      # scoring + routing
│   └── onCriticalAlert.ts       # broadcast
└── firestore.rules
```

---

## 8. Hour-by-Hour Plan (5 hours)

| Time | Task |
|---|---|
| 0:00–0:20 | Firebase project + Next.js scaffold + Tailwind/shadcn + Firestore schema + auth roles |
| 0:20–1:20 | **Module 1**: report form, geolocation capture, photo upload to Storage, write to Firestore |
| 1:20–2:20 | **Module 2**: live map (Leaflet/Google Maps) with real-time pins, severity color coding, `onIncidentCreate` scoring function |
| 2:20–3:20 | **Module 3**: responder dashboard — queue, claim/status update, `onCriticalAlert` broadcast + client-side alert banner |
| 3:20–4:00 | Analytics page (category counts, avg resolution time, simple hotspot list) + anonymous reporting polish |
| 4:00–4:40 | Deploy, seed 8–10 demo incidents across campus zones for a realistic-looking map, test full flow end-to-end |
| 4:40–5:00 | Pitch prep: 30-second problem framing, live demo script (report → alert → resolve → analytics), explicitly name the 3 sellable modules |

---

## 9. Strongest Demo / Wow Factor

Do this live, in one unbroken flow, on two screens/devices side by side:
1. On phone: submit a "Fire" report near a dorm.
2. On laptop (responder view, already open): watch the pin appear and pulse red **in real time**, severity auto-tagged Critical, and an alert banner appear simultaneously on a third simulated "nearby student" screen.
3. Claim → resolve on the dashboard, then flip to analytics and show the incident already counted.

That live real-time propagation across three screens is your wow factor — it's simple to build with Firestore listeners but reads as "impressive engineering" to judges because it *looks* live and coordinated.

---

## 10. Prompts to Feed Antigravity (to minimize iterations/credit)

Give the agent full context up front rather than piecemeal requests — each of these should be one prompt/task, not five:

1. *"Scaffold a Next.js 14 App Router project with Tailwind and shadcn/ui. Set up Firebase (Firestore, Auth, Storage) with this exact schema: [paste schema from §5]. Create firestore.rules allowing authenticated reads/writes scoped by role."*
2. *"Build the IncidentForm component and /report page: category select, description textarea, photo upload to Firebase Storage, browser geolocation capture, anonymous toggle, writes to `incidents` collection matching the schema."*
3. *"Build IncidentMap component using Leaflet + react-leaflet, subscribed to Firestore `incidents` via onSnapshot, color-coded pins by severity, and a Cloud Function `onIncidentCreate` that scores severity from category+description using this keyword map: [paste keyword weights]."*
4. *"Build the responder dashboard: incident queue sorted by severity then recency, claim button, status dropdown (received/dispatched/resolved), and a Cloud Function `onCriticalAlert` that writes an `alerts` doc when severity=Critical; client listens and shows an AlertBanner to users within 500m using haversine distance."*
5. *"Build a simple analytics page: incident counts by category (bar chart), avg resolution time, and a list of locations with 3+ incidents flagged as hotspots."*

Batching context like this avoids the agent guessing at schema/conventions across separate calls, which is where most wasted iterations (and credit) come from.

---

**Bottom line:** ship the 3 modules end-to-end with real-time propagation working before touching anything on the "innovative" list. A working live demo of a smaller feature set beats a broken demo of a bigger one, every time.
