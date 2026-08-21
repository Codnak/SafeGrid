'use client';
import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { IncidentRecord, Severity, CATEGORY_ICONS, CATEGORY_LABELS, ZONE_LABELS } from '../lib/types';


interface Props {
  incidents: IncidentRecord[];
  userLocation?: { lat: number; lng: number } | null;
  onClaimIncident?: (id: string) => void;
  showClaimButton?: boolean;
}

const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#E63946',
  high: '#F59E0B',
  medium: '#FBBF24',
  low: '#64748B',
};

export default function IncidentMap({ incidents, userLocation, onClaimIncident, showClaimButton }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<import('leaflet').Map | null>(null);
  const markersRef = useRef<Map<string, import('leaflet').Marker>>(new Map());
  const [selectedIncident, setSelectedIncident] = useState<IncidentRecord | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current || leafletMap.current) return;

    const L = require('leaflet');
    delete (L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });

    const map = L.map(mapRef.current, {
      center: [20.3547, 85.8174],
      zoom: 16,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // High quality CARTO Voyager tiles with clean look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap © CARTO',
      maxZoom: 19,
    }).addTo(map);

    leafletMap.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      leafletMap.current = null;
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return;
    const L = require('leaflet');
    const map = leafletMap.current;

    const currentIds = new Set(incidents.map(i => i.id));
    for (const [id, marker] of markersRef.current.entries()) {
      if (!currentIds.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    }

    const filtered = incidents.filter(i => {
      if (filter === 'critical') return i.severity === 'critical';
      if (filter === 'high') return i.severity === 'high';
      if (filter === 'active') return i.status !== 'resolved';
      return true;
    });

    for (const incident of filtered) {
      if (!incident.location) continue;
      const color = SEVERITY_COLORS[incident.severity] || '#E63946';
      const isCritical = incident.severity === 'critical';
      const isResolved = incident.status === 'resolved';

      const icon = L.divIcon({
        html: `
          <div class="relative cursor-pointer group">
            ${isCritical && !isResolved ? `<div class="absolute -inset-2 rounded-full opacity-60 animate-ping" style="background:${color};"></div>` : ''}
            <div style="background:${isResolved ? '#3FB950' : color};" class="w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-sm transform transition-transform group-hover:scale-110">
              <span>${CATEGORY_ICONS[incident.category] || '⚠️'}</span>
            </div>
            <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-black/60 rounded-full"></div>
          </div>
        `,
        className: 'custom-leaflet-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      if (markersRef.current.has(incident.id)) {
        markersRef.current.get(incident.id)!.setLatLng([incident.location.lat, incident.location.lng]);
      } else {
        const marker = L.marker([incident.location.lat, incident.location.lng], { icon });
        marker.on('click', () => setSelectedIncident(incident));
        marker.addTo(map);
        markersRef.current.set(incident.id, marker);
      }
    }
  }, [incidents, mapReady, filter]);

  return (
    <div className="relative w-full h-full">
      {/* Top Floating Filter Bar (Stitch style) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex gap-1.5 bg-[#ffffff]/90 backdrop-blur-md p-1.5 rounded-full border border-[#e4bebc]/60 shadow-md">
        {[
          { id: 'all', label: 'All Incidents', icon: 'apps' },
          { id: 'critical', label: 'Critical', icon: 'emergency', color: 'text-[#E63946]' },
          { id: 'high', label: 'High Priority', icon: 'warning', color: 'text-[#F59E0B]' },
          { id: 'active', label: 'Active Queue', icon: 'pending_actions' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === item.id
                ? 'bg-[#2b6485] text-white shadow-xs'
                : 'text-[#5b403f] hover:text-[#161d16] hover:bg-[#edf6ea]'
            }`}
          >
            <span className={`material-symbols-outlined text-[16px] ${filter === item.id ? 'text-white' : item.color || ''}`}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Map Element */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Slide-in Detail Drawer (Stitch style) */}
      {selectedIncident && (
        <div className="absolute right-4 top-4 bottom-4 z-[1000] w-80 md:w-96 bg-[#ffffff] rounded-2xl border border-[#e4bebc] shadow-xl p-5 flex flex-col justify-between animate-fade-in overflow-y-auto">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-[#e2ebdf]">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl">{CATEGORY_ICONS[selectedIncident.category]}</span>
                <div>
                  <h3 className="font-bold text-base text-[#161d16]">
                    {CATEGORY_LABELS[selectedIncident.category]}
                  </h3>
                  <p className="text-xs text-[#5b403f] font-mono">
                    {ZONE_LABELS[selectedIncident.campusZone || 'academic_block_a']}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="p-1 text-[#5b403f] hover:text-[#161d16] rounded-full hover:bg-[#e7f0e5]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Badges */}
            <div className="flex items-center gap-2 my-3 flex-wrap">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  selectedIncident.severity === 'critical'
                    ? 'bg-[#ffdad8] text-[#b7102a]'
                    : selectedIncident.severity === 'high'
                    ? 'bg-[#fef3c7] text-[#92400e]'
                    : 'bg-[#edf6ea] text-[#2b6485]'
                }`}
              >
                {selectedIncident.severity}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  selectedIncident.status === 'resolved'
                    ? 'bg-[#dcfce7] text-[#166534]'
                    : selectedIncident.status === 'dispatched'
                    ? 'bg-[#dbeafe] text-[#1e40af]'
                    : 'bg-[#f3f4f6] text-[#374151]'
                }`}
              >
                {selectedIncident.status}
              </span>
              <span className="text-[11px] font-mono text-[#5b403f] ml-auto">
                ID: {selectedIncident.id}
              </span>
            </div>

            {/* Description */}
            <div className="bg-[#f3fcf0] p-3.5 rounded-xl border border-[#dce5d9] mb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block mb-1">
                Field Intelligence
              </span>
              <p className="text-xs text-[#161d16] leading-relaxed">
                {selectedIncident.description}
              </p>
            </div>

            {/* Coordinates */}
            {selectedIncident.location && (
              <div className="flex items-center gap-2 text-xs font-mono text-[#5b403f] mb-3 bg-[#edf6ea] p-2.5 rounded-lg border border-[#dce5d9]">
                <span className="material-symbols-outlined text-[16px] text-[#2b6485]">pin_drop</span>
                <span>
                  {selectedIncident.location.lat.toFixed(4)}° N, {selectedIncident.location.lng.toFixed(4)}° E
                </span>
              </div>
            )}

            {/* Evidence Image if available */}
            {selectedIncident.photoUrl && (
              <div className="mb-3">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5b403f] block mb-1">
                  GridVault Evidence Snapshot
                </span>
                <img
                  src={selectedIncident.photoUrl}
                  alt="Incident Evidence"
                  className="rounded-xl w-full h-32 object-cover border border-[#dce5d9]"
                />
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-[#e2ebdf] flex flex-col gap-2">
            {selectedIncident.status === 'received' && (
              <button
                onClick={() => {
                  onClaimIncident?.(selectedIncident.id);
                  setSelectedIncident(null);
                }}
                className="w-full bg-[#b7102a] hover:bg-[#db313f] text-white py-3 rounded-xl text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">security</span>
                <span>Claim &amp; Dispatch Responder</span>
              </button>
            )}
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedIncident.location?.lat},${selectedIncident.location?.lng}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-[#e7f0e5] hover:bg-[#dce5d9] text-[#161d16] py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <span className="material-symbols-outlined text-[16px]">navigation</span>
              <span>Open Campus Directions</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
