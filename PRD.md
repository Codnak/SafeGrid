# SafeGrid — Product Requirements Document (PRD)
**Version:** 1.0 | **Date:** 2026-08-21 | **Team:** TRUST ME BRO · HA-101-6954  
**Hackathon:** HACQUIRE 2026 · PS-01 Smart Campus Emergency Response  
**Status:** APPROVED FOR BUILD — this document is the single source of truth for the AI coding agent

---

## Table of Contents
1. [Product Vision & North Star](#1-product-vision--north-star)
2. [Problem Statement & Market Context](#2-problem-statement--market-context)
3. [User Personas](#3-user-personas)
4. [Product Architecture — The Marketplace Module Model](#4-product-architecture--the-marketplace-module-model)
5. [Module Specifications (All 8)](#5-module-specifications-all-8)
6. [Core Data Model](#6-core-data-model)
7. [Application Routes & Pages](#7-application-routes--pages)
8. [API Contracts & Cloud Functions](#8-api-contracts--cloud-functions)
9. [UX & Design System](#9-ux--design-system)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Authentication & Authorization](#11-authentication--authorization)
12. [Firestore Security Rules](#12-firestore-security-rules)
13. [Demo & Seed Data Strategy](#13-demo--seed-data-strategy)
14. [Build Priority & Scope Gates](#14-build-priority--scope-gates)
15. [Judging Alignment Checklist](#15-judging-alignment-checklist)
16. [Glossary](#16-glossary)

---

## 1. Product Vision & North Star

**SafeGrid** is a real-time campus emergency-response platform built as a **marketplace of independently purchasable safety modules**. Any campus, corporate office, hospital, or event venue can buy only the modules they need — from incident intake to predictive hotspot intelligence — and integrate them into their existing infrastructure via clean APIs.

**North Star Metric:** Time-to-responder-dispatch (T2D) < 60 seconds from incident report submission.

**Tagline:** *"Report. Route. Resolve. In seconds."*

**Strategic Differentiator:** SafeGrid is not just another incident-reporting form. It is a **modular safety operating system** — every feature is an independently deployable, revenue-generating product unit. This is the core pitch to judges and potential customers alike.

---

## 2. Problem Statement & Market Context

### The Problem
Campus incidents — medical emergencies, fire hazards, harassment, unsafe zones, infrastructure failures — routinely go unreported or mis-routed because:
- Existing channels (phone calls, email, paper forms) are too slow and create no audit trail.
- There is no location-aware routing to the correct responder role.
- Reporters fear identity exposure for sensitive incidents (harassment, mental health).
- Admins have no aggregate data to identify recurring danger zones.

### Market Opportunity (pitch-ready numbers)
- 45,000+ colleges globally x avg. campus safety budget of $2M/yr = $90B addressable market.
- SafeGrid's modular model targets 3 buyer archetypes: (a) universities, (b) corporate campuses, (c) large-venue event organizers.
- Comparable SaaS (Rave Mobile Safety, Omnilert) charge $30K-$150K/yr as monoliths. SafeGrid undercuts with a-la-carte modules starting at $2K/module/yr.

### Scope for This Build
This hackathon build demonstrates all 8 modules in a single Next.js application backed by Firebase, running in a browser as a PWA. The three primary modules (M1-M3) are fully functional end-to-end. Modules M4-M8 are real, clickable thin slices that prove independent deployability.

---

## 3. User Personas

### P1 — The Reporter (student / staff)
- **Goal:** Submit an incident in under 30 seconds without fear of retaliation.
- **Context:** On phone, outdoors, stressed, possibly in danger.
- **Needs:** One-tap category selection, auto-location, anonymous toggle, immediate confirmation that someone is responding.
- **Pain Point:** Current system is a phone number buried on a website that no one remembers.

### P2 — The Responder (security guard / warden / medical staff)
- **Goal:** Know exactly what happened, where, and how urgent — within seconds of the report.
- **Context:** Constantly moving across campus, checking a shared tablet or phone.
- **Needs:** Prioritized queue, one-tap claim, status updates, turn-by-turn location link, ability to escalate.
- **Pain Point:** Gets fragmented info via WhatsApp group chats with no accountability or SLA.

### P3 — The Admin (campus safety officer / Dean of Students)
- **Goal:** See the full safety picture, enforce SLAs, identify systemic problems, and generate compliance reports.
- **Context:** Office, desktop browser, reviewing weekly patterns.
- **Needs:** Heatmap of repeat incidents, avg. resolution times, responder performance, exportable reports.
- **Pain Point:** Zero historical data exists; decisions are made on anecdote.

### P4 — The Module Buyer (B2B, marketplace context)
- **Goal:** Purchase one or more SafeGrid modules to integrate into their existing campus/HR/facilities system.
- **Context:** Evaluating during a procurement cycle.
- **Needs:** Clear module description, API docs, pricing, independent deployability proof.
- **This persona informs the pitch and marketplace UI, not the app's core UX.**

---

## 4. Product Architecture — The Marketplace Module Model

### Design Principle
Every module MUST have:
1. **Its own Firestore collection or clearly namespaced sub-collection** (no shared mutable state across modules).
2. **Its own internal API surface** — a TypeScript function/class with a defined interface in `lib/modules/<module-name>/index.ts`.
3. **Its own UI entry point** — at minimum, a dedicated route or modal that can be extracted.
4. **A standalone pitch card** in the marketplace UI describing what it sells as an independent product.

### System Architecture Overview

```
+----------------------------------------------------------------------+
|                        SAFEGRID FRONTEND (Next.js PWA)               |
|                                                                       |
|  /report      /map       /dashboard    /analytics    /marketplace     |
|  (M1)         (M2)       (M3)          (M3+M8)       (all modules)    |
+----------+-------------------------------------------+---------------+
           | writes via Firebase SDK               | reads via onSnapshot
           v                                       v
+----------------------------------------------------------------------+
|                    FIREBASE BACKEND                                   |
|                                                                       |
|  Firestore (real-time DB)   Storage (photos)   Auth (roles)          |
|                                                                       |
|  Cloud Functions:                                                     |
|   onIncidentCreate -> severity scoring (M1)                          |
|   onCriticalIncident -> geofenced broadcast (M2)                     |
|   onStatusChange -> SLA timer + escalation (M5)                      |
+----------------------------------------------------------------------+
```

### Module Dependency Map

```
M1 GridReport ---------> M2 GridPulse
     |                       |
     v                       v
M4 GridVault           M6 GridTrust
     |
     v
M3 GridOps ---------> M5 GridEscalate ----> M8 GridForecast
     |
     v
M7 GridStatus
```

M1 and M3 are the load-bearing modules. All others are optional add-ons.

---

## 5. Module Specifications (All 8)

---

### MODULE 1 — GridReport · *Incident Intake & Triage Engine*
> **"Report in seconds, triaged instantly."**

**Standalone Value:** Any org needing structured incident intake — HR, facilities, retail loss prevention.  
**Build Priority:** P0 (must ship fully functional)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M1-F1 | Category Selection | Single-select from: Medical Emergency, Fire Hazard, Harassment, Unsafe Area, Infrastructure Failure, Other | P0 |
| M1-F2 | Description Input | Free-text textarea, max 500 chars, character counter visible | P0 |
| M1-F3 | Photo Capture/Upload | Camera capture on mobile, file picker fallback. Uploads to Firebase Storage. Returns `photoUrl`. | P0 |
| M1-F4 | Auto-Geolocation | `navigator.geolocation.getCurrentPosition()` called on form load. Shows "Locating..." spinner. If denied, falls back to manual zone picker (dropdown of campus zones). | P0 |
| M1-F5 | Anonymous Toggle | Switch UI. If ON: `reporterId` is stored as `null`; display name never recorded. Reporter still gets a session-local tracking ID for their own status updates. | P0 |
| M1-F6 | Auto-Severity Scoring | Client-side keyword scoring runs immediately on description change. Final score written by `onIncidentCreate` Cloud Function to prevent tampering. Severity: `critical`, `high`, `medium`, `low`. | P0 |
| M1-F7 | Submission Confirmation | After submit: show incident ID, severity badge, "Responders notified" message, real-time status tracker (received -> dispatched -> resolved) for this specific incident. | P0 |
| M1-F8 | Duplicate Detection Hook | Before write: check Firestore for an open incident within 100m and same category in last 10 minutes. If found: show "Similar report exists" warning + option to add corroborating info to existing incident vs. new report. | P1 |

#### Severity Scoring Logic (keyword map — deterministic, no LLM needed)
```
Category base scores:
  Medical Emergency: 80
  Fire Hazard: 90
  Harassment: 60
  Unsafe Area: 40
  Infrastructure Failure: 30
  Other: 20

Keyword multipliers (applied to description, case-insensitive):
  ["unconscious", "not breathing", "cardiac", "fainted"]: +20
  ["fire", "smoke", "flames", "burning"]: +15 (stacks with Fire category)
  ["blood", "injury", "hurt", "bleeding"]: +10
  ["attack", "violence", "threat", "weapon"]: +15
  ["stuck", "trapped", "locked"]: +10
  ["broken", "leak", "flood"]: +5

Final score -> Severity:
  >= 90: critical
  >= 65: high
  >= 40: medium
  < 40: low
```

#### Internal API (`lib/modules/intake/index.ts`)
```typescript
interface IncidentSubmission {
  category: IncidentCategory;
  description: string;
  photoUrl?: string;
  location: { lat: number; lng: number } | { zone: CampusZone };
  isAnonymous: boolean;
  reporterId?: string;
}

interface IncidentRecord extends IncidentSubmission {
  id: string;
  severity: Severity;
  status: IncidentStatus;
  createdAt: Timestamp;
  resolvedAt?: Timestamp;
  assignedResponderId?: string;
  trustScore?: number; // from M6
  viewedBy?: string[]; // from M4 evidence vault
  escalationLevel: number; // from M5
}

function computeSeverityScore(category: IncidentCategory, description: string): number;
function submitIncident(submission: IncidentSubmission): Promise<string>; // returns incident ID
function subscribeToIncident(id: string, callback: (record: IncidentRecord) => void): Unsubscribe;
```

---

### MODULE 2 — GridPulse · *Live Situational Map & Alert Broadcast*
> **"See the campus live, as it happens."**

**Standalone Value:** Campus/event safety broadcast tool. Sellable to event organizers, universities, corporate parks.  
**Build Priority:** P0 (must ship fully functional)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M2-F1 | Real-time Incident Map | Leaflet.js map. `onSnapshot` listener on `incidents` collection. Pins appear/update/disappear in real time without page refresh. | P0 |
| M2-F2 | Severity-Colored Pins | Critical: pulsing red animated marker. High: orange. Medium: yellow. Low: blue-gray. | P0 |
| M2-F3 | Incident Popup | Click pin -> popup shows: category icon, severity badge, description (truncated to 100 chars), time since report, current status, "Claim" button (responders only). | P0 |
| M2-F4 | Geofenced Alert Broadcast | When a `critical` incident is written: Cloud Function writes to `alerts` collection. All connected clients compute Haversine distance between their stored location and incident. If <= 500m: display AlertBanner component. | P0 |
| M2-F5 | AlertBanner Component | Fixed top banner: red background, incident category icon, distance from user ("~120m away"), "View on Map" CTA. Persists until dismissed or incident resolved. | P0 |
| M2-F6 | Map Filter Controls | Filter chips: All / Critical / High / Active Only / By Category. Applies client-side filter to cached snapshot. | P1 |
| M2-F7 | Campus Zone Overlay | Optional GeoJSON overlay showing named campus zones (e.g., "North Hostel Block", "Admin Building"). Click zone -> shows zone incident count. | P1 |

#### Internal API (`lib/modules/map/index.ts`)
```typescript
function subscribeToAllIncidents(callback: (incidents: IncidentRecord[]) => void): Unsubscribe;
function haversineDistanceMeters(a: LatLng, b: LatLng): number;
function broadcastAlert(incidentId: string, radiusMeters: number): Promise<void>;
function subscribeToAlerts(userLocation: LatLng, callback: (alert: AlertRecord) => void): Unsubscribe;
```

---

### MODULE 3 — GridOps · *Responder Ops Dashboard & Analytics*
> **"Command the response, end to end."**

**Standalone Value:** Case-management / analytics SaaS for any response team (IT helpdesk, facilities, HR).  
**Build Priority:** P0 (must ship fully functional)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M3-F1 | Incident Queue | Table/card list sorted by: severity (desc) then `createdAt` (asc). Shows: category icon, severity badge, age, status, assigned responder or "Unassigned". | P0 |
| M3-F2 | Claim Incident | Responder clicks "Claim" -> `assignedResponderId` set to their UID, status -> `dispatched`. Atomic Firestore transaction to prevent double-claim. | P0 |
| M3-F3 | Status Update | Dropdown: `received` -> `dispatched` -> `resolved`. Each change writes a timestamped entry to `incidents/{id}/statusLog` sub-collection. | P0 |
| M3-F4 | Resolution Notes | On status -> `resolved`: required text field "Resolution notes" (min 10 chars). Stored in `incidents/{id}.resolutionNote`. | P0 |
| M3-F5 | Analytics: Category Breakdown | Bar chart (Recharts): X = category, Y = incident count. Filterable by last 7d / 30d / all-time. | P0 |
| M3-F6 | Analytics: Avg Resolution Time | Computed as `(resolvedAt - createdAt)` per incident, averaged by category. Displayed as a stat card grid. | P0 |
| M3-F7 | Analytics: Hotspot List | Incidents grouped by 50m grid cell (round lat/lng to 3 decimal places). Cells with >= 3 incidents in last 30d flagged as "hotspot". Listed as a ranked table + highlighted on map. | P0 |
| M3-F8 | Responder Performance | Table: responder name, incidents claimed, avg time to dispatch, avg time to resolve. Admin-only view. | P1 |

#### Internal API (`lib/modules/responder/index.ts`)
```typescript
function claimIncident(incidentId: string, responderId: string): Promise<void>;
function updateStatus(incidentId: string, status: IncidentStatus, note?: string): Promise<void>;
function subscribeToQueue(callback: (incidents: IncidentRecord[]) => void): Unsubscribe;
function getAnalytics(range: '7d' | '30d' | 'all'): Promise<AnalyticsReport>;
function getHotspots(thresholdCount: number, rangedays: number): Promise<HotspotCell[]>;
```

---

### MODULE 4 — GridVault · *Anonymous Reporting & Evidence Vault*
> **"Evidence protected, identity untouched."**

**Standalone Value:** Whistleblower hotline, Title IX reporting, HR compliance evidence storage.  
**Build Priority:** P1 (thin functional slice)

#### What "Thin Slice" Means Here
This module is real and clickable. It is not a mockup.

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M4-F1 | Restricted Photo Access | `photoUrl` on incident docs is gated. Frontend does NOT render the image unless `auth.uid` is in `incidents/{id}.viewedBy` OR role is `admin`. | P0 |
| M4-F2 | Access Log | Every time a photo is accessed, `auth.uid` + timestamp is appended to `viewedBy` array. Firestore Cloud Function (or client-side guarded write) performs this append. | P0 |
| M4-F3 | Chain-of-Custody Panel | In the incident detail view (admin/responder only): shows a timeline of `viewedBy` entries with names and timestamps. Labeled "Evidence Access Log." | P1 |
| M4-F4 | Reporter Identity Shield | If `isAnonymous: true`, the responder and admin UI NEVER show `reporterId`. The field exists in Firestore but is excluded from all client-side queries via Firestore rules + frontend guard. | P0 |

#### Internal API (`lib/modules/evidence/index.ts`)
```typescript
function requestPhotoAccess(incidentId: string, requesterId: string): Promise<string>; // returns signed URL or throws
function getAccessLog(incidentId: string): Promise<AccessLogEntry[]>;
```

---

### MODULE 5 — GridEscalate · *SLA & Escalation Rules Engine*
> **"Nothing sits unresolved."**

**Standalone Value:** Plug-in to any ticketing system (IT support, facilities, customer service SaaS).  
**Build Priority:** P1 (thin functional slice — one hardcoded rule wired end-to-end)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M5-F1 | SLA Timer | On incident create: Cloud Function `onIncidentCreate` writes `slaDeadline = createdAt + 15 minutes` for `critical`, `+ 30 minutes` for `high`, `+ 60 minutes` for others. | P0 |
| M5-F2 | SLA Breach Detection | Scheduled Cloud Function runs every 5 minutes. Queries for incidents where `status != resolved` AND `slaDeadline < now()`. Writes `escalationLevel: 1` to incident doc. | P0 |
| M5-F3 | Escalation Notification | On `escalationLevel` write: all `admin`-role users receive an in-app notification (writes to `notifications/{adminId}` collection). Admin dashboard shows a badge count. | P0 |
| M5-F4 | Rules Config Panel | Admin-only panel showing the SLA rules table (category -> time limit). For this build: display-only (values are hardcoded in Cloud Function). Labeled "Rules Configuration — Pro Feature" to set commercial expectation. | P1 |

#### SLA Rules (Hardcoded for Build)
```
critical: 15 minutes -> escalate to admin
high: 30 minutes -> escalate to admin
medium: 60 minutes -> notify responder supervisor
low: 240 minutes -> flag in analytics only
```

#### Internal API (`lib/modules/sla/index.ts`)
```typescript
function getSLADeadline(severity: Severity): number; // returns ms offset
function checkSLABreach(incident: IncidentRecord): boolean;
function escalateIncident(incidentId: string, level: number): Promise<void>;
```

---

### MODULE 6 — GridTrust · *Reporter Trust & Verification Layer*
> **"Signal over noise, without unmasking anyone."**

**Standalone Value:** Fraud/spam prevention add-on for any crowd-reporting platform (civic reporting, review platforms).  
**Build Priority:** P1 (thin functional slice — trust score field visible in UI)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M6-F1 | Trust Score Field | `users/{id}.trustScore` initialized to `100` on user creation. | P0 |
| M6-F2 | Score Decrement | When an incident submitted by a reporter is marked `false_report` by admin (new status value): Cloud Function decrements reporter's `trustScore` by 20. | P0 |
| M6-F3 | Trust Badge in UI | Reporter's trust score displayed as a small badge on incident cards (admin/responder view only). Color: green (>=80), yellow (50-79), red (<50). | P0 |
| M6-F4 | Low-Trust Warning | If submitting reporter has `trustScore < 50`: incident auto-assigned severity one step lower than computed (e.g., critical -> high). Shown to admin with "Low reporter trust — severity downgraded" note. | P1 |
| M6-F5 | Duplicate Penalty | If reporter submits a report that is flagged as a duplicate of an existing open incident: `trustScore` decremented by 5. | P1 |

#### Internal API (`lib/modules/trust/index.ts`)
```typescript
function getTrustScore(userId: string): Promise<number>;
function decrementTrustScore(userId: string, amount: number, reason: string): Promise<void>;
function getTrustBadgeColor(score: number): 'green' | 'yellow' | 'red';
```

---

### MODULE 7 — GridStatus · *Public Safety Status Widget & API*
> **"Campus safety, transparent by default."**

**Standalone Value:** University transparency dashboard, insurer risk scoring API, embeddable safety widget for campus apps.  
**Build Priority:** P1 (thin functional slice — one public route, no auth required)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M7-F1 | Public `/status` Route | Next.js page, no authentication required. Displays: active incident count by category (no descriptions), overall campus safety status (Calm / Elevated / Critical based on open critical count). | P0 |
| M7-F2 | Status Indicator | Large visual: green shield ("Campus is Safe"), yellow shield ("Elevated Activity"), red shield ("Active Emergency"). Updated in real time via Firestore snapshot on aggregate counts. | P0 |
| M7-F3 | Embeddable Widget | `<iframe>` embed code shown in a "For Developers" panel on the `/status` page. Points to `/status?embed=true` which renders a minimal widget-only view without navigation. | P1 |
| M7-F4 | Public JSON API | `/api/status` route returns: `{ activeCritical: number, activeHigh: number, activeMedium: number, activeLow: number, totalActive: number, campusStatus: 'calm'|'elevated'|'critical', lastUpdated: ISO8601 }`. No API key required. | P1 |

#### Status Calculation Logic
```
activeCritical > 0 -> campusStatus = 'critical'
activeHigh >= 3 -> campusStatus = 'elevated'
activeMedium >= 5 -> campusStatus = 'elevated'
else -> campusStatus = 'calm'
```

---

### MODULE 8 — GridForecast · *Hotspot Intelligence & Predictive Risk*
> **"See the next incident before it happens."**

**Standalone Value:** Campus safety consultants, facilities planning, insurance risk scoring.  
**Build Priority:** P1 (thin functional slice — reuses M3 hotspot data + CSV export)

#### Features
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| M8-F1 | Hotspot Risk Report | Page or modal (admin-only) that displays the top 5 recurring incident locations with: location name/coords, incident count, most common category, trend (up/down vs. previous period). | P0 |
| M8-F2 | CSV Export | "Export Report" button downloads `hotspot-report-YYYY-MM-DD.csv` with columns: zone, lat, lng, incidentCount, dominantCategory, avgSeverity, lastIncidentDate. | P0 |
| M8-F3 | Trend Indicator | Compare incident count for each hotspot in last 30d vs. prior 30d. Show up (red), down (green), flat (gray). | P1 |

#### Internal API (`lib/modules/hotspot/index.ts`)
```typescript
function getHotspotReport(topN: number): Promise<HotspotReport[]>;
function exportHotspotsAsCSV(hotspots: HotspotReport[]): string; // returns CSV string
```

---

## 6. Core Data Model

### Firestore Collections

#### `incidents/{incidentId}`
```typescript
{
  // Core fields (M1)
  id: string;                          // auto-generated Firestore doc ID
  category: 'medical' | 'fire' | 'harassment' | 'unsafe_area' | 'infrastructure' | 'other';
  description: string;                 // max 500 chars
  photoUrl: string | null;             // Firebase Storage URL
  location: { lat: number; lng: number } | null;
  campusZone: string | null;           // fallback if geolocation denied
  isAnonymous: boolean;
  reporterId: string | null;           // null if anonymous
  severity: 'critical' | 'high' | 'medium' | 'low';
  severityScore: number;               // 0-100 raw score
  status: 'received' | 'dispatched' | 'resolved' | 'false_report';
  createdAt: Timestamp;
  resolvedAt: Timestamp | null;
  resolutionNote: string | null;

  // M3 GridOps — Responder Ops
  assignedResponderId: string | null;
  escalationLevel: number;             // 0 = none, 1 = admin alerted, 2 = emergency escalation

  // M4 GridVault — Evidence Vault
  viewedBy: string[];                  // array of UIDs who accessed photoUrl

  // M5 GridEscalate — SLA Engine
  slaDeadline: Timestamp;
  slaBreached: boolean;

  // M6 GridTrust — Trust Layer
  reporterTrustScoreAtSubmission: number | null;  // snapshot of score at time of report
}
```

#### `incidents/{incidentId}/statusLog/{logId}` (sub-collection)
```typescript
{
  status: IncidentStatus;
  changedBy: string;      // UID
  changedAt: Timestamp;
  note: string | null;
}
```

#### `users/{userId}`
```typescript
{
  uid: string;
  email: string;
  displayName: string;
  role: 'reporter' | 'responder' | 'admin';
  campusZone: string | null;           // user's primary zone for alert proximity
  lastKnownLocation: { lat: number; lng: number } | null;  // updated when user loads the app
  trustScore: number;                  // M6: starts at 100
  createdAt: Timestamp;
}
```

#### `alerts/{alertId}`
```typescript
{
  incidentId: string;
  severity: Severity;
  location: { lat: number; lng: number };
  radiusMeters: number;    // default 500
  sentAt: Timestamp;
  recipientCount: number;  // updated by Cloud Function
}
```

#### `notifications/{userId}/items/{notifId}`
```typescript
{
  type: 'sla_breach' | 'escalation' | 'new_critical' | 'incident_resolved';
  incidentId: string;
  message: string;
  isRead: boolean;
  createdAt: Timestamp;
}
```

### Campus Zones (Enum — hardcode for demo)
```typescript
type CampusZone =
  | 'north_hostel'
  | 'south_hostel'
  | 'admin_block'
  | 'academic_block_a'
  | 'academic_block_b'
  | 'library'
  | 'sports_complex'
  | 'canteen'
  | 'parking_lot'
  | 'main_gate';
```

---

## 7. Application Routes & Pages

### Route Map
| Route | Page | Auth Required | Role Access | Primary Module |
|-------|------|---------------|-------------|----------------|
| `/` | Landing / Role Select | No | Public | — |
| `/login` | Firebase Auth login | No | Public | — |
| `/report` | Incident Submission Form | Yes | reporter, responder, admin | M1 |
| `/map` | Live Situational Map | Yes | all roles | M2 |
| `/dashboard` | Responder Ops Queue | Yes | responder, admin | M3 |
| `/analytics` | Analytics & Hotspot Dashboard | Yes | admin | M3, M8 |
| `/status` | Public Safety Status | No | Public | M7 |
| `/marketplace` | Module Marketplace | No | Public | — |
| `/admin/evidence/:id` | Evidence Chain-of-Custody View | Yes | admin | M4 |
| `/admin/escalations` | SLA Breach & Escalation Panel | Yes | admin | M5 |

### Page Specifications

#### `/` — Landing Page
- Hero: SafeGrid logo + tagline + animated campus status indicator (pulls from M7)
- Three CTA buttons: "Report Incident" -> `/report`, "Responder Login" -> `/login?role=responder`, "View Live Map" -> `/map`
- Below fold: 3 module spotlight cards (M1, M2, M3) with icons, description, "Learn More" link to `/marketplace`
- Campus status badge in top-right of hero: live color (green/yellow/red) + "Campus is Safe / Elevated Activity / Active Emergency"

#### `/report` — Incident Form
- Full-width mobile-first layout
- Step 1: Category grid (6 icon cards, tap to select)
- Step 2: Description textarea + live severity preview badge (updates as user types)
- Step 3: Photo section (camera icon -> capture, or upload) + anonymous toggle
- Step 4: Location confirm (shows map pin at detected location, or zone dropdown if denied)
- Submit button with loading state -> success screen with incident tracker

#### `/map` — Live Situational Map
- Full-viewport Leaflet map (no sidebar cluttering the map)
- Floating filter bar at top
- Incident sidebar slides in from right when pin clicked (incident details + claim/status actions)
- AlertBanner appears at top when user is within 500m of critical incident
- Floating "Report Incident" button bottom-right

#### `/dashboard` — Responder Queue
- Split layout: left = incident queue (cards, sorted by severity+time), right = selected incident detail
- Incident card: severity badge, category icon, age, distance from responder, status chip, "Claim" button
- Detail panel: full description, photo (gated by M4), status updater, resolution notes, SLA countdown timer
- Top bar: notification bell with badge count (M5 escalation alerts)

#### `/analytics` — Admin Analytics
- 4 stat cards: Total Active, Critical Open, Avg Resolution Time (24h), SLA Breach Rate
- Bar chart: incidents by category (Recharts)
- Line chart: incidents over time (last 7 days, per day)
- Hotspot table: ranked list with trend indicators
- "Export Hotspot Report (CSV)" button -> M8

#### `/status` — Public Widget
- Minimal, clean page
- Giant shield icon (color = campus status)
- Status text: "Campus is Safe / Elevated Safety Activity / Active Emergency in Progress"
- Incident counts by category (no descriptions, no locations)
- Last updated timestamp
- "For Developers" section: iframe embed code + link to `/api/status`

#### `/marketplace` — Module Marketplace
- Grid of 8 module cards
- Each card: module icon, name, 1-line pitch, "Standalone Use Cases" bullets, price placeholder ("From $X/mo"), "Learn More" button -> expands to full description + API surface preview
- Header: "SafeGrid Module Marketplace — Buy only what you need"
- This page is the B2B sales pitch made tangible in the product itself

---

## 8. API Contracts & Cloud Functions

### Cloud Function 1: `onIncidentCreate`
**Trigger:** Firestore `onCreate` on `incidents/{incidentId}`  
**Actions:**
1. Read `category` and `description` from new document.
2. Compute severity score using keyword map (see M1 scoring logic).
3. Apply trust score penalty if `reporterTrustScoreAtSubmission < 50` (downgrade severity one step).
4. Write `severity`, `severityScore`, and `slaDeadline` back to the same document.
5. If `severity === 'critical'`: write a new `alerts` doc and trigger M2 broadcast.

### Cloud Function 2: `onCriticalAlert`
**Trigger:** Firestore `onCreate` on `alerts/{alertId}`  
**Actions:**
1. Read `incidentId` and `location` from alert doc.
2. Fetch all users where `lastKnownLocation` is set.
3. Compute Haversine distance for each user to incident location.
4. For users within `radiusMeters`: write to `notifications/{userId}/items/{notifId}` with `type: 'new_critical'`.
5. Update `alerts/{alertId}.recipientCount`.

> **Note for AI agent:** Client-side geofenced alerting via `onSnapshot` is the PRIMARY mechanism. This Cloud Function is the SECONDARY mechanism for push-style notification delivery. Both should be implemented. Client-side is simpler and handles the live demo; Cloud Function handles users whose client was not open.

### Cloud Function 3: `onSLACheck` (Scheduled)
**Trigger:** Firebase Scheduled Function — every 5 minutes (`*/5 * * * *`)  
**Actions:**
1. Query `incidents` where `status != 'resolved'` AND `slaDeadline <= now()` AND `slaBreached == false`.
2. For each: set `slaBreached: true`, increment `escalationLevel` by 1.
3. Write notification to all `admin`-role users.

### Next.js API Route: `GET /api/status`
**Auth:** None  
**Response:** JSON (see M7-F4 spec above)  
**Implementation:** Query Firestore `incidents` where `status != 'resolved'`. Aggregate counts. Return JSON.

---

## 9. UX & Design System

### Visual Identity
- **Product Name:** SafeGrid
- **Primary Color:** `#E63946` (emergency red — use for critical severity, CTAs)
- **Secondary Color:** `#457B9D` (trust blue — use for info states, responder UI)
- **Accent Color:** `#F4A261` (alert amber — use for high severity)
- **Background:** `#0D1117` (near-black — dark mode primary)
- **Surface:** `#161B22` (dark card background)
- **Surface-2:** `#21262D` (elevated surface, modals)
- **Text Primary:** `#F0F6FC`
- **Text Secondary:** `#8B949E`
- **Success Green:** `#3FB950`
- **Font:** `Inter` (Google Fonts) — weights 400, 500, 600, 700

### Severity Color Tokens
| Severity | Color | Hex | Usage |
|----------|-------|-----|-------|
| Critical | Red (pulsing) | `#E63946` | Pin, badge, alert banner |
| High | Orange | `#F4A261` | Pin, badge |
| Medium | Yellow | `#FFD166` | Pin, badge |
| Low | Blue-gray | `#457B9D` | Pin, badge |

### Component Library
Use `shadcn/ui` as the base component library. Override with the design system tokens above via CSS custom properties. Do NOT use default shadcn/ui styling directly — apply the dark theme.

### Animations
- Map pin pulse (critical): CSS keyframe animation — `scale(1) -> scale(1.3) -> scale(1)`, infinite, 1.5s
- Alert banner: slide down from top, `transition: transform 300ms ease-out`
- Status cards: fade-in on load, `opacity 0->1, translateY(8px->0), 200ms`
- Severity badge: always visible, no animation unless upgrading (then flash once)
- Page transitions: Next.js route transitions with `opacity` fade (100ms)

### Mobile-First Breakpoints
- Mobile: 0-767px (primary target for reporter flow `/report` and `/map`)
- Tablet: 768-1023px
- Desktop: 1024px+ (primary target for `/dashboard` and `/analytics`)

### PWA Requirements
- `manifest.json`: name = "SafeGrid", short_name = "SafeGrid", theme_color = `#E63946`, background_color = `#0D1117`, display = "standalone"
- Icons: 192x192 and 512x512 (generate programmatically or use a simple grid/shield SVG)
- Service worker: cache app shell only (no offline incident submission — mark as "coming soon")

---

## 10. Non-Functional Requirements

### Performance
- `/report` page: interactive in < 2 seconds on a 4G connection.
- Map pins: render within 500ms of Firestore snapshot update.
- Form submission to confirmation: < 3 seconds (including Cloud Function write-back).
- Analytics page: initial load < 3 seconds for up to 500 incidents.

### Reliability
- Real-time map must gracefully degrade: if Firestore snapshot fails, show a toast "Connection lost — retrying" and retry with exponential backoff (max 5 attempts).
- Form submission: show optimistic UI (disable submit button, show spinner). On failure: show error toast with retry option, do NOT clear form data.

### Security
- No PII is exposed through the public `/status` route or `/api/status` endpoint.
- Anonymous reporter's identity cannot be reverse-engineered from any client-accessible data.
- Photo URLs from Firebase Storage must NOT be public — use Firebase Security Rules to restrict access (see Section 12).
- All admin routes must verify `role === 'admin'` both client-side (redirect) and server-side (Firestore rules).

### Accessibility
- WCAG 2.1 AA compliance for color contrast (critical red on dark background must pass).
- All form inputs have associated `<label>` elements.
- Map pins have `aria-label` with incident category and severity.
- Alert banner has `role="alert"` for screen reader announcement.

---

## 11. Authentication & Authorization

### Auth Provider
Firebase Authentication with Email/Password only (no OAuth for this build — simpler demo flow).

### Role Assignment
- Roles are stored in `users/{uid}.role` in Firestore.
- Role is set during user creation (admin seeds responder/admin accounts manually, or via a `/admin/setup` route during demo setup).
- For the demo: pre-create 3 accounts:
  - `reporter@safegrid.demo` / `password123` -> role: `reporter`
  - `responder@safegrid.demo` / `password123` -> role: `responder`
  - `admin@safegrid.demo` / `password123` -> role: `admin`

### Client-Side Route Guard
- `useAuth()` hook: reads Firebase Auth state and fetches user doc from Firestore.
- Any protected route that renders before auth is resolved shows a loading spinner.
- Role mismatch -> redirect to `/` with a toast "Access Denied."

### Role Permissions Matrix
| Action | Reporter | Responder | Admin |
|--------|----------|-----------|-------|
| Submit incident | Yes | Yes | Yes |
| View live map | Yes | Yes | Yes |
| View incident descriptions | Own only | All | All |
| View photos | No | Assigned | All (logged) |
| Claim incident | No | Yes | Yes |
| Update status | No | Assigned | All |
| View analytics | No | No | Yes |
| View trust scores | No | No | Yes |
| Mark false report | No | No | Yes |
| Export CSV | No | No | Yes |
| View `/status` | Yes (public) | Yes | Yes |

---

## 12. Firestore Security Rules

```javascript
// firestore.rules — complete rules for the build

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    function getRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    function isAdmin() {
      return isAuthenticated() && getRole() == 'admin';
    }
    function isResponder() {
      return isAuthenticated() && (getRole() == 'responder' || getRole() == 'admin');
    }

    match /incidents/{incidentId} {
      // Anyone authenticated can create an incident
      allow create: if isAuthenticated();

      // Anyone authenticated can read (but frontend guards specific fields client-side)
      allow read: if isAuthenticated();

      // Only responders (assigned) and admins can update
      allow update: if isResponder() &&
        (resource.data.assignedResponderId == request.auth.uid || isAdmin());

      match /statusLog/{logId} {
        allow read: if isAuthenticated();
        allow create: if isResponder();
      }
    }

    match /users/{userId} {
      // Users can read their own doc; admins can read all
      allow read: if isAuthenticated() &&
        (request.auth.uid == userId || isAdmin());
      // Users can only write their own doc (except role field — Cloud Function only)
      allow create: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && request.auth.uid == userId &&
        !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'trustScore']);
    }

    match /alerts/{alertId} {
      allow read: if isAuthenticated();
      allow create: if false; // Cloud Function only
    }

    match /notifications/{userId}/items/{notifId} {
      allow read: if isAuthenticated() && request.auth.uid == userId;
      allow update: if isAuthenticated() && request.auth.uid == userId &&
        request.resource.data.keys().hasOnly(['isRead']); // can only mark as read
      allow create: if false; // Cloud Function only
    }
  }
}
```

### Firebase Storage Rules
```javascript
// storage.rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /incident-photos/{incidentId}/{photo} {
      // Only authenticated users can upload
      allow write: if request.auth != null;
      // Block all direct client reads; always serve via signed URL from Cloud Function
      allow read: if false;
    }
  }
}
```

---

## 13. Demo & Seed Data Strategy

### Pre-seeded Incidents (run seed script before demo)
The AI agent should generate a `scripts/seed.ts` file that writes the following to Firestore:

| # | Category | Severity | Status | Zone | Age |
|---|----------|----------|--------|------|-----|
| 1 | Fire | Critical | dispatched | academic_block_a | 8 min ago |
| 2 | Medical | High | received | north_hostel | 3 min ago |
| 3 | Harassment | Medium | resolved | library | 2 hours ago |
| 4 | Medical | Critical | received | sports_complex | 1 min ago |
| 5 | Infrastructure | Low | received | parking_lot | 45 min ago |
| 6 | Fire | High | resolved | canteen | 1 day ago |
| 7 | Harassment | Medium | received | south_hostel | 25 min ago |
| 8 | Unsafe Area | High | dispatched | main_gate | 15 min ago |
| 9 | Medical | Critical | resolved | admin_block | 3 hours ago |
| 10 | Infrastructure | Low | resolved | library | 5 hours ago |

All incidents should have realistic `lat`/`lng` coordinates within KIIT University campus (approximate center: `20.3547, 85.8174`). Spread within +/- 0.005 degrees.

### Live Demo Script (for pitch)
1. Open 3 browser windows: reporter (mobile portrait), responder dashboard, admin analytics.
2. Reporter window: submit a new "Fire" incident near Academic Block. Watch severity auto-score to Critical.
3. Responder window: pin appears pulsing red on map LIVE. AlertBanner fires. Claim the incident.
4. Reporter window: status tracker shows "Dispatched — Responder en route."
5. Admin window: analytics updates in real time. Show hotspot map. Click "Export CSV."
6. Navigate to `/status` — show the public green to red status change.
7. Navigate to `/marketplace` — pitch the 8 modules. Close with: "Every feature you just saw is an independently deployable product."

---

## 14. Build Priority & Scope Gates

### Gate 1 — Core Demo (MUST ship, 0-3 hours)
- [ ] Firebase project setup + auth + Firestore schema
- [ ] M1: Incident form — category, description, photo, location, anonymous toggle, submit
- [ ] `onIncidentCreate` Cloud Function — severity scoring + SLA deadline
- [ ] M2: Live map — Leaflet, real-time pins, severity colors, alert banner
- [ ] M3: Responder queue — claim, status update, resolution notes

### Gate 2 — Full Feature Demo (MUST ship, 3-4.5 hours)
- [ ] M3: Analytics page — category chart, resolution time stats, hotspot list
- [ ] M4: Photo access gating + access log display
- [ ] M5: SLA badge on incident cards + escalation notification badge
- [ ] M6: Trust score badge on incident cards (admin view)
- [ ] M7: `/status` public route + JSON API
- [ ] M8: CSV export from analytics page

### Gate 3 — Polish (ship if time permits, 4.5-5 hours)
- [ ] `/marketplace` page with all 8 module cards
- [ ] Landing page with live campus status
- [ ] PWA manifest
- [ ] Filter chips on map
- [ ] Responder performance table
- [ ] SLA rules config panel (display-only)

### HARD CUTS (do NOT build)
- Native mobile app (PWA is sufficient)
- SMS/email notifications (in-app only)
- LLM-based severity scoring (keyword scoring is faster and more reliable for demo)
- Multi-language support
- Offline mode / service worker caching for incidents
- Custom RBAC beyond the 3-role model
- Real payment processing on marketplace (pricing is display-only)

---

## 15. Judging Alignment Checklist

Judges at HACQUIRE 2026 will evaluate on these axes. Every bullet must be demonstrable:

### Problem-Solution Fit
- Clear campus safety problem -> demonstrated in 30-second live incident flow.
- Real user pain (reporters fear non-anonymity) -> anonymous toggle with identity shield.

### Innovation
- Real-time multi-screen propagation (report -> map -> alert -> analytics in one flow).
- Trust score system (not standard in campus safety tools).
- Modular marketplace model (no competitor does this).

### Technical Depth
- Firestore real-time listeners (not polling).
- Cloud Functions for serverless severity scoring + SLA enforcement.
- Haversine geofencing for proximity alerts.
- Firebase Storage security rules + signed URL access control.

### Business Viability
- 8 independently sellable modules with clear B2B buyer personas.
- `/marketplace` page makes revenue model tangible.
- M7 API makes integration story concrete for buyers.

### UX Quality
- Sub-30-second report flow.
- Mobile-first design.
- Real-time updates with no refresh required.
- Role-appropriate views (reporter sees minimal UI, admin sees everything).

### Mandatory Rule Compliance
- 3 or more separable modules: YES (8 modules, each with own data model + API + UI entry point)
- Modules can be sold independently: YES (documented on `/marketplace` page)

---

## 16. Glossary

| Term | Definition |
|------|-----------|
| Incident | A reported campus safety event |
| Severity | Auto-computed urgency: critical / high / medium / low |
| Triage | The process of scoring and routing an incident to the right responder |
| SLA | Service Level Agreement — maximum time to dispatch/resolve before escalation |
| Escalation | Automatic promotion of an unresolved incident to admin attention |
| Hotspot | A location with 3 or more incidents in a rolling 30-day window |
| Chain of Custody | Audit log of who accessed sensitive evidence (photos) and when |
| Trust Score | A per-reporter integer (0-100) tracking report accuracy history |
| Module | A standalone, independently deployable SafeGrid product unit |
| PWA | Progressive Web App — web app installable on mobile without an app store |
| AlertBanner | In-app notification shown to users within 500m of a critical incident |
| Haversine | Formula for computing great-circle distance between two lat/lng coordinates |

---

*End of PRD — version 1.0*  
*This document is the single source of truth. All implementation decisions not explicitly specified here should default to the simplest option that satisfies the acceptance criteria.*
