'use client';
import React, { useEffect, useState } from 'react';
import { AlertRecord, LatLng } from './types';
import { haversineDistanceMeters } from './index';

export interface AlertBannerProps {
  alerts: AlertRecord[];
  userLocation?: LatLng | null;
  onLocateIncident?: (incidentId: string) => void;
  onDismissAlert?: (alertId: string) => void;
}

export default function AlertBanner({
  alerts,
  userLocation,
  onLocateIncident,
  onDismissAlert,
}: AlertBannerProps) {
  const [activeAlert, setActiveAlert] = useState<AlertRecord | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!userLocation || alerts.length === 0) {
      setActiveAlert(null);
      return;
    }

    for (const alert of alerts) {
      if (dismissed.has(alert.id)) continue;
      const distance = haversineDistanceMeters(userLocation, alert.location);
      if (distance <= (alert.radiusMeters || 500)) {
        setActiveAlert(alert);
        return;
      }
    }

    setActiveAlert(null);
  }, [alerts, userLocation, dismissed]);

  if (!activeAlert) return null;

  const distanceMeters = userLocation
    ? Math.round(haversineDistanceMeters(userLocation, activeAlert.location))
    : 150;

  return (
    <div
      role="alert"
      className="fixed top-16 left-0 right-0 z-[1200] bg-gradient-to-r from-[#b7102a] to-[#E63946] text-white px-4 py-3 shadow-xl border-b border-red-300/30 transition-all duration-300"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
            🚨
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                GridPulse Proximity Alert
              </span>
              <span className="text-xs text-white/90 font-mono">
                ~{distanceMeters}m from your location
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold mt-0.5">
              {activeAlert.broadcastText || 'Active critical emergency reported within your 500m geofence.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onLocateIncident && (
            <button
              onClick={() => onLocateIncident(activeAlert.incidentId)}
              className="bg-white text-[#b7102a] hover:bg-gray-100 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm"
            >
              Locate
            </button>
          )}
          <button
            onClick={() => {
              setDismissed((prev) => new Set([...prev, activeAlert.id]));
              onDismissAlert?.(activeAlert.id);
            }}
            className="text-white/80 hover:text-white p-1"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
