// SafeGrid — Module 2 (GridPulse) TypeScript Types

export interface LatLng {
  lat: number;
  lng: number;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentStatus = 'received' | 'dispatched' | 'resolved' | 'false_report';

export type IncidentCategory =
  | 'medical'
  | 'fire'
  | 'harassment'
  | 'unsafe_area'
  | 'infrastructure'
  | 'other';

export interface AlertRecord {
  id: string;
  incidentId: string;
  severity: Severity;
  location: LatLng;
  radiusMeters: number;
  sentAt: Date;
  recipientCount: number;
  broadcastText?: string;
}

export interface MapIncidentPin {
  id: string;
  category: IncidentCategory | string;
  severity: Severity;
  severityScore?: number;
  location: LatLng;
  campusZone?: string | null;
  description: string;
  status: IncidentStatus | string;
  createdAt: Date;
  photoUrl?: string | null;
  assignedResponderId?: string | null;
}

export interface GeofenceZone {
  id: string;
  label: string;
  color: string;
  coords: [number, number][];
  desc?: string;
}

export interface MapConfig {
  center: [number, number];
  zoom: number;
  minZoom?: number;
  maxZoom?: number;
  zones?: GeofenceZone[];
  enableGeofenceRings?: boolean;
}

export type TileLayerId = 'osm' | 'voyager' | 'dark' | 'satellite';
