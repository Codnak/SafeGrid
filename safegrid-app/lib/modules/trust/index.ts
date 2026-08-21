// SafeGrid — GridTrust Reporter Trust Module API
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase';

export async function getTrustScore(userId: string): Promise<number> {
  const snap = await getDoc(doc(db, 'users', userId));
  if (!snap.exists()) return 100;
  return snap.data().trustScore ?? 100;
}

export async function decrementTrustScore(userId: string, amount: number, reason: string): Promise<void> {
  const ref = doc(db, 'users', userId);
  await updateDoc(ref, { trustScore: increment(-amount) });
  console.log(`Trust score decremented for ${userId} by ${amount}: ${reason}`);
}

export function getTrustBadgeColor(score: number): 'green' | 'yellow' | 'red' {
  if (score >= 80) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}
