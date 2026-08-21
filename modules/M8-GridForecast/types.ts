export interface HotspotCell {
  id: string;
  lat: number;
  lng: number;
  incidentCount: number;
  dominantCategory: string;
  avgSeverityScore: number;
  lastIncidentDate: Date;
  trendDirection: 'up' | 'down' | 'flat';
}
