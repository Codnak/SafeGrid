export type IncidentCategory =
  | 'medical'
  | 'fire'
  | 'harassment'
  | 'unsafe_area'
  | 'infrastructure'
  | 'other';

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'received' | 'dispatched' | 'resolved' | 'false_report';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface IncidentSubmission {
  category: IncidentCategory;
  description: string;
  photoUrl?: string | null;
  location?: LatLng | null;
  campusZone?: string | null;
  isAnonymous: boolean;
  reporterId?: string | null;
}

export interface IncidentRecord extends IncidentSubmission {
  id: string;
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
