'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/auth';
import {
  IncidentRecord, IncidentStatus, CATEGORY_ICONS,
  CATEGORY_LABELS, ZONE_LABELS, Severity
} from '../../lib/types';
import { subscribeToQueue, claimIncident, updateStatus } from '../../lib/modules/responder';
import { requestPhotoAccess, getAccessLog, AccessLogEntry } from '../../lib/modules/evidence';
import IncidentCard from '../../components/IncidentCard';
import SLATimer from '../../components/SLATimer';
import toast from 'react-hot-toast';

export default function ResponderDashboardPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [selected, setSelected] = useState<IncidentRecord | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'unassigned'>('all');
  const [resolutionNote, setResolutionNote] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [accessLog, setAccessLog] = useState<AccessLogEntry[]>([]);
  const [updating, setUpdating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const unsub = subscribeToQueue((list) => {
      setIncidents(list);
      if (!selected && list.length > 0) {
        setSelected(list[0]);
      }
    });
    return unsub;
  }, []);

  // Update selected instance when queue updates
  useEffect(() => {
    if (selected) {
      const fresh = incidents.find(i => i.id === selected.id);
      if (fresh) setSelected(fresh);
    }
  }, [incidents]);

  const handleClaim = async (incidentId: string) => {
    try {
      await claimIncident(incidentId, 'Officer Dave (Security)');
      toast.success('Incident claimed! Responder assigned.');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Claim failed');
    }
  };

  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!selected) return;
    if (newStatus === 'resolved' && resolutionNote.trim().length < 5) {
      toast.error('Please enter resolution notes before resolving');
      return;
    }
    setUpdating(true);
    try {
      await updateStatus(selected.id, newStatus, 'Officer Dave', resolutionNote || undefined);
      toast.success(`Status updated to ${newStatus.toUpperCase()}`);
      if (newStatus === 'resolved') {
        setResolutionNote('');
      }
    } catch (err: unknown) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handleAccessPhoto = async () => {
    if (!selected) return;
    try {
      const url = await requestPhotoAccess(selected.id, 'Officer Dave (Security)');
      setPhotoUrl(url);
      const logs = await getAccessLog(selected.id);
      setAccessLog(logs);
      toast.success('Access granted — logged in GridVault audit trail');
    } catch (err: unknown) {
      toast.error('Access denied');
    }
  };

  const filteredIncidents = incidents.filter(i => {
    if (filter === 'critical') return i.severity === 'critical';
    if (filter === 'high') return i.severity === 'high';
    if (filter === 'unassigned') return !i.assignedResponderId;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        i.description.toLowerCase().includes(q) ||
        CATEGORY_LABELS[i.category].toLowerCase().includes(q) ||
        (i.campusZone && ZONE_LABELS[i.campusZone].toLowerCase().includes(q))
      );
    }
    return true;
  });

  const activeCritical = incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-61px)] overflow-hidden bg-[#f3fcf0]">
      {/* Top Operations Header */}
      <div className="bg-[#e7f0e5] border-b border-[#dce5d9] px-4 md:px-6 py-2.5 flex items-center justify-between gap-4 flex-wrap flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#ffffff] border border-[#dce5d9] rounded-full px-3 py-1 shadow-xs">
            <span className={`w-2 h-2 rounded-full ${activeCritical > 0 ? 'bg-[#E63946] animate-ping' : 'bg-[#3FB950]'}`} />
            <span className="font-mono text-xs font-bold text-[#161d16]">
              {incidents.length} CASES IN QUEUE
            </span>
          </div>
          <span className="text-xs text-[#5b403f] font-mono hidden md:inline">
            GridOps M3 · Smart Dispatch Engine
          </span>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Search incident, zone, keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#ffffff] border border-[#dce5d9] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#161d16] focus:outline-none focus:border-[#2b6485]"
          />
          <span className="material-symbols-outlined text-[16px] text-[#5b403f] absolute left-2.5 top-2">
            search
          </span>
        </div>
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Feed Pane (360px) */}
        <div className="w-full sm:w-80 md:w-96 flex-shrink-0 border-r border-[#dce5d9] bg-[#edf6ea]/50 flex flex-col h-full">
          {/* Feed Filter Chips */}
          <div className="p-3 border-b border-[#dce5d9] flex gap-1 bg-[#ffffff]">
            {[
              { id: 'all', label: 'All' },
              { id: 'critical', label: 'Critical' },
              { id: 'high', label: 'High' },
              { id: 'unassigned', label: 'Unclaimed' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`flex-1 py-1 px-2 rounded-lg text-xs font-bold transition-all ${
                  filter === tab.id
                    ? 'bg-[#2b6485] text-white shadow-xs'
                    : 'text-[#5b403f] hover:bg-[#edf6ea]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Cards Scroll Container */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {filteredIncidents.length === 0 ? (
              <div className="p-8 text-center text-[#5b403f]">
                <span className="material-symbols-outlined text-3xl mb-1 text-[#3FB950]">task_alt</span>
                <p className="text-xs font-semibold">Queue clear in this view</p>
              </div>
            ) : (
              filteredIncidents.map((incident) => (
                <IncidentCard
                  key={incident.id}
                  incident={incident}
                  isSelected={selected?.id === incident.id}
                  onClick={() => {
                    setSelected(incident);
                    setPhotoUrl(null);
                    setResolutionNote('');
                  }}
                  onClaim={() => handleClaim(incident.id)}
                  showClaimButton={true}
                />
              ))
            )}
          </div>
        </div>

        {/* Right Detail Pane */}
        <div className="flex-1 overflow-y-auto bg-[#ffffff] p-4 md:p-6 flex flex-col justify-between">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-center p-8 text-[#5b403f]">
              <div>
                <span className="material-symbols-outlined text-4xl mb-2 text-[#2b6485]">
                  touch_app
                </span>
                <h3 className="text-base font-bold text-[#161d16]">Select an Incident</h3>
                <p className="text-xs mt-1">Click any report from the queue to view full telemetry.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5 max-w-3xl">
              {/* Telemetry Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e2ebdf] flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#edf6ea] border border-[#dce5d9] flex items-center justify-center text-2xl">
                    {CATEGORY_ICONS[selected.category] || '⚠️'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-[#161d16]">
                        {CATEGORY_LABELS[selected.category]}
                      </h2>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          selected.severity === 'critical'
                            ? 'bg-[#ffdad8] text-[#b7102a]'
                            : selected.severity === 'high'
                            ? 'bg-[#fef3c7] text-[#92400e]'
                            : 'bg-[#edf6ea] text-[#2b6485]'
                        }`}
                      >
                        {selected.severity}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-[#5b403f]">
                      ID: {selected.id} · Reported {new Date(selected.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selected.slaDeadline && selected.status !== 'resolved' && (
                    <SLATimer deadline={selected.slaDeadline} />
                  )}
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                      selected.status === 'resolved'
                        ? 'bg-[#dcfce7] text-[#166534]'
                        : selected.status === 'dispatched'
                        ? 'bg-[#dbeafe] text-[#1e40af]'
                        : 'bg-[#fef3c7] text-[#92400e]'
                    }`}
                  >
                    Status: {selected.status}
                  </span>
                </div>
              </div>

              {/* Action Banner / Claim */}
              {selected.status === 'received' && (
                <div className="bg-[#ffdad8]/40 border border-[#b7102a]/30 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 text-[#b7102a]">
                    <span className="material-symbols-outlined">notification_important</span>
                    <div>
                      <p className="text-xs font-bold">Unclaimed Incident</p>
                      <p className="text-[11px] text-[#5b403f]">Claim to dispatch responders and start SLA resolution timer.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleClaim(selected.id)}
                    className="bg-[#b7102a] hover:bg-[#db313f] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">security</span>
                    <span>Claim &amp; Dispatch</span>
                  </button>
                </div>
              )}

              {/* Incident Details Card */}
              <div className="bg-[#f3fcf0] rounded-2xl p-4 border border-[#dce5d9] space-y-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block mb-1">
                    Field Description
                  </span>
                  <p className="text-sm text-[#161d16] leading-relaxed">
                    {selected.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#dce5d9]">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block mb-0.5">
                      Target Zone
                    </span>
                    <p className="text-xs font-semibold text-[#161d16]">
                      📍 {ZONE_LABELS[selected.campusZone || 'academic_block_a']}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block mb-0.5">
                      GPS Coordinates
                    </span>
                    <p className="text-xs font-mono text-[#2b6485]">
                      {selected.location?.lat.toFixed(4)}° N, {selected.location?.lng.toFixed(4)}° E
                    </p>
                  </div>
                </div>
              </div>

              {/* GridVault Evidence Photo Section */}
              <div className="bg-[#ffffff] rounded-2xl p-4 border border-[#e2ebdf] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#2b6485] text-[20px]">lock</span>
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
                      GridVault Evidence Locker (M4)
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#5b403f] font-mono">
                    Chain-of-Custody Protected
                  </span>
                </div>

                {photoUrl ? (
                  <div className="space-y-3">
                    <img
                      src={photoUrl}
                      alt="Incident Evidence"
                      className="rounded-xl w-full max-h-60 object-cover border border-[#dce5d9]"
                    />
                    <div className="bg-[#edf6ea] p-3 rounded-xl border border-[#dce5d9]">
                      <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] mb-1">
                        Audit Access Log
                      </p>
                      <div className="space-y-1">
                        {accessLog.map((log, idx) => (
                          <div key={idx} className="flex justify-between text-xs font-mono text-[#161d16]">
                            <span>👤 {log.uid}</span>
                            <span className="text-[#5b403f]">{new Date(log.accessedAt).toLocaleTimeString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-[#f3fcf0] rounded-xl border border-dashed border-[#8f6f6e]/40 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#161d16]">Evidence photo available</p>
                      <p className="text-[11px] text-[#5b403f]">Access requires audit logging according to campus security protocol.</p>
                    </div>
                    <button
                      onClick={handleAccessPhoto}
                      className="bg-[#2b6485] hover:bg-[#1f4c65] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                      <span>Request Access</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Status Update & Resolution Form */}
              {selected.status !== 'resolved' && (
                <div className="bg-[#f3fcf0] rounded-2xl p-4 border border-[#dce5d9] space-y-3">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
                    Status Update &amp; Resolution Actions
                  </h3>

                  <textarea
                    rows={2}
                    placeholder="Enter resolution notes or field response details..."
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    className="w-full bg-[#ffffff] border border-[#dce5d9] rounded-xl p-3 text-xs text-[#161d16] focus:outline-none focus:border-[#2b6485]"
                  />

                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => handleStatusChange('dispatched')}
                      disabled={updating || selected.status === 'dispatched'}
                      className="flex-1 bg-[#2b6485] hover:bg-[#1f4c65] disabled:opacity-50 text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <span className="material-symbols-outlined text-[16px]">local_shipping</span>
                      <span>Mark Dispatched</span>
                    </button>
                    <button
                      onClick={() => handleStatusChange('resolved')}
                      disabled={updating}
                      className="flex-1 bg-[#3FB950] hover:bg-[#2ea043] text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                    >
                      <span className="material-symbols-outlined text-[16px]">task_alt</span>
                      <span>Resolve Hazard</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
