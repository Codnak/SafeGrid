'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCampusStatus } from '../lib/modules/status';
import { StatusAPIResponse } from '../lib/types';

export default function LandingPage() {
  const [status, setStatus] = useState<StatusAPIResponse | null>(null);

  useEffect(() => {
    getCampusStatus().then(setStatus).catch(() => {});
  }, []);

  return (
    <div className="flex-1 flex flex-col justify-between">
      {/* Main Content Canvas */}
      <main className="max-w-[1440px] mx-auto w-full px-4 md:px-8 py-8 md:py-12 flex flex-col gap-12">
        {/* Hero Section */}
        <section className="flex flex-col items-start gap-6 mt-4">
          <div className="flex flex-col gap-3">
            <div className="inline-flex items-center gap-2 bg-[#edf6ea] border border-[#dce5d9] rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2b6485] w-fit">
              <span className="material-symbols-outlined text-[16px]">verified_user</span>
              <span>Autonomous Smart Campus Incident & Response Mesh</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-[#161d16] leading-[1.15]">
              Report. Route. Resolve.<br />
              <span className="text-[#b7102a]">In seconds.</span>
            </h1>
            <p className="text-base md:text-lg text-[#5b403f] max-w-2xl font-normal leading-relaxed">
              The modular campus emergency-response operating system. Built for instant triage, real-time spatial intelligence, and SLA-guaranteed responder dispatch.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row w-full gap-3 mt-2 max-w-2xl">
            <Link
              href="/report"
              className="flex items-center justify-center gap-2.5 w-full bg-[#E63946] hover:bg-[#b7102a] text-white py-4 px-6 rounded-xl font-semibold text-base shadow-sm active:scale-98 transition-all group btn-pulse"
            >
              <span className="material-symbols-outlined group-hover:scale-110 transition-transform">campaign</span>
              <span>Report Incident</span>
            </Link>
            <Link
              href="/map"
              className="flex items-center justify-center gap-2.5 w-full bg-[#2b6485] hover:bg-[#1f4c65] text-white py-4 px-6 rounded-xl font-semibold text-base shadow-sm active:scale-98 transition-all group"
            >
              <span className="material-symbols-outlined group-hover:scale-110 transition-transform">map</span>
              <span>View Live Map</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center justify-center gap-2.5 w-full bg-[#ffffff] border-2 border-[#8f6f6e]/30 hover:border-[#b7102a] text-[#161d16] hover:text-[#b7102a] py-4 px-6 rounded-xl font-semibold text-base active:scale-98 transition-all group"
            >
              <span className="material-symbols-outlined group-hover:scale-110 transition-transform">security</span>
              <span>Responder Portal</span>
            </Link>
          </div>
        </section>

        {/* Feature Modules (Bento Grid Style) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <Link
            href="/report"
            className="bg-[#ffffff] p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#e4bebc]/50 hover:border-[#b7102a]/50 hover:shadow-md transition-all flex flex-col gap-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="bg-[#e2ebdf] p-2.5 rounded-xl text-[#2b6485] group-hover:bg-[#ffdad8] group-hover:text-[#b7102a] transition-colors">
                <span className="material-symbols-outlined">edit_document</span>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#5b403f] bg-[#edf6ea] px-2.5 py-1 rounded-full uppercase tracking-wider">
                M1 · Triage
              </span>
            </div>
            <h3 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider">
              GridReport
            </h3>
            <p className="text-sm text-[#161d16] font-medium leading-normal">
              Sub-30s triage with instant keyword severity scoring &amp; GPS-tagged incident intake.
            </p>
          </Link>

          {/* Card 2 */}
          <Link
            href="/map"
            className="bg-[#ffffff] p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#e4bebc]/50 hover:border-[#2b6485]/50 hover:shadow-md transition-all flex flex-col gap-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="bg-[#e2ebdf] p-2.5 rounded-xl text-[#2b6485] group-hover:bg-[#c7e7ff] transition-colors">
                <span className="material-symbols-outlined">explore</span>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#5b403f] bg-[#edf6ea] px-2.5 py-1 rounded-full uppercase tracking-wider">
                M2 · Spatial
              </span>
            </div>
            <h3 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider">
              GridPulse
            </h3>
            <p className="text-sm text-[#161d16] font-medium leading-normal">
              Real-time situational map, proximity alerts, and 500m geofenced emergency broadcasts.
            </p>
          </Link>

          {/* Card 3 */}
          <Link
            href="/dashboard"
            className="bg-[#ffffff] p-6 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-[#e4bebc]/50 hover:border-[#465d81]/50 hover:shadow-md transition-all flex flex-col gap-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="bg-[#e2ebdf] p-2.5 rounded-xl text-[#2b6485] group-hover:bg-[#d5e3ff] transition-colors">
                <span className="material-symbols-outlined">bolt</span>
              </div>
              <span className="font-mono text-[11px] font-bold text-[#5b403f] bg-[#edf6ea] px-2.5 py-1 rounded-full uppercase tracking-wider">
                M3 · Dispatch
              </span>
            </div>
            <h3 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider">
              GridOps
            </h3>
            <p className="text-sm text-[#161d16] font-medium leading-normal">
              High-priority responder queue, atomic claim transactions, and live SLA countdown enforcement.
            </p>
          </Link>
        </section>

        {/* Live Metrics Row */}
        {status && (
          <section className="bg-[#ffffff] p-6 rounded-2xl border border-[#e2ebdf] shadow-xs">
            <div className="flex items-center justify-between mb-4 border-b border-[#e2ebdf] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#3FB950] rounded-full pulse-dot"></span>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#161d16]">
                  KIIT Campus Telemetry Feed
                </span>
              </div>
              <span className="text-xs font-mono text-[#5b403f]">
                Updated: {status.lastUpdated}
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#edf6ea] p-4 rounded-xl text-center">
                <div className="text-3xl font-black text-[#b7102a]">{status.activeCritical}</div>
                <div className="text-xs font-semibold text-[#5b403f] mt-1 uppercase">Critical Active</div>
              </div>
              <div className="bg-[#edf6ea] p-4 rounded-xl text-center">
                <div className="text-3xl font-black text-[#F59E0B]">{status.activeHigh}</div>
                <div className="text-xs font-semibold text-[#5b403f] mt-1 uppercase">High Priority</div>
              </div>
              <div className="bg-[#edf6ea] p-4 rounded-xl text-center">
                <div className="text-3xl font-black text-[#2b6485]">{status.activeMedium + status.activeLow}</div>
                <div className="text-xs font-semibold text-[#5b403f] mt-1 uppercase">Standard Queue</div>
              </div>
              <div className="bg-[#edf6ea] p-4 rounded-xl text-center">
                <div className="text-3xl font-black text-[#161d16]">{status.totalActive}</div>
                <div className="text-xs font-semibold text-[#5b403f] mt-1 uppercase">Total Active Cases</div>
              </div>
            </div>
          </section>
        )}

        {/* Bottom B2B Banner */}
        <Link
          href="/marketplace"
          className="bg-[#e2ebdf] hover:bg-[#dce5d9] p-6 rounded-2xl border border-[#d4ddd1] flex items-center justify-between group transition-all"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#2b6485] text-2xl">storefront</span>
            <span className="text-sm md:text-base font-semibold text-[#161d16]">
              Looking to deploy or license individual modules? Explore the SafeGrid B2B Marketplace
            </span>
          </div>
          <span className="material-symbols-outlined text-[#2b6485] group-hover:translate-x-1.5 transition-transform">
            arrow_forward
          </span>
        </Link>
      </main>

      {/* Footer */}
      <footer className="bg-[#dce5d9] w-full mt-auto border-t border-[#8f6f6e]/20 py-8 px-4 md:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#5b403f]">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="SafeGrid" className="h-5 w-5 object-contain" />
            <span className="font-bold text-[#161d16]">SafeGrid Emergency Response OS</span>
            <span>· Team TRUST ME BRO (HACQUIRE 2026)</span>
          </div>
          <div className="flex gap-4 font-medium">
            <Link href="/status" className="hover:text-[#b7102a]">Public Status</Link>
            <Link href="/api/status" className="hover:text-[#b7102a]">Status JSON API</Link>
            <Link href="/marketplace" className="hover:text-[#b7102a]">B2B Marketplace</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
