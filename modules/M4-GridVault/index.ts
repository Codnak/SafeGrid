import { AccessLogEntry } from './types';

export async function requestPhotoAccess(incidentId: string, requesterId: string): Promise<string> {
  console.log(`[GridVault] Access requested for ${incidentId} by ${requesterId}`);
  return `https://storage.safegrid.campus/evidence/${incidentId}.jpg`;
}

export async function getAccessLog(incidentId: string): Promise<AccessLogEntry[]> {
  return [
    { uid: 'Safety Officer', accessedAt: new Date() }
  ];
}
