'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { safeGridStore } from '../../../../lib/localStore';
import { IncidentRecord, CATEGORY_LABELS } from '../../../../lib/types';
import { requestPhotoAccess, getAccessLog, AccessLogEntry } from '../../../../lib/modules/evidence';
import toast from 'react-hot-toast';

export default function EvidenceVaultDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params?.id as string) || 'inc-001';
  const [incident, setIncident] = useState<IncidentRecord | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [accessLog, setAccessLog] = useState<AccessLogEntry[]>([]);

  useEffect(() => {
    const item = safeGridStore.getById(id) || safeGridStore.getAll()[0];
    if (item) {
      setIncident(item);
      getAccessLog(item.id).then(setAccessLog);
    }
  }, [id]);

  const handleUnlockEvidence = async () => {
    if (!incident) return;
    try {
      const url = await requestPhotoAccess(incident.id, 'Campus Safety Officer (Admin)');
      setPhotoUrl(url);
      const logs = await getAccessLog(incident.id);
      setAccessLog(logs);
      toast.success('Decrypted and unlocked evidence — access logged in immutable audit trail');
    } catch {
      toast.error('Failed to unlock');
    }
  };

  if (!incident) {
    return <div className="p-8 text-center">Loading evidence record...</div>;
  }

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-[#e2ebdf]">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5b403f] hover:text-[#b7102a] bg-[#edf6ea] px-3 py-1.5 rounded-full"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back to Console</span>
        </Link>
        <span className="font-mono text-xs font-bold text-[#2b6485] bg-[#c7e7ff] px-3 py-1 rounded-full uppercase">
          GridVault · Chain of Custody Protected
        </span>
      </div>

      {/* Main Evidence Card */}
      <div className="bg-[#ffffff] rounded-3xl p-6 md:p-8 border border-[#e2ebdf] shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className="font-mono text-xs font-bold text-[#b7102a] uppercase">Case #{incident.id}</span>
            <h1 className="text-2xl font-bold text-[#161d16] mt-0.5">
              {CATEGORY_LABELS[incident.category]}
            </h1>
            <p className="text-xs text-[#5b403f] mt-1 font-mono">
              Timestamp: {new Date(incident.createdAt).toLocaleString()} · Zone: {incident.campusZone}
            </p>
          </div>

          <div className="bg-[#f3fcf0] p-3 rounded-2xl border border-[#dce5d9] text-right">
            <span className="text-[10px] font-mono font-bold uppercase text-[#5b403f] block">Reporter Shield</span>
            <span className="text-xs font-bold text-[#3FB950] flex items-center gap-1 justify-end">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>{incident.isAnonymous ? 'Anonymous Identity Shield Active' : 'Verified Student ID'}</span>
            </span>
          </div>
        </div>

        {/* Evidence Photo Frame */}
        <div className="bg-[#f3fcf0] rounded-2xl p-4 border border-[#dce5d9] space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#161d16] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#2b6485] text-[18px]">photo_camera</span>
              <span>Visual Evidence Artifact</span>
            </span>
            <span className="text-[11px] font-mono text-[#5b403f]">AES-256 Gated</span>
          </div>

          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Evidence photo"
              className="rounded-xl w-full max-h-96 object-cover border border-[#dce5d9] shadow-xs"
            />
          ) : (
            <div className="p-8 text-center bg-[#ffffff] rounded-xl border border-dashed border-[#8f6f6e]/40 space-y-3">
              <span className="material-symbols-outlined text-4xl text-[#2b6485]">lock</span>
              <p className="text-xs text-[#5b403f] max-w-sm mx-auto">
                Evidence image is encrypted in compliance with Title IX and university privacy policies.
              </p>
              <button
                onClick={handleUnlockEvidence}
                className="bg-[#2b6485] hover:bg-[#1f4c65] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all"
              >
                🔓 Decrypt &amp; Log Access
              </button>
            </div>
          )}
        </div>

        {/* Chain of Custody Timeline */}
        <div className="space-y-3">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#161d16] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#b7102a] text-[18px]">history</span>
            <span>Immutable Chain of Custody Timeline</span>
          </h3>

          <div className="bg-[#edf6ea] rounded-2xl p-4 border border-[#dce5d9] space-y-2">
            {accessLog.map((log, i) => (
              <div key={i} className="flex justify-between items-center text-xs font-mono text-[#161d16] py-1 border-b border-[#dce5d9]/60 last:border-0">
                <span className="font-semibold">🔑 {log.uid}</span>
                <span className="text-[#5b403f]">{new Date(log.accessedAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
