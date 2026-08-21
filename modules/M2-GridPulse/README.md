# Module 2: GridPulse — Live Situational Map & Geofenced Alerts
> *"See the campus live, as it happens."*

## 📦 What is GridPulse?
GridPulse provides sub-500ms reactive spatial incident mapping, classification markers with pulsing animations for active emergencies, and 500m geofenced proximity alert broadcasts using great-circle Haversine calculations.

## 🚀 Standalone Value & Use Cases
- Large event venue & concert festival safety management
- Corporate business park security operations
- Municipal smart city disaster response

## 💻 3-Line Installation
```bash
cp -r modules/M2-GridPulse ./lib/modules/gridpulse
npm install leaflet @turf/turf
```

## ⚡ API Surface
```typescript
import { subscribeToAllIncidents, subscribeToAlerts, haversineDistanceMeters } from './gridpulse';

// 1. Subscribe to real-time incident pins
const unsub = subscribeToAllIncidents((incidents) => {
  console.log('Active map pins:', incidents.length);
});

// 2. Compute user proximity to hazard
const distance = haversineDistanceMeters(
  { lat: 20.3547, lng: 85.8174 },
  { lat: 20.3559, lng: 85.8182 }
);
console.log(`Hazard is ${Math.round(distance)}m away`);

// 3. Listen to 500m geofenced critical broadcasts
subscribeToAlerts((alerts) => {
  alerts.forEach(alert => displayEmergencyBanner(alert));
});
```
