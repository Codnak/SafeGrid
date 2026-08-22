# 🗺️ Module 2: GridPulse — Live Situational Map & Geofenced Alert Broadcast

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Module](https://img.shields.io/badge/SafeGrid-Module%202%20(GridPulse)-E63946)](https://github.com/Codnak/SafeGrid)
[![Location](https://img.shields.io/badge/Geo-KIIT%20University%20Bhubaneswar-2b6485)](https://github.com/Codnak/SafeGrid)

> **"A real-time situational mapping engine with animated, severity-coded markers and automated geofenced alert broadcasts."**

Using client- and server-side **Haversine calculations**, GridPulse delivers instant proximity push alerts to anyone within **500 meters** of a critical emergency incident—perfect for event management, campus operations, or venue security platforms.

---

## 📁 Module 2 Folder Contents

```
modules/M2-GridPulse/
├── package.json          # Standalone npm package configuration (@safegrid/gridpulse)
├── index.ts              # Core GIS engine: Haversine distance, Ray-casting PIP, Alert builders
├── types.ts              # TypeScript interfaces (MapIncidentPin, AlertRecord, GeofenceZone)
├── GridPulseMap.tsx      # Standalone React + Leaflet interactive scrollable map component
├── AlertBanner.tsx       # Slide-down proximity alert notification banner
├── example.ts            # Standalone runnable usage example
└── README.md             # This documentation
```

---

## 🚀 Key Features

1. **⚡ Sub-500ms Reactive Spatial Map**:
   - Animated pulse keyframes for critical emergencies (`.marker-pulse-critical`).
   - Category icons for **Medical (🚑)**, **Fire (🔥)**, **Harassment (⚠️)**, **Unsafe Area (🚧)**, and **Infrastructure (🔧)**.
   - Smooth mouse wheel zoom, pinch-to-zoom, and free pan across the KIIT Bhubaneswar region.

2. **📡 500m Automated Geofenced Broadcasts**:
   - Automatically draws a dashed 500m alert perimeter around critical emergencies.
   - Calculates real-time Haversine distance from the user's GPS position to the hazard.
   - Triggers the slide-down `AlertBanner` when within the 500m danger zone.

3. **📐 Campus Zone Overlays**:
   - Pre-configured polygonal zones: **KIIT Campus Core**, **Academic Zone (Block A/B)**, **Hostel Cluster**, **Patia Perimeter**, and **Chandrasekharpur Sector**.
   - Ray-casting point-in-polygon algorithm to identify incident zones automatically.

4. **🛰️ Multi-Basemap Layer Support**:
   - **OpenStreetMap** (Standard street grid)
   - **CARTO Clean / Voyager** (Minimalist UI)
   - **Tactical Dark** (Night operations / SOC mode)
   - **Satellite Imagery** (Esri World Imagery)

---

## 💻 Quick Start & Integration

### 1. Install Dependencies
```bash
npm install leaflet @turf/turf react-hot-toast
# If using TypeScript:
npm install -D @types/leaflet
```

### 2. Basic Usage in TypeScript / Node
```typescript
import {
  haversineDistanceMeters,
  pointInPolygon,
  resolveZone,
  buildAlert,
  shouldReceiveAlert,
  KIIT_CAMPUS_ZONES,
} from './modules/M2-GridPulse';

// 1. Calculate distance between two GPS coordinates (meters)
const userLocation = { lat: 20.3547, lng: 85.8174 };
const fireIncident = { lat: 20.3559, lng: 85.8182 };

const distance = haversineDistanceMeters(userLocation, fireIncident);
console.log(`Incident is ${Math.round(distance)} meters away.`);

// 2. Generate a 500m geofence broadcast alert
const alert = buildAlert('inc-001', fireIncident, 'critical', 500);

// 3. Check if user receives push notification
if (shouldReceiveAlert(userLocation, alert)) {
  console.log('🚨 ALERT: User is within 500m radius of critical incident!');
}
```

### 3. Using the React Map Component
```tsx
import dynamic from 'next/dynamic';
import AlertBanner from './modules/M2-GridPulse/AlertBanner';

const GridPulseMap = dynamic(() => import('./modules/M2-GridPulse/GridPulseMap'), { ssr: false });

export default function MyMapPage() {
  const incidents = [
    {
      id: 'inc-1',
      category: 'fire',
      severity: 'critical',
      location: { lat: 20.3559, lng: 85.8182 },
      description: 'Smoke visible from chemistry lab.',
      status: 'received',
      createdAt: new Date(),
    },
  ];

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <GridPulseMap
        incidents={incidents}
        userLocation={{ lat: 20.3547, lng: 85.8174 }}
        onSelectIncident={(inc) => console.log('Selected:', inc)}
      />
    </div>
  );
}
```

---

## 📐 Haversine Formula Reference

$$\Delta\sigma = 2 \cdot \arctan2\left(\sqrt{a}, \sqrt{1-a}\right)$$
$$a = \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)$$

*Radius of Earth $R = 6,371,000\text{ meters}$.*

---

## 🔗 Repository Links
- **GitHub Repository**: **[https://github.com/Codnak/SafeGrid](https://github.com/Codnak/SafeGrid)**
- **Module 2 Direct Folder**: **[https://github.com/Codnak/SafeGrid/tree/main/modules/M2-GridPulse](https://github.com/Codnak/SafeGrid/tree/main/modules/M2-GridPulse)**
- **Live Local Demo**: **[http://localhost:3000/map](http://localhost:3000/map)**
