export interface LatLng {
  lat: number;
  lng: number;
}

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface AlertRecord {
  id: string;
  incidentId: string;
  severity: Severity;
  location: LatLng;
  radiusMeters: number;
  sentAt: Date;
  recipientCount: number;
}

export interface MapIncidentPin {
  id: string;
  category: string;
  severity: Severity;
  location: LatLng;
  campusZone?: string;
  description: string;
  status: string;
}
