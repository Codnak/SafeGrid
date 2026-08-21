export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface SLAIncident {
  id: string;
  severity: Severity;
  status: string;
  slaDeadline: Date | null;
}
