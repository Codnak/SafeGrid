// SafeGrid — GridPulse Module API (M2)
import {
  collection, onSnapshot, query, orderBy,
  where, Timestamp
} from 'firebase/firestore';
import { db } from '../../firebase';
import { IncidentRecord, AlertRecord, LatLng } from '../../types';
import { firestoreToIncident } from '../intake';
import { safeGridStore } from '../../localStore';

// ─── Real-time Subscriptions ──────────────────────────────────────────────────

export function subscribeToAllIncidents(callback: (incidents: IncidentRecord[]) => void) {
  // Push initial and continuous local store items
  const pushLocal = () => {
    callback(safeGridStore.getAll());
  };
  pushLocal();
  const unsubLocal = safeGridStore.subscribe(pushLocal);

  try {
    const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));
    const unsubFs = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const incidents = snapshot.docs.map(d => firestoreToIncident(d.id, d.data() as Record<string, unknown>));
        callback(incidents);
      }
    }, () => {});
    return () => {
      unsubLocal();
      unsubFs();
    };
  } catch {
    return unsubLocal;
  }
}

export function subscribeToAlerts(callback: (alerts: AlertRecord[]) => void) {
  // Generate alerts from critical active incidents
  const checkAlerts = () => {
    const criticals = safeGridStore.getAll().filter(i => i.severity === 'critical' && i.status !== 'resolved');
    const alerts: AlertRecord[] = criticals.map(c => ({
      id: `alert-${c.id}`,
      incidentId: c.id,
      severity: 'critical',
      location: c.location || { lat: 20.3547, lng: 85.8174 },
      radiusMeters: 500,
      sentAt: c.createdAt,
      recipientCount: 124,
    }));
    callback(alerts);
  };

  checkAlerts();
  return safeGridStore.subscribe(checkAlerts);
}

// ─── Distance Calculation ─────────────────────────────────────────────────────

export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000; // Earth radius in meters
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sin2dLat = Math.sin(dLat / 2) ** 2;
  const sin2dLng = Math.sin(dLng / 2) ** 2;
  const a2 =
    sin2dLat +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    sin2dLng;
  return R * 2 * Math.atan2(Math.sqrt(a2), Math.sqrt(1 - a2));
}
