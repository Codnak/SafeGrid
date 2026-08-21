// SafeGrid Seed Script — seeds 10 demo incidents at KIIT University
// Run: npx ts-node scripts/seed.ts
// Requires: NEXT_PUBLIC_FIREBASE_* env vars or hardcoded config below

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp, serverTimestamp } from 'firebase/firestore';

// ⚠️ Paste your Firebase config here, or set env vars
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'YOUR_API_KEY',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:123:web:abc',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const CAMPUS_CENTER = { lat: 20.3547, lng: 85.8174 };
function offset(d: number) { return CAMPUS_CENTER.lat + d * 0.001; }
function offsetLng(d: number) { return CAMPUS_CENTER.lng + d * 0.001; }

const now = Date.now();
const min = (m: number) => new Date(now - m * 60 * 1000);
const hr = (h: number) => new Date(now - h * 60 * 60 * 1000);
const day = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000);

const incidents = [
  {
    category: 'fire', severity: 'critical', status: 'dispatched',
    description: 'Fire spotted in lab on 3rd floor. Smoke visible from corridor. Students evacuating.',
    campusZone: 'academic_block_a', location: { lat: offset(1.2), lng: offsetLng(0.8) },
    createdAt: min(8), severityScore: 95, isAnonymous: false,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 8*60000 + 15*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: 'reporter_demo',
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
  {
    category: 'medical', severity: 'high', status: 'received',
    description: 'Student collapsed near hostel entrance, unresponsive. Need immediate help.',
    campusZone: 'north_hostel', location: { lat: offset(-2.1), lng: offsetLng(1.5) },
    createdAt: min(3), severityScore: 80, isAnonymous: false,
    assignedResponderId: null, escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 3*60000 + 30*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: 'reporter_demo',
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
  {
    category: 'harassment', severity: 'medium', status: 'resolved',
    description: 'Verbal harassment incident near reading section. Harasser has left.',
    campusZone: 'library', location: { lat: offset(0.3), lng: offsetLng(-1.2) },
    createdAt: hr(2), severityScore: 60, isAnonymous: true,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 2*3600000 + 60*60000)),
    resolvedAt: Timestamp.fromDate(hr(1.5)), resolutionNote: 'Situation de-escalated, witnesses interviewed.',
    reporterId: null, viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 85, photoUrl: null,
  },
  {
    category: 'medical', severity: 'critical', status: 'received',
    description: 'Athlete collapsed on field, not breathing. Cardiac arrest suspected.',
    campusZone: 'sports_complex', location: { lat: offset(3.5), lng: offsetLng(2.0) },
    createdAt: min(1), severityScore: 100, isAnonymous: false,
    assignedResponderId: null, escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 60000 + 15*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: 'reporter_demo',
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
  {
    category: 'infrastructure', severity: 'low', status: 'received',
    description: 'Large pothole in parking lot. Car wheel damaged.',
    campusZone: 'parking_lot', location: { lat: offset(-3.0), lng: offsetLng(-2.5) },
    createdAt: min(45), severityScore: 30, isAnonymous: false,
    assignedResponderId: null, escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 45*60000 + 240*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: 'reporter_demo',
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 90, photoUrl: null,
  },
  {
    category: 'fire', severity: 'high', status: 'resolved',
    description: 'Smoke from kitchen, small fire contained. Fire extinguished with available equipment.',
    campusZone: 'canteen', location: { lat: offset(-0.5), lng: offsetLng(3.0) },
    createdAt: day(1), severityScore: 75, isAnonymous: false,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 86400000 + 30*60000)),
    resolvedAt: Timestamp.fromDate(new Date(now - 86400000 + 20*60000)),
    resolutionNote: 'Fire extinguished. Kitchen closed for inspection.',
    reporterId: 'reporter_demo', viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
  {
    category: 'harassment', severity: 'medium', status: 'received',
    description: 'Student reports being followed from hostel to main road. Feels unsafe.',
    campusZone: 'south_hostel', location: { lat: offset(2.0), lng: offsetLng(-0.5) },
    createdAt: min(25), severityScore: 60, isAnonymous: true,
    assignedResponderId: null, escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 25*60000 + 60*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: null,
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: null, photoUrl: null,
  },
  {
    category: 'unsafe_area', severity: 'high', status: 'dispatched',
    description: 'Suspicious person seen at gate, refused to show ID. Creating disturbance.',
    campusZone: 'main_gate', location: { lat: offset(4.0), lng: offsetLng(-1.0) },
    createdAt: min(15), severityScore: 70, isAnonymous: false,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 15*60000 + 30*60000)),
    resolvedAt: null, resolutionNote: null, reporterId: 'reporter_demo',
    viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 75, photoUrl: null,
  },
  {
    category: 'medical', severity: 'critical', status: 'resolved',
    description: 'Faculty member had severe allergic reaction in meeting room. EpiPen administered.',
    campusZone: 'admin_block', location: { lat: offset(-1.0), lng: offsetLng(-0.8) },
    createdAt: hr(3), severityScore: 90, isAnonymous: false,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 3*3600000 + 15*60000)),
    resolvedAt: Timestamp.fromDate(hr(2.7)), resolutionNote: 'Patient stabilized, ambulance called, shifted to hospital.',
    reporterId: 'reporter_demo', viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
  {
    category: 'infrastructure', severity: 'low', status: 'resolved',
    description: 'Electrical panel tripping repeatedly in reference section. Lights flickering.',
    campusZone: 'library', location: { lat: offset(0.5), lng: offsetLng(-1.0) },
    createdAt: hr(5), severityScore: 30, isAnonymous: false,
    assignedResponderId: 'responder_demo', escalationLevel: 0,
    slaDeadline: Timestamp.fromDate(new Date(now - 5*3600000 + 240*60000)),
    resolvedAt: Timestamp.fromDate(hr(4)), resolutionNote: 'Electrician called. Faulty breaker replaced.',
    reporterId: 'reporter_demo', viewedBy: [], slaBreached: false, reporterTrustScoreAtSubmission: 100, photoUrl: null,
  },
];

async function seed() {
  console.log('🌱 Seeding SafeGrid with 10 demo incidents...');
  const incidentsRef = collection(db, 'incidents');

  for (const [i, incident] of incidents.entries()) {
    const docData = {
      ...incident,
      createdAt: Timestamp.fromDate(incident.createdAt),
    };
    const docRef = await addDoc(incidentsRef, docData);
    console.log(`  ✅ ${i + 1}/10 — ${incident.category} (${incident.severity}) — ID: ${docRef.id}`);
  }

  console.log('\n🎉 Seed complete! 10 incidents written to Firestore.');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
