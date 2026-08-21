// SafeGrid — Shared TypeScript Interfaces (PRD §6)

export type IncidentCategory =
  | 'medical'
  | 'fire'
  | 'harassment'
  | 'unsafe_area'
  | 'infrastructure'
  | 'other';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentStatus =
  | 'received'
  | 'dispatched'
  | 'resolved'
  | 'false_report';

export type UserRole = 'reporter' | 'responder' | 'admin';

export type CampusZone =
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

export type CampusStatusLevel = 'calm' | 'elevated' | 'critical';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface IncidentSubmission {
  category: IncidentCategory;
  description: string;
  photoUrl?: string | null;
  location?: LatLng | null;
  campusZone?: CampusZone | null;
  isAnonymous: boolean;
  reporterId?: string | null;
}

export interface IncidentRecord {
  id: string;
  category: IncidentCategory;
  description: string;
  photoUrl: string | null;
  location: LatLng | null;
  campusZone: CampusZone | null;
  isAnonymous: boolean;
  reporterId: string | null;
  severity: Severity;
  severityScore: number;
  status: IncidentStatus;
  createdAt: Date;
  resolvedAt: Date | null;
  resolutionNote: string | null;
  assignedResponderId: string | null;
  escalationLevel: number;
  viewedBy: string[];
  slaDeadline: Date | null;
  slaBreached: boolean;
  reporterTrustScoreAtSubmission: number | null;
}

export interface StatusLogEntry {
  status: IncidentStatus;
  changedBy: string;
  changedAt: Date;
  note: string | null;
}

export interface UserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  campusZone: CampusZone | null;
  lastKnownLocation: LatLng | null;
  trustScore: number;
  createdAt: Date;
}

export interface AlertRecord {
  id: string;
  incidentId: string;
  severity: Severity;
  location: LatLng;
  radiusMeters: number;
  sentAt: Date;
  recipientCount: number;
}

export interface NotificationRecord {
  id: string;
  type: 'sla_breach' | 'escalation' | 'new_critical' | 'incident_resolved';
  incidentId: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface HotspotCell {
  id: string; // "lat_lng" rounded to 3 decimals
  lat: number;
  lng: number;
  incidentCount: number;
  dominantCategory: IncidentCategory;
  avgSeverityScore: number;
  lastIncidentDate: Date;
  trendDirection: 'up' | 'down' | 'flat';
}

export interface AnalyticsReport {
  totalActive: number;
  criticalOpen: number;
  avgResolutionTimeMs: number;
  slaBreachRate: number;
  categoryBreakdown: Record<IncidentCategory, number>;
  incidentsPerDay: { date: string; count: number }[];
}

export interface StatusAPIResponse {
  activeCritical: number;
  activeHigh: number;
  activeMedium: number;
  activeLow: number;
  totalActive: number;
  campusStatus: CampusStatusLevel;
  lastUpdated: string;
}

export const CATEGORY_LABELS: Record<IncidentCategory, string> = {
  medical: 'Medical Emergency',
  fire: 'Fire Hazard',
  harassment: 'Harassment',
  unsafe_area: 'Unsafe Area',
  infrastructure: 'Infrastructure Failure',
  other: 'Other',
};

export const CATEGORY_ICONS: Record<IncidentCategory, string> = {
  medical: '🚑',
  fire: '🔥',
  harassment: '⚠️',
  unsafe_area: '🚧',
  infrastructure: '🔧',
  other: '📋',
};

export const ZONE_LABELS: Record<CampusZone, string> = {
  north_hostel: 'North Hostel Block',
  south_hostel: 'South Hostel Block',
  admin_block: 'Admin Building',
  academic_block_a: 'Academic Block A',
  academic_block_b: 'Academic Block B',
  library: 'Central Library',
  sports_complex: 'Sports Complex',
  canteen: 'Main Canteen',
  parking_lot: 'Parking Lot',
  main_gate: 'Main Gate',
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#E63946',
  high: '#F4A261',
  medium: '#FFD166',
  low: '#457B9D',
};

// KIIT University campus center coordinates
export const CAMPUS_CENTER: LatLng = { lat: 20.3547, lng: 85.8174 };
