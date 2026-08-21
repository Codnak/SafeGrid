// SafeGrid — GridReport Module API (M1)
import {
  collection, addDoc, serverTimestamp, onSnapshot,
  doc, query, where, orderBy, limit, getDocs, Timestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../firebase';
import {
  IncidentCategory, IncidentSubmission, IncidentRecord,
  Severity, LatLng, CampusZone
} from '../../types';
import { safeGridStore } from '../../localStore';

// ─── Severity Scoring ────────────────────────────────────────────────────────

const CATEGORY_BASE_SCORES: Record<IncidentCategory, number> = {
  medical: 80,
  fire: 90,
  harassment: 60,
  unsafe_area: 40,
  infrastructure: 30,
  other: 20,
};

const KEYWORD_BONUSES: { keywords: string[]; bonus: number }[] = [
  { keywords: ['unconscious', 'not breathing', 'cardiac', 'fainted', 'heart', 'seizure'], bonus: 20 },
  { keywords: ['fire', 'smoke', 'flames', 'burning', 'explosion', 'gas leak'], bonus: 15 },
  { keywords: ['blood', 'injury', 'hurt', 'bleeding', 'fracture', 'stab'], bonus: 10 },
  { keywords: ['attack', 'violence', 'threat', 'weapon', 'gun', 'knife', 'assault'], bonus: 15 },
  { keywords: ['stuck', 'trapped', 'locked', 'elevator', 'collapse'], bonus: 10 },
  { keywords: ['broken', 'leak', 'flood', 'exposed wire', 'spark'], bonus: 5 },
];

export function computeSeverityScore(category: IncidentCategory, description: string): number {
  const base = CATEGORY_BASE_SCORES[category] || 20;
  const lowerDesc = (description || '').toLowerCase();
  let bonus = 0;
  for (const { keywords, bonus: b } of KEYWORD_BONUSES) {
    if (keywords.some(k => lowerDesc.includes(k))) {
      bonus += b;
    }
  }
  return Math.min(100, base + bonus);
}

export function scoreToSeverity(score: number): Severity {
  if (score >= 90) return 'critical';
  if (score >= 65) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

export function getSLAOffsetMs(severity: Severity): number {
  switch (severity) {
    case 'critical': return 15 * 60 * 1000;
    case 'high': return 30 * 60 * 1000;
    case 'medium': return 60 * 60 * 1000;
    case 'low': return 240 * 60 * 1000;
  }
}

// ─── Photo Upload ─────────────────────────────────────────────────────────────

export async function uploadPhoto(file: File, incidentId: string): Promise<string> {
  try {
    const storageRef = ref(storage, `incident-photos/${incidentId}/${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  } catch (err) {
    // Fallback: return data URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  }
}

// ─── Submit Incident ──────────────────────────────────────────────────────────

export async function submitIncident(submission: IncidentSubmission): Promise<string> {
  // Store locally in reactive store
  const localRecord = safeGridStore.add(submission);

  // Sync to Firestore if available
  try {
    const score = computeSeverityScore(submission.category, submission.description);
    const severity = scoreToSeverity(score);
    const now = new Date();
    const slaDeadline = new Date(now.getTime() + getSLAOffsetMs(severity));

    const docData = {
      category: submission.category,
      description: submission.description,
      photoUrl: submission.photoUrl || null,
      location: submission.location || null,
      campusZone: submission.campusZone || null,
      isAnonymous: submission.isAnonymous,
      reporterId: submission.isAnonymous ? null : (submission.reporterId || null),
      severity,
      severityScore: score,
      status: 'received',
      createdAt: serverTimestamp(),
      resolvedAt: null,
      resolutionNote: null,
      assignedResponderId: null,
      escalationLevel: 0,
      viewedBy: [],
      slaDeadline: Timestamp.fromDate(slaDeadline),
      slaBreached: false,
      reporterTrustScoreAtSubmission: null,
    };

    const incidentsRef = collection(db, 'incidents');
    const docRef = await addDoc(incidentsRef, docData);
    return docRef.id;
  } catch {
    // Return local store ID
    return localRecord.id;
  }
}

// ─── Real-time subscription ────────────────────────────────────────────────────

export function subscribeToIncident(id: string, callback: (record: IncidentRecord | null) => void) {
  // Local store listener
  const checkLocal = () => {
    const rec = safeGridStore.getById(id);
    if (rec) callback(rec);
  };
  checkLocal();
  const unsubLocal = safeGridStore.subscribe(checkLocal);

  // Firestore listener
  try {
    const docRef = doc(db, 'incidents', id);
    const unsubFs = onSnapshot(docRef, (snap) => {
      if (snap.exists()) {
        callback(firestoreToIncident(snap.id, snap.data()));
      }
    }, () => {});
    return () => {
      unsubLocal();
      unsubFs();
    };
  } catch {
    return unsubLocal;
  }
}

export function firestoreToIncident(id: string, data: Record<string, unknown>): IncidentRecord {
  return {
    id,
    category: data.category as IncidentCategory,
    description: (data.description as string) || '',
    photoUrl: (data.photoUrl as string) || null,
    location: (data.location as LatLng) || null,
    campusZone: (data.campusZone as CampusZone) || null,
    isAnonymous: Boolean(data.isAnonymous),
    reporterId: (data.reporterId as string) || null,
    severity: (data.severity as Severity) || 'medium',
    severityScore: Number(data.severityScore) || 50,
    status: (data.status as import('../../types').IncidentStatus) || 'received',
    createdAt: (data.createdAt as Timestamp)?.toDate ? (data.createdAt as Timestamp).toDate() : new Date((data.createdAt as string) || Date.now()),
    resolvedAt: (data.resolvedAt as Timestamp)?.toDate ? (data.resolvedAt as Timestamp).toDate() : null,
    resolutionNote: (data.resolutionNote as string) || null,
    assignedResponderId: (data.assignedResponderId as string) || null,
    escalationLevel: Number(data.escalationLevel) || 0,
    viewedBy: (data.viewedBy as string[]) || [],
    slaDeadline: (data.slaDeadline as Timestamp)?.toDate ? (data.slaDeadline as Timestamp).toDate() : null,
    slaBreached: Boolean(data.slaBreached),
    reporterTrustScoreAtSubmission: data.reporterTrustScoreAtSubmission != null ? Number(data.reporterTrustScoreAtSubmission) : null,
  };
}
