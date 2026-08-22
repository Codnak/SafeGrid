'use client';
import { useEffect, useState, useRef } from 'react';
import { AlertRecord, IncidentRecord, CATEGORY_ICONS, CATEGORY_LABELS } from '../lib/types';
import { haversineDistanceMeters } from '../lib/modules/map/index';

interface Props {
  alerts:      AlertRecord[];
  incidents:   IncidentRecord[];
  userLocation: { lat: number; lng: number } | null;
}

interface NearbyAlert {
  alert:    AlertRecord;
  incident: IncidentRecord | undefined;
  distM:    number;
}

export default function AlertBanner({ alerts, incidents, userLocation }: Props) {
  const [queue, setQueue]     = useState<NearbyAlert[]>([]);
  const [current, setCurrent] = useState<NearbyAlert | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [expanded, setExpanded]   = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Build alert queue from alerts within 500m
  useEffect(() => {
    if (!userLocation) return;

    const nearby: NearbyAlert[] = [];
    for (const alert of alerts) {
      if (dismissed.has(alert.id)) continue;
      const distM = haversineDistanceMeters(userLocation, alert.location);
      if (distM <= (alert.radiusMeters || 500)) {
        const incident = incidents.find(i => i.id === alert.incidentId);
        nearby.push({ alert, incident, distM });
      }
    }

    // Sort by distance ascending
    nearby.sort((a, b) => a.distM - b.distM);
    setQueue(nearby);
    setCurrent(nearby[0] ?? null);
  }, [alerts, incidents, userLocation, dismissed]);

  // Vibration API for critical alerts
  useEffect(() => {
    if (current && current.alert.severity === 'critical' && typeof navigator !== 'undefined') {
      navigator.vibrate?.([300, 100, 300]);
    }
  }, [current?.alert.id]);

  const dismissCurrent = () => {
    if (!current) return;
    setDismissed(prev => new Set([...prev, current.alert.id]));
    const next = queue.find(q => q.alert.id !== current.alert.id);
    setCurrent(next ?? null);
  };

  if (!current) return null;

  const { alert, incident, distM } = current;
  const isCritical = alert.severity === 'critical';

  return (
    <>
      {/* Main alert banner */}
      <div
        role="alert"
        aria-live="assertive"
        className={`fixed top-[61px] left-0 right-0 z-[1500] text-white shadow-xl border-b transition-all duration-300 ${
          isCritical
            ? 'bg-gradient-to-r from-[#b7102a] to-[#E63946] border-[#ffdad8]/30'
            : 'bg-gradient-to-r from-[#92400e] to-[#F59E0B] border-[#fef3c7]/30'
        }`}
        style={{ animation: 'alertSlideDown 0.3s cubic-bezier(.4,0,.2,1)' }}
      >
        <style>{`
          @keyframes alertSlideDown {
            from { transform: translateY(-100%); opacity: 0; }
            to   { transform: translateY(0);     opacity: 1; }
          }
        `}</style>

        <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-3 px-4 md:px-6 py-2.5">
          {/* Left: Icon + Message */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Pulsing emergency icon */}
            <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
              isCritical ? 'bg-white/25 animate-pulse' : 'bg-white/20'
            }`}>
              <span className="material-symbols-outlined text-white text-[22px]">
                {isCritical ? 'e911_emergency' : 'warning'}
              </span>
            </div>

            {/* Text content */}
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-[11px] uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-full whitespace-nowrap">
                  ⚡ GridPulse Broadcast
                </span>
                <span className="text-[11px] font-mono text-white/85 whitespace-nowrap">
                  ~{Math.round(distM)}m from you
                </span>
                {incident && (
                  <span className="text-[11px] font-bold text-white/90 whitespace-nowrap">
                    {CATEGORY_ICONS[incident.category]} {CATEGORY_LABELS[incident.category]}
                  </span>
                )}
                {queue.length > 1 && (
                  <span className="bg-white/30 text-white text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                    +{queue.length - 1} more
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold mt-0.5 text-white/95 truncate max-w-xl">
                {incident?.description ?? 'Active critical incident in your immediate vicinity.'}
              </p>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href="/map"
              className="bg-white text-[#b7102a] hover:bg-[#ffdad8] text-[11px] font-extrabold px-3.5 py-1.5 rounded-lg shadow-sm transition-colors whitespace-nowrap"
            >
              View Map
            </a>
            {queue.length > 1 && (
              <button
                onClick={() => setExpanded(v => !v)}
                className="bg-white/20 hover:bg-white/30 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors"
              >
                {expanded ? 'Collapse' : 'All Alerts'}
              </button>
            )}
            <button
              onClick={dismissCurrent}
              className="text-white/80 hover:text-white p-1.5 hover:bg-white/15 rounded-lg transition-colors"
              aria-label="Dismiss alert"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Expanded queue list */}
        {expanded && queue.length > 1 && (
          <div className="border-t border-white/20 px-4 md:px-6 py-2 space-y-1.5 max-h-40 overflow-y-auto">
            {queue.slice(1).map(item => (
              <div
                key={item.alert.id}
                className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5"
              >
                <span className="text-base">{item.incident ? CATEGORY_ICONS[item.incident.category] : '⚠️'}</span>
                <span className="text-[11px] font-semibold text-white/90 flex-1 truncate">
                  {item.incident?.description ?? 'Active incident nearby'}
                </span>
                <span className="text-[10px] font-mono text-white/70 whitespace-nowrap">
                  ~{Math.round(item.distM)}m
                </span>
                <button
                  onClick={() => setDismissed(prev => new Set([...prev, item.alert.id]))}
                  className="text-white/60 hover:text-white"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
