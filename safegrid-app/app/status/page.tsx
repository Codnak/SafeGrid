'use client';
import { useEffect, useState } from 'react';
import { getCampusStatus } from '../../lib/modules/status';
import { StatusAPIResponse } from '../../lib/types';
import StatusShield from '../../components/StatusShield';
import toast from 'react-hot-toast';

export default function PublicStatusPage() {
  const [status, setStatus] = useState<StatusAPIResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getCampusStatus().then(setStatus).catch(() => {});
    const interval = setInterval(() => {
      getCampusStatus().then(setStatus).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const embedCode = `<iframe src="${typeof window !== 'undefined' ? window.location.origin : 'https://safegrid.campus'}/status?embed=true" width="340" height="240" frameborder="0" style="border:none;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.08);" />`;

  const copyEmbed = () => {
    navigator.clipboard?.writeText(embedCode);
    setCopied(true);
    toast.success('Embed snippet copied to clipboard');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8 md:py-12 space-y-8">
      {/* Hero Status Display */}
      <section className="bg-[#ffffff] rounded-3xl p-8 md:p-12 border border-[#e2ebdf] shadow-sm text-center flex flex-col items-center gap-6">
        <div className="flex items-center gap-2 bg-[#edf6ea] border border-[#dce5d9] px-3 py-1 rounded-full text-xs font-mono font-bold text-[#2b6485]">
          <span className="w-2 h-2 rounded-full bg-[#3FB950] pulse-dot" />
          <span>KIIT University Public Safety Sentinel (GridStatus M7)</span>
        </div>

        <StatusShield status={status?.campusStatus || 'calm'} size="lg" animated />

        <div className="text-xs text-[#5b403f] font-mono">
          Last telemetry sync: <span className="font-bold text-[#161d16]">{status?.lastUpdated || 'Live'}</span>
        </div>
      </section>

      {/* 4 Severity Counts Grid */}
      {status && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#ffdad8] shadow-xs text-center">
            <div className="text-3xl font-black text-[#b7102a]">{status.activeCritical}</div>
            <div className="text-xs font-mono font-bold text-[#5b403f] mt-1 uppercase">Critical</div>
          </div>
          <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#fef3c7] shadow-xs text-center">
            <div className="text-3xl font-black text-[#F59E0B]">{status.activeHigh}</div>
            <div className="text-xs font-mono font-bold text-[#5b403f] mt-1 uppercase">High Urgency</div>
          </div>
          <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#edf6ea] shadow-xs text-center">
            <div className="text-3xl font-black text-[#2b6485]">{status.activeMedium}</div>
            <div className="text-xs font-mono font-bold text-[#5b403f] mt-1 uppercase">Medium Alert</div>
          </div>
          <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#edf6ea] shadow-xs text-center">
            <div className="text-3xl font-black text-[#161d16]">{status.totalActive}</div>
            <div className="text-xs font-mono font-bold text-[#5b403f] mt-1 uppercase">Total Active</div>
          </div>
        </section>
      )}

      {/* Developer Integration Section */}
      <section className="bg-[#ffffff] p-6 rounded-2xl border border-[#e2ebdf] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2b6485] text-[20px]">code</span>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
              Public API &amp; Embeddable Widget (GridStatus M7)
            </h3>
          </div>
          <a
            href="/api/status"
            target="_blank"
            className="text-xs font-mono text-[#b7102a] font-bold hover:underline flex items-center gap-1"
          >
            <span>GET /api/status</span>
            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
          </a>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-mono text-[#5b403f]">iFrame Embed Snippet:</span>
            <button
              onClick={copyEmbed}
              className="text-xs font-bold text-[#2b6485] hover:text-[#1f4c65] flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[14px]">{copied ? 'done' : 'content_copy'}</span>
              <span>{copied ? 'Copied' : 'Copy Snippet'}</span>
            </button>
          </div>
          <div className="bg-[#f3fcf0] p-3 rounded-xl border border-[#dce5d9] font-mono text-xs text-[#161d16] overflow-x-auto">
            <code>{embedCode}</code>
          </div>
        </div>
      </section>
    </div>
  );
}
