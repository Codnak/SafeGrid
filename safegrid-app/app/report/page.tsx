'use client';
import Link from 'next/link';
import IncidentForm from '../../components/IncidentForm';

export default function ReportPage() {
  return (
    <div className="flex-1 max-w-lg mx-auto w-full px-4 pt-4 md:pt-6">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5b403f] hover:text-[#b7102a] bg-[#e2ebdf] px-3 py-1.5 rounded-full transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back</span>
        </Link>
        <span className="font-mono text-[11px] font-bold text-[#b7102a] uppercase tracking-wider bg-[#ffdad8] px-2.5 py-1 rounded-full">
          GridReport · M1 Active
        </span>
      </div>

      <div className="mb-4">
        <h1 className="text-2xl font-bold text-[#161d16] tracking-tight">
          Submit Emergency Report
        </h1>
        <p className="text-xs text-[#5b403f] mt-0.5 font-normal">
          Campus security and medical teams will be dispatched in &lt;60 seconds.
        </p>
      </div>

      <IncidentForm />
    </div>
  );
}
