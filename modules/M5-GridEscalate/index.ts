import { Severity, SLAIncident } from './types';

export function getSLADeadline(severity: Severity): number {
  switch (severity) {
    case 'critical': return 15 * 60 * 1000;
    case 'high': return 30 * 60 * 1000;
    case 'medium': return 60 * 60 * 1000;
    case 'low': return 240 * 60 * 1000;
  }
}

export function checkSLABreach(incident: SLAIncident): boolean {
  if (!incident.slaDeadline) return false;
  if (incident.status === 'resolved' || incident.status === 'false_report') return false;
  return incident.slaDeadline < new Date();
}

export async function escalateIncident(incidentId: string, level: number): Promise<void> {
  console.log(`[GridEscalate] Incident ${incidentId} escalated to level ${level}`);
}
