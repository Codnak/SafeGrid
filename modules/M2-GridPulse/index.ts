/**
 * MODULE 2 — GridPulse: Live Situational Map & Geofenced Alert Broadcast
 * ============================================================================
 * Real-time situational mapping engine with animated, severity-coded markers
 * and automated geofenced alert broadcasts using Haversine calculations.
 * Delivers instant proximity push alerts to anyone within 500m of a critical
 * incident — perfect for campus, venue, and event management security platforms.
 *
 * Pattern Sources:
 *   - perliedman/leaflet-realtime  → Real-time GeoJSON update pattern
 *   - danishx99/campus-safety-app  → Campus geofencing approach
 *   - open-ews/open-ews            → Emergency broadcast architecture
 *   - @turf/turf                   → Haversine distance / point-in-polygon
 *   - @geoman-io/leaflet-geoman    → Campus zone polygon drawing
 * ============================================================================
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LatLng {
  lat: number;
  lng: number;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'received' | 'dispatched' | 'resolved' | 'false_report';

export interface MapIncidentPin {
  id:          string;
  lat:         number;
  lng:         number;
  severity:    Severity;
  status:      IncidentStatus;
  category:    string;
  description: string;
  createdAt:   Date;
}

export interface AlertRecord {
  id:             string;
  incidentId:     string;
  severity:       Severity;
  location:       LatLng;
  radiusMeters:   number;
  sentAt:         Date;
  recipientCount: number;
  broadcastText?: string;
}

export interface GeofenceZone {
  id:          string;
  name:        string;
  polygon:     LatLng[];           // Closed polygon vertices
  restrictedTo?: string[];         // Role IDs allowed to enter
}

export interface GridPulseSubscription {
  unsubscribe: () => void;
}

// ─── Campus Bounds (KIIT University Bhubaneswar) ──────────────────────────────

export const KIIT_CAMPUS_BOUNDS = {
  southwest: { lat: 20.320, lng: 85.780 },
  northeast: { lat: 20.400, lng: 85.860 },
} as const;

export const KIIT_CAMPUS_ZONES: GeofenceZone[] = [
  {
    id: 'kiit_core',
    name: 'KIIT Campus Core',
    polygon: [
      { lat: 20.3590, lng: 85.8155 },
      { lat: 20.3590, lng: 85.8200 },
      { lat: 20.3510, lng: 85.8200 },
      { lat: 20.3510, lng: 85.8155 },
    ],
  },
  {
    id: 'academic_zone',
    name: 'Academic Zone',
    polygon: [
      { lat: 20.3565, lng: 85.8165 },
      { lat: 20.3565, lng: 85.8195 },
      { lat: 20.3535, lng: 85.8195 },
      { lat: 20.3535, lng: 85.8165 },
    ],
  },
  {
    id: 'hostel_zone',
    name: 'Hostel Cluster',
    polygon: [
      { lat: 20.3540, lng: 85.8175 },
      { lat: 20.3540, lng: 85.8205 },
      { lat: 20.3510, lng: 85.8205 },
      { lat: 20.3510, lng: 85.8175 },
    ],
  },
  {
    id: 'patia',
    name: 'Patia',
    polygon: [
      { lat: 20.3620, lng: 85.8100 },
      { lat: 20.3620, lng: 85.8160 },
      { lat: 20.3570, lng: 85.8160 },
      { lat: 20.3570, lng: 85.8100 },
    ],
  },
  {
    id: 'chandrasekharpur',
    name: 'Chandrasekharpur',
    polygon: [
      { lat: 20.3500, lng: 85.8090 },
      { lat: 20.3500, lng: 85.8155 },
      { lat: 20.3450, lng: 85.8155 },
      { lat: 20.3450, lng: 85.8090 },
    ],
  },
];

// ─── Core: Haversine Distance ─────────────────────────────────────────────────

/**
 * Compute great-circle distance between two GPS points (metres).
 * Same accuracy as @turf/distance at campus scale (<10km).
 *
 * Usage (matches @turf/distance API pattern):
 *   const dist = haversineDistanceMeters(userLoc, incidentLoc);
 */
export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371000; // Earth radius in metres
  const φ1 = (a.lat * Math.PI) / 180;
  const φ2 = (b.lat * Math.PI) / 180;
  const Δφ = ((b.lat - a.lat) * Math.PI) / 180;
  const Δλ = ((b.lng - a.lng) * Math.PI) / 180;

  const sin2φ = Math.sin(Δφ / 2) ** 2;
  const sin2λ = Math.sin(Δλ / 2) ** 2;
  const c = sin2φ + Math.cos(φ1) * Math.cos(φ2) * sin2λ;

  return R * 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

// ─── Core: Point-in-Polygon (Ray Casting) ────────────────────────────────────

/**
 * Determine if a GPS point is inside a polygon zone.
 * Used for campus zone assignment on incident submission.
 */
export function pointInPolygon(point: LatLng, polygon: LatLng[]): boolean {
  const { lat: x, lng: y } = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lat, yi = polygon[i].lng;
    const xj = polygon[j].lat, yj = polygon[j].lng;
    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Find which campus zone a GPS coordinate falls in.
 */
export function resolveZone(point: LatLng, zones: GeofenceZone[] = KIIT_CAMPUS_ZONES): GeofenceZone | null {
  return zones.find(z => pointInPolygon(point, z.polygon)) ?? null;
}

// ─── Core: Geofenced Alert Broadcasting ──────────────────────────────────────

/**
 * Build an AlertRecord for a critical incident.
 * In production: persist to Firestore alerts collection — FCM triggers
 * broadcast to all devices within the radius (via Cloud Function).
 *
 * leaflet-realtime pattern: The frontend subscribes to the alerts collection
 * with onSnapshot and renders proximity warnings via AlertBanner.
 */
export function buildAlert(
  incidentId:     string,
  incidentLoc:    LatLng,
  severity:       Severity,
  radiusMeters:   number = 500,
  recipientCount: number = 0,
): AlertRecord {
  return {
    id:             `alert-${incidentId}-${Date.now()}`,
    incidentId,
    severity,
    location:       incidentLoc,
    radiusMeters,
    sentAt:         new Date(),
    recipientCount,
    broadcastText:  `GRIDPULSE ALERT: Active ${severity} incident ${Math.round(radiusMeters)}m from you. Report #${incidentId}`,
  };
}

/**
 * Check if a user at `userLoc` should receive a given alert.
 * Called server-side (Cloud Function) and client-side (AlertBanner).
 */
export function shouldReceiveAlert(userLoc: LatLng, alert: AlertRecord): boolean {
  const dist = haversineDistanceMeters(userLoc, alert.location);
  return dist <= alert.radiusMeters;
}

/**
 * Filter a list of users down to those within alert radius.
 * Used server-side to determine FCM push notification recipients.
 */
export function getAlertRecipients<T extends { location: LatLng | null }>(
  users:  T[],
  alert:  AlertRecord,
): T[] {
  return users.filter(u => u.location && shouldReceiveAlert(u.location, alert));
}

// ─── Core: Real-time Subscription Pattern (leaflet-realtime) ─────────────────

/**
 * Subscribe to live incident feed.
 *
 * In production (Firestore):
 *   const q = query(collection(db, 'incidents'), orderBy('createdAt', 'desc'));
 *   return onSnapshot(q, snapshot => {
 *     callback(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
 *   });
 *
 * This stub is replaced by the Firestore bridge in lib/modules/map/index.ts.
 */
export function subscribeToIncidents(
  callback: (pins: MapIncidentPin[]) => void,
  store?: { getAll: () => unknown[]; subscribe: (fn: () => void) => () => void },
): GridPulseSubscription {
  if (!store) {
    callback([]);
    return { unsubscribe: () => {} };
  }

  const push = () => {
    const raw = store.getAll() as Array<{
      id: string; location?: LatLng | null;
      severity: Severity; status: IncidentStatus;
      category: string; description: string; createdAt: Date;
    }>;
    callback(
      raw
        .filter(r => r.location)
        .map(r => ({
          id:          r.id,
          lat:         r.location!.lat,
          lng:         r.location!.lng,
          severity:    r.severity,
          status:      r.status,
          category:    r.category,
          description: r.description,
          createdAt:   r.createdAt,
        }))
    );
  };

  push();
  const unsub = store.subscribe(push);
  return { unsubscribe: unsub };
}

/**
 * Subscribe to alert broadcasts.
 * Derives alerts from critical active incidents.
 * In production: Firestore alerts collection onSnapshot.
 */
export function subscribeToAlerts(
  callback: (alerts: AlertRecord[]) => void,
  store?: { getAll: () => unknown[]; subscribe: (fn: () => void) => () => void },
): GridPulseSubscription {
  if (!store) {
    callback([]);
    return { unsubscribe: () => {} };
  }

  const push = () => {
    const raw = store.getAll() as Array<{
      id: string; severity: Severity; status: IncidentStatus;
      location?: LatLng | null; createdAt: Date;
    }>;
    const alerts: AlertRecord[] = raw
      .filter(r => r.severity === 'critical' && r.status !== 'resolved' && r.location)
      .map(r => buildAlert(r.id, r.location!, r.severity, 500, 124));
    callback(alerts);
  };

  push();
  const unsub = store.subscribe(push);
  return { unsubscribe: unsub };
}

// ─── Core: Severity-coded Marker Style ───────────────────────────────────────

export const MARKER_STYLES: Record<Severity, {
  color:      string;
  pulseClass: string;
  radius:     number;
  zIndex:     number;
}> = {
  critical: { color: '#E63946', pulseClass: 'gridpulse-critical-pin', radius: 14, zIndex: 1000 },
  high:     { color: '#F59E0B', pulseClass: 'gridpulse-high-pin',     radius: 11, zIndex: 500 },
  medium:   { color: '#FBBF24', pulseClass: '',                       radius:  9, zIndex: 100 },
  low:      { color: '#64748B', pulseClass: '',                       radius:  7, zIndex:  50 },
};

export const RESOLVED_STYLE = {
  color:      '#3FB950',
  pulseClass: '',
  radius:     9,
  zIndex:     10,
};

// ─── Exports ──────────────────────────────────────────────────────────────────

export default {
  haversineDistanceMeters,
  pointInPolygon,
  resolveZone,
  buildAlert,
  shouldReceiveAlert,
  getAlertRecipients,
  subscribeToIncidents,
  subscribeToAlerts,
  KIIT_CAMPUS_BOUNDS,
  KIIT_CAMPUS_ZONES,
  MARKER_STYLES,
  RESOLVED_STYLE,
};
