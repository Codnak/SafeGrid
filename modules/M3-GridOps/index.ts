import { IncidentStatus, OpsIncident } from './types';

export async function claimIncident(incidentId: string, responderId: string): Promise<void> {
  console.log(`[GridOps] Incident ${incidentId} claimed by ${responderId}`);
}

export async function updateStatus(
  incidentId: string,
  status: IncidentStatus,
  changedBy: string,
  note?: string
): Promise<void> {
  console.log(`[GridOps] Incident ${incidentId} updated to ${status} by ${changedBy}`);
}

export function subscribeToQueue(callback: (incidents: OpsIncident[]) => void): () => void {
  return () => {};
}
