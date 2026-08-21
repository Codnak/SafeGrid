import { IncidentCategory, IncidentSubmission, IncidentRecord, Severity } from './types';

const CATEGORY_BASE_SCORES: Record<IncidentCategory, number> = {
  medical: 80,
  fire: 90,
  harassment: 60,
  unsafe_area: 40,
  infrastructure: 30,
  other: 20,
};

const KEYWORD_BONUSES = [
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

export async function submitIncident(submission: IncidentSubmission, db?: any): Promise<string> {
  const score = computeSeverityScore(submission.category, submission.description);
  const severity = scoreToSeverity(score);
  const incidentId = `inc-${Date.now().toString().slice(-6)}`;
  return incidentId;
}

export function subscribeToIncident(id: string, callback: (record: Partial<IncidentRecord>) => void): () => void {
  // Real-time listener
  return () => {};
}
