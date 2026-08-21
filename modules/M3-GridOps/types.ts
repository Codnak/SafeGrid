export type IncidentStatus = 'received' | 'dispatched' | 'resolved' | 'false_report';

export interface OpsIncident {
  id: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: IncidentStatus;
  description: string;
  assignedResponderId: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
  resolutionNote: string | null;
  slaDeadline: Date | null;
}
