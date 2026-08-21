// SafeGrid — GridEscalate SLA Module API
import { Severity, IncidentRecord } from '../../types';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

export function getSLADeadline(severity: Severity): number {
  switch (severity) {
    case 'critical': return 15 * 60 * 1000;
    case 'high': return 30 * 60 * 1000;
    case 'medium': return 60 * 60 * 1000;
    case 'low': return 240 * 60 * 1000;
  }
}

export function checkSLABreach(incident: IncidentRecord): boolean {
  if (!incident.slaDeadline) return false;
  if (incident.status === 'resolved' || incident.status === 'false_report') return false;
  return incident.slaDeadline < new Date();
}

export async function escalateIncident(incidentId: string, level: number): Promise<void> {
  const ref = doc(db, 'incidents', incidentId);
  await updateDoc(ref, { escalationLevel: level, slaBreached: true });
}

export function getSLARemainingMs(incident: IncidentRecord): number {
  if (!incident.slaDeadline) return Infinity;
  return incident.slaDeadline.getTime() - Date.now();
}
