// SafeGrid — GridStatus Public Status Module API (M7)
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { StatusAPIResponse } from '../../types';
import { safeGridStore } from '../../localStore';

export async function getCampusStatus(): Promise<StatusAPIResponse> {
  try {
    const snap = await getDocs(
      query(collection(db, 'incidents'), where('status', 'in', ['received', 'dispatched']))
    );
    if (!snap.empty) {
      const active = snap.docs.map(d => d.data());
      const activeCritical = active.filter(i => i.severity === 'critical').length;
      const activeHigh = active.filter(i => i.severity === 'high').length;
      const activeMedium = active.filter(i => i.severity === 'medium').length;
      const activeLow = active.filter(i => i.severity === 'low').length;

      let campusStatus: 'calm' | 'elevated' | 'critical' = 'calm';
      if (activeCritical > 0) campusStatus = 'critical';
      else if (activeHigh >= 2 || activeMedium >= 4) campusStatus = 'elevated';

      return {
        activeCritical,
        activeHigh,
        activeMedium,
        activeLow,
        totalActive: active.length,
        campusStatus,
        lastUpdated: new Date().toLocaleTimeString(),
      };
    }
  } catch {
    // Graceful fallback to local store
  }

  return safeGridStore.getStatusSummary();
}
