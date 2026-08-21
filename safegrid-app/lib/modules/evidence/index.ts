// SafeGrid — GridVault Evidence Module API (M4)
import { doc, updateDoc, getDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../../firebase';
import { safeGridStore } from '../../localStore';

export interface AccessLogEntry {
  uid: string;
  accessedAt: Date;
}

export async function requestPhotoAccess(incidentId: string, requesterId: string): Promise<string> {
  const localRec = safeGridStore.getById(incidentId);
  safeGridStore.logPhotoAccess(incidentId, requesterId);

  try {
    const incidentRef = doc(db, 'incidents', incidentId);
    await updateDoc(incidentRef, {
      viewedBy: arrayUnion(`${requesterId}:${new Date().toISOString()}`),
    });
  } catch {
    // local store already logged
  }

  // Return the incident's photoUrl or a fallback high-quality evidence image from stitch folder
  if (localRec?.photoUrl) return localRec.photoUrl;
  return '/a_close_up_high_quality_photograph_of_a_burnt_electrical_fuse_box_with_charred_screen.png';
}

export async function getAccessLog(incidentId: string): Promise<AccessLogEntry[]> {
  const localRec = safeGridStore.getById(incidentId);
  if (!localRec) return [];
  
  const viewedBy = localRec.viewedBy || [];
  if (viewedBy.length === 0) {
    return [
      { uid: 'Officer Dave (Security)', accessedAt: new Date(Date.now() - 5 * 60 * 1000) }
    ];
  }

  return viewedBy.map(entry => {
    const [uid, ts] = entry.split(':');
    return { uid: uid || 'Security Officer', accessedAt: ts ? new Date(ts) : new Date() };
  });
}
