# ⬡ SafeGrid — Smart Campus Emergency Response Platform
**Team TRUST ME BRO · HA-101-6954 · HACQUIRE 2026**  
*Hackathon Track: PS-01 Smart Campus Emergency Response*  

[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-Spatial-199900?style=for-the-badge&logo=leaflet)](https://leafletjs.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)

> **Tagline:** *"Report. Route. Resolve. In seconds."*  
> **North Star Metric:** Time-to-responder-dispatch (T2D) < 60 seconds from incident report submission.

---

## 🎥 SafeGrid Platform Video Demonstration (Team TrustMeBro)

https://github.com/Codnak/SafeGrid/raw/main/VIDEO/TrustMeBro.mp4

<div align="center">
  <video src="https://github.com/Codnak/SafeGrid/raw/main/VIDEO/TrustMeBro.mp4" controls="controls" width="100%" style="max-height: 540px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);">
    <p>Your browser does not support HTML5 video. <a href="https://github.com/Codnak/SafeGrid/raw/main/VIDEO/TrustMeBro.mp4">Click here to download and view the video</a>.</p>
  </video>
</div>

---

## 🌟 Overview & Architecture
SafeGrid is a real-time smart campus emergency-response platform built as a **marketplace of independently purchasable and tradable safety modules**. Any university, corporate office, or event venue can deploy only the modules they need—from incident intake to predictive hotspot spatial intelligence—via clean, zero-friction APIs.


```
SafeGrid Mesh Architecture
┌───────────────────────────────────────────────────────────┐
│                 SAFEGRID FRONTEND (Next.js PWA)           │
│                                                           │
│  /report      /map       /dashboard    /analytics   /status│
│   (M1)        (M2)          (M3)        (M3+M8)       (M7) │
└───────────────┬───────────────────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────────────────┐
│             TRADABLE STANDALONE MODULES (modules/)        │
│                                                           │
│  M1: GridReport   M2: GridPulse    M3: GridOps            │
│  M4: GridVault    M5: GridEscalate M6: GridTrust          │
│  M7: GridStatus   M8: GridForecast                        │
└───────────────────────────────────────────────────────────┘
```

---

## 🏪 Standalone Tradable Modules (`/modules`)
Each module in the `modules/` folder is packaged as an independent codebase subfolder containing its own `index.ts`, `types.ts`, and `README.md`:

| Module | Subfolder | Standalone Value | API Signature |
|---|---|---|---|
| **M1: GridReport** | [`modules/M1-GridReport`](./modules/M1-GridReport) | Sub-30s triage & GPS-tagged intake | `submitIncident(payload) -> incidentId` |
| **M2: GridPulse** | [`modules/M2-GridPulse`](./modules/M2-GridPulse) | Live map & 500m geofenced alerts | `subscribeToAlerts(coords, radius)` |
| **M3: GridOps** | [`modules/M3-GridOps`](./modules/M3-GridOps) | High-density dispatch queue & atomic claim | `claimIncident(id, responderId)` |
| **M4: GridVault** | [`modules/M4-GridVault`](./modules/M4-GridVault) | Evidence locker & whistleblower shield | `requestPhotoAccess(id, uid)` |
| **M5: GridEscalate**| [`modules/M5-GridEscalate`](./modules/M5-GridEscalate)| SLA breach rules engine & supervisor paging| `checkSLABreach(incident)` |
| **M6: GridTrust** | [`modules/M6-GridTrust`](./modules/M6-GridTrust) | Reporter reputation & spam filtering | `getTrustScore(userId) -> number` |
| **M7: GridStatus** | [`modules/M7-GridStatus`](./modules/M7-GridStatus) | Public safety sentinel & REST widget | `GET /api/status` |
| **M8: GridForecast**| [`modules/M8-GridForecast`](./modules/M8-GridForecast)| 50m spatial hotspot clustering & CSV | `getHotspotReport(topN) -> Hotspots[]` |

---

## 📂 Repository Structure
```
SafeGrid/
├── modules/                                # 📦 TRADABLE STANDALONE MODULES
│   ├── M1-GridReport/                      # Intake & keyword severity scoring
│   ├── M2-GridPulse/                       # Live Leaflet map & geofenced broadcasts
│   ├── M3-GridOps/                         # Responder dispatch queue & collision locks
│   ├── M4-GridVault/                       # Gated photo access & chain of custody
│   ├── M5-GridEscalate/                    # 15m/30m SLA timers & breach escalation
│   ├── M6-GridTrust/                       # Adaptive 0-100 reputation layer
│   ├── M7-GridStatus/                      # Public safety shield & embed widget
│   └── M8-GridForecast/                    # Spatial risk clusters & CSV exporter
│
├── safegrid-app/                           # 🚀 FULL NEXT.JS 16 APPLICATION
│   ├── app/                                # Next.js App Router routes
│   │   ├── page.tsx                        # Home landing page with live sentinel
│   │   ├── report/page.tsx                 # M1 Emergency report wizard
│   │   ├── map/page.tsx                    # M2 Live situational map
│   │   ├── dashboard/page.tsx              # M3 Responder operations console
│   │   ├── analytics/page.tsx              # M3+M8 Executive analytics & hotspots
│   │   ├── status/page.tsx                 # M7 Public safety status dashboard
│   │   ├── marketplace/page.tsx            # B2B Module marketplace
│   │   ├── admin/evidence/[id]/page.tsx    # M4 Evidence vault detail view
│   │   ├── admin/escalations/page.tsx      # M5 SLA escalation manager
│   │   ├── login/page.tsx                  # Role-based authentication console
│   │   └── api/status/route.ts             # Public JSON REST API
│   ├── components/                         # Reusable UI components
│   ├── lib/                                # Core store, Firebase singleton, & types
│   └── public/                             # Brand assets (logo.png, PWA manifest)
│
├── PRD.md                                  # Complete Product Requirements Document
├── implementation_plan.md                  # Hackathon speed-optimized build plan
└── README.md
```

---

## 🚀 Quickstart — Running Locally

### 1. Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+` or `v11+`

### 2. Installation & Start
```bash
# Navigate to the app directory
cd safegrid-app

# Install dependencies (legacy peer deps supported for React 19)
npm install --legacy-peer-deps

# Start development server
npm run dev
```

The application will be live at **`http://localhost:3000`**.

---

## 🗺 Application Routes
- **Landing Page**: [`http://localhost:3000/`](http://localhost:3000/)
- **Emergency Report Form**: [`http://localhost:3000/report`](http://localhost:3000/report)
- **Live Situational Map**: [`http://localhost:3000/map`](http://localhost:3000/map)
- **Responder Operations Console**: [`http://localhost:3000/dashboard`](http://localhost:3000/dashboard)
- **Executive Safety Analytics**: [`http://localhost:3000/analytics`](http://localhost:3000/analytics)
- **Public Safety Status**: [`http://localhost:3000/status`](http://localhost:3000/status)
- **B2B Marketplace**: [`http://localhost:3000/marketplace`](http://localhost:3000/marketplace)
- **SLA Breach Escalation Manager**: [`http://localhost:3000/admin/escalations`](http://localhost:3000/admin/escalations)
- **Public JSON Status API**: [`http://localhost:3000/api/status`](http://localhost:3000/api/status)

---

## 🌐 GitHub Repository
Official repository link: **[https://github.com/Codnak/SafeGrid](https://github.com/Codnak/SafeGrid)**
