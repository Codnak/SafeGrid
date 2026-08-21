export async function getTrustScore(userId: string): Promise<number> {
  return 100;
}

export async function decrementTrustScore(userId: string, amount: number, reason: string): Promise<void> {
  console.log(`[GridTrust] Deducted ${amount} from ${userId}: ${reason}`);
}

export function getTrustBadgeColor(score: number): 'green' | 'yellow' | 'red' {
  if (score >= 80) return 'green';
  if (score >= 50) return 'yellow';
  return 'red';
}
