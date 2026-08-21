'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { safeGridStore } from '../../../lib/localStore';
import { IncidentRecord, CATEGORY_LABELS, ZONE_LABELS } from '../../../lib/types';
import toast from 'react-hot-toast';

export default function SLABreachEscalationPage() {
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);

  useEffect(() => {
    const refresh = () => setIncidents(safeGridStore.getAll());
    refresh();
    return safeGridStore.subscribe(refresh);
  }, []);

  const breachedOrUrgent = incidents.filter(i => i.status !== 'resolved');

  const handlePageUnit = (type: string, id: string) => {
    toast.success(`Emergency alert transmitted to ${type} for case ${id}`);
  };

  return (
    <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 md:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[#e2ebdf]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-[#161d16] tracking-tight">
              SLA Breach &amp; Escalation Manager
            </h1>
            <span className="bg-[#ffdad8] text-[#b7102a] px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase">
              GridEscalate M5
            </span>
          </div>
          <p className="text-xs text-[#5b403f] mt-1 font-normal">
            Automated SLA enforcement, timeout breach detection, and multi-tier supervisor escalation paging.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="bg-[#edf6ea] hover:bg-[#dce5d9] text-[#2b6485] font-bold text-xs px-4 py-2 rounded-xl transition-colors border border-[#d4ddd1] flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]">dashboard</span>
          <span>Operations Console</span>
        </Link>
      </div>

      {/* Rules Configuration Table */}
      <div className="bg-[#ffffff] rounded-2xl border border-[#e2ebdf] p-5 shadow-xs space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16] flex items-center gap-2">
          <span className="material-symbols-outlined text-[#2b6485] text-[18px]">rule</span>
          <span>SLA Rules Configuration Matrix</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { level: 'Critical (90-100)', limit: '15 Minutes', action: 'Direct Page to Campus Police Chief & SMS Beacon', color: '#b7102a' },
            { level: 'High Urgency (65-89)', limit: '30 Minutes', action: 'Auto-Escalate to Sector Patrol Supervisor', color: '#F59E0B' },
            { level: 'Medium Alert (40-64)', limit: '60 Minutes', action: 'Reassign to Standby Security Team', color: '#2b6485' },
            { level: 'Low / Maintenance (<40)', limit: '240 Minutes', action: 'Facilities Queue Re-prioritization', color: '#64748B' },
          ].map((r, i) => (
            <div key={i} className="bg-[#f3fcf0] p-3.5 rounded-xl border border-[#dce5d9] space-y-1">
              <span className="text-xs font-bold" style={{ color: r.color }}>{r.level}</span>
              <div className="font-mono text-base font-black text-[#161d16]">{r.limit}</div>
              <p className="text-[11px] text-[#5b403f] leading-snug">{r.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Escalations Monitor */}
      <div className="bg-[#ffffff] rounded-2xl border border-[#e2ebdf] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#b7102a] text-[18px]">notification_important</span>
            <span>Active Monitored Cases ({breachedOrUrgent.length})</span>
          </h3>
          <span className="text-xs text-[#3FB950] font-mono font-semibold">● 100% Sentinel Uptime</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f3fcf0] border-b border-[#e2ebdf] text-[#5b403f] font-mono font-semibold uppercase">
              <tr>
                <th className="p-3">Case ID</th>
                <th className="p-3">Category</th>
                <th className="p-3">Zone</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Status</th>
                <th className="p-3">SLA Deadline</th>
                <th className="p-3">Emergency Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2ebdf]">
              {breachedOrUrgent.map((incident) => (
                <tr key={incident.id} className="hover:bg-[#f3fcf0]/60">
                  <td className="p-3 font-mono font-bold text-[#2b6485]">#{incident.id}</td>
                  <td className="p-3 font-semibold text-[#161d16]">{CATEGORY_LABELS[incident.category]}</td>
                  <td className="p-3 font-mono text-[#5b403f]">{ZONE_LABELS[incident.campusZone || 'academic_block_a']}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full font-bold uppercase text-[10px] bg-[#ffdad8] text-[#b7102a]">
                      {incident.severity}
                    </span>
                  </td>
                  <td className="p-3 capitalize font-medium">{incident.status}</td>
                  <td className="p-3 font-mono text-[#b7102a] font-bold">
                    {incident.slaDeadline ? new Date(incident.slaDeadline).toLocaleTimeString() : 'Active'}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handlePageUnit('Police Chief', incident.id)}
                        className="bg-[#b7102a] hover:bg-[#db313f] text-white px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs active:scale-95 transition-all"
                      >
                        Page Police
                      </button>
                      <button
                        onClick={() => handlePageUnit('Supervisor', incident.id)}
                        className="bg-[#2b6485] hover:bg-[#1f4c65] text-white px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-xs active:scale-95 transition-all"
                      >
                        Escalate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
