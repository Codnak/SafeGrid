'use client';
import { useEffect, useState } from 'react';
import { AlertRecord, IncidentRecord, CATEGORY_ICONS } from '../lib/types';
import { haversineDistanceMeters } from '../lib/modules/map';

interface Props {
  alerts: AlertRecord[];
  incidents: IncidentRecord[];
  userLocation: { lat: number; lng: number } | null;
}

export default function AlertBanner({ alerts, incidents, userLocation }: Props) {
  const [activeAlert, setActiveAlert] = useState<AlertRecord | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!userLocation || alerts.length === 0) return;
    for (const alert of alerts) {
      if (dismissed.has(alert.id)) continue;
      const dist = haversineDistanceMeters(userLocation, alert.location);
      if (dist <= (alert.radiusMeters || 1000)) {
        setActiveAlert(alert);
        return;
      }
    }
    setActiveAlert(null);
  }, [alerts, userLocation, dismissed]);

  if (!activeAlert) return null;

  const relatedIncident = incidents.find(i => i.id === activeAlert.incidentId);
  const dist = userLocation ? haversineDistanceMeters(userLocation, activeAlert.location) : 150;

  return (
    <div
      role="alert"
      className="fixed top-16 left-0 right-0 z-[1200] bg-[#b7102a] text-white px-4 md:px-8 py-3 flex items-center justify-between shadow-lg animate-slide-down border-b border-[#ffdad8]/30"
    >
      <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 animate-pulse">
            <span className="material-symbols-outlined text-white text-[20px]">e911_emergency</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                GridPulse Broadcast
              </span>
              <span className="text-xs text-white/80 font-mono">
                ~{Math.round(dist)}m away from you
              </span>
            </div>
            <p className="text-xs md:text-sm font-semibold mt-0.5 truncate max-w-xl">
              {relatedIncident?.description || 'Active critical incident reported in your immediate vicinity.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/map"
            className="bg-white text-[#b7102a] hover:bg-[#edf6ea] text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
          >
            Locate
          </a>
          <button
            onClick={() => {
              setDismissed(prev => new Set([...prev, activeAlert.id]));
              setActiveAlert(null);
            }}
            className="text-white/80 hover:text-white p-1"
            aria-label="Dismiss alert"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
