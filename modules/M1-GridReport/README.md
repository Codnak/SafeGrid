# Module 1: GridReport — Incident Intake & Triage Engine
> *"Report in seconds, triaged instantly."*

## 📦 What is GridReport?
GridReport is a sub-30-second incident intake engine with real-time keyword urgency scoring, camera/photo uploads, anonymous reporter identity shielding, and GPS-tagged location detection with campus zone fallback.

## 🚀 Standalone Value & Use Cases
- HR Whistleblower & harassment reporting systems
- Facilities management & campus maintenance intake
- Hospital & healthcare incident routing
- Municipal 311 / civic issue tracking

## 💻 3-Line Installation
```bash
# 1. Copy the gridreport folder to your project
cp -r modules/gridreport ./lib/modules/gridreport

# 2. Install minimal dependencies
npm install firebase zod react-hook-form @hookform/resolvers
```

## ⚡ API Surface
```typescript
import { submitIncident, computeSeverityScore, subscribeToIncident } from './gridreport';

// 1. Compute urgency score (0-100) from category & keywords
const score = computeSeverityScore('fire', 'Smoke visible in chemistry lab');
// returns: 95 (Critical)

// 2. Submit new incident
const incidentId = await submitIncident({
  category: 'fire',
  description: 'Smoke visible on 3rd floor lab',
  isAnonymous: true,
  location: { lat: 20.3547, lng: 85.8174 },
  campusZone: 'academic_block_a'
});

// 3. Real-time status tracker
const unsubscribe = subscribeToIncident(incidentId, (incident) => {
  console.log('Current status:', incident.status); // 'received' | 'dispatched' | 'resolved'
});
```

## 📋 Data Contract
```typescript
export interface IncidentSubmission {
  category: 'medical' | 'fire' | 'harassment' | 'unsafe_area' | 'infrastructure' | 'other';
  description: string;
  photoUrl?: string | null;
  location?: { lat: number; lng: number } | null;
  campusZone?: string | null;
  isAnonymous: boolean;
  reporterId?: string | null;
}
```
