'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function MarketplacePage() {
  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  const modules = [
    {
      id: 'M1',
      name: 'GridReport',
      icon: 'edit_document',
      tag: 'Incident Intake & Triage Engine',
      pitch: '"Sub-30s triage & GPS-tagged intake."',
      pricing: '$2,000 / yr',
      accent: '#b7102a',
      bg: '#ffdad8',
      features: ['Automated keyword urgency scoring', 'Anonymous reporter identity shield', 'Integrated camera & file uploads', 'Zone picker GPS fallback'],
      api: 'submitIncident(payload) -> incidentId',
    },
    {
      id: 'M2',
      name: 'GridPulse',
      icon: 'explore',
      tag: 'Live Situational Map & Alerts',
      pitch: '"See the campus live, as it happens."',
      pricing: '$1,500 / yr',
      accent: '#2b6485',
      bg: '#c7e7ff',
      features: ['Sub-500ms reactive map rendering', '500m geofenced proximity alerts', 'Pulsing critical emergency pins', 'Multi-layer campus zone overlays'],
      api: 'subscribeToAlerts(coords, radius)',
    },
    {
      id: 'M3',
      name: 'GridOps',
      icon: 'bolt',
      tag: 'Responder Dispatch Console',
      pitch: '"Command the response, end to end."',
      pricing: '$3,000 / yr',
      accent: '#465d81',
      bg: '#d5e3ff',
      features: ['Prioritized high-density triage feed', 'Atomic collision-free claim locks', 'Status transition audit trail', 'Field responder dispatch routing'],
      api: 'claimIncident(incidentId, responderId)',
    },
    {
      id: 'M4',
      name: 'GridVault',
      icon: 'lock',
      tag: 'Evidence Vault & Whistleblower Shield',
      pitch: '"Evidence protected, identity untouched."',
      pricing: '$2,500 / yr',
      accent: '#E67E22',
      bg: '#fdebd0',
      features: ['Signed URL evidence gating', 'Cryptographic access audit logs', 'Full chain-of-custody tracking', 'Whistleblower Title IX compliance'],
      api: 'requestPhotoAccess(id, uid) -> signedUrl',
    },
    {
      id: 'M5',
      name: 'GridEscalate',
      icon: 'timer',
      tag: 'SLA & Escalation Rules Engine',
      pitch: '"Nothing sits unresolved."',
      pricing: '$1,500 / yr',
      accent: '#ba1a1a',
      bg: '#ffdad6',
      features: ['15m/30m/60m countdown timers', 'Automated breach escalation alerts', 'Supervisor emergency paging', 'SLA breach compliance reporting'],
      api: 'checkSLABreach(incident) -> boolean',
    },
    {
      id: 'M6',
      name: 'GridTrust',
      icon: 'verified_user',
      tag: 'Reporter Trust & Verification Layer',
      pitch: '"Signal over noise, without unmasking."',
      pricing: '$1,000 / yr',
      accent: '#3FB950',
      bg: '#dcfce7',
      features: ['Dynamic 0-100 reputation score', 'False report penalty deduction', 'Spam report filter weighting', 'Reputation-aware triage priority'],
      api: 'getTrustScore(userId) -> score',
    },
    {
      id: 'M7',
      name: 'GridStatus',
      icon: 'shield',
      tag: 'Public Safety Sentinel & Widget',
      pitch: '"Campus safety, transparent by default."',
      pricing: '$500 / yr',
      accent: '#2b6485',
      bg: '#e7f0e5',
      features: ['Public-facing safety indicator', '1-line iframe embed widget', 'Zero-auth JSON status REST API', 'Aggregate privacy-safe telemetry'],
      api: 'GET /api/status -> StatusPayload',
    },
    {
      id: 'M8',
      name: 'GridForecast',
      icon: 'monitoring',
      tag: 'Hotspot Spatial Intelligence',
      pitch: '"See the next incident before it happens."',
      pricing: '$2,000 / yr',
      accent: '#b7102a',
      bg: '#ffdad8',
      features: ['50m spatial cluster grouping', 'Predictive trend indicators', 'Historical category dominance', 'One-click CSV compliance export'],
      api: 'getHotspotReport(topN) -> Hotspots[]',
    },
  ];

  const handleLicense = (name: string) => {
    toast.success(`License requested for ${name}! Module exported to lib/modules/`);
  };

  return (
    <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 md:px-8 py-8 md:py-12 space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 bg-[#edf6ea] border border-[#dce5d9] px-3.5 py-1 rounded-full text-xs font-mono font-bold text-[#2b6485]">
          <span className="material-symbols-outlined text-[16px]">storefront</span>
          <span>SafeGrid Enterprise Marketplace</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-[#161d16] tracking-tight">
          Modular Safety Architecture
        </h1>
        <p className="text-sm text-[#5b403f] font-normal leading-relaxed">
          Every capability in SafeGrid is packaged as an independent, plug-and-play TypeScript module. Buy only what your campus or corporate venue requires.
        </p>
      </div>

      {/* 8 Module Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {modules.map((m) => (
          <div
            key={m.id}
            className="bg-[#ffffff] rounded-2xl border border-[#e2ebdf] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
                  style={{ backgroundColor: m.bg, color: m.accent }}
                >
                  <span className="material-symbols-outlined text-[22px]">{m.icon}</span>
                </div>
                <span className="font-mono text-[11px] font-bold text-[#5b403f] bg-[#edf6ea] px-2.5 py-0.5 rounded-full">
                  {m.id}
                </span>
              </div>

              <h3 className="text-base font-bold text-[#161d16] group-hover:text-[#b7102a] transition-colors">
                {m.name}
              </h3>
              <p className="text-xs font-mono text-[#5b403f] mb-2">{m.tag}</p>
              <p className="text-xs italic text-[#161d16] font-medium mb-4">{m.pitch}</p>

              {/* Features List */}
              <div className="space-y-1.5 pt-3 border-t border-[#e2ebdf]">
                {m.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[11px] text-[#5b403f]">
                    <span className="text-[12px]" style={{ color: m.accent }}>▸</span>
                    <span className="truncate">{f}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing & License Footer */}
            <div className="pt-4 mt-4 border-t border-[#e2ebdf]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-[#5b403f]">A-la-carte:</span>
                <span className="font-mono text-xs font-bold text-[#161d16]">{m.pricing}</span>
              </div>

              <div className="bg-[#f3fcf0] p-2 rounded-lg font-mono text-[10px] text-[#2b6485] mb-3 truncate border border-[#dce5d9]">
                <code>{m.api}</code>
              </div>

              <button
                onClick={() => handleLicense(m.name)}
                className="w-full bg-[#edf6ea] hover:bg-[#b7102a] hover:text-white text-[#161d16] font-bold py-2 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 border border-[#d4ddd1] hover:border-[#b7102a]"
              >
                <span className="material-symbols-outlined text-[16px]">file_download</span>
                <span>License {m.name}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
