'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import { IncidentRecord, Severity, CATEGORY_ICONS, CATEGORY_LABELS, ZONE_LABELS, LatLng } from '../lib/types';

// ─── KIIT University Bhubaneswar bounds ───────────────────────────────────────
// Campus core: 20.3547°N 85.8174°E — extends to Patia, Chandrasekharpur & Cuttack Rd
const KIIT_BOUNDS = {
  southwest: { lat: 20.320, lng: 85.780 },  // covers Patia / Chandrasekharpur
  northeast: { lat: 20.400, lng: 85.860 },  // covers outskirts toward Cuttack NH16
};

// Campus zone polygon vertices (approximate)
const CAMPUS_ZONES: Array<{
  id: string;
  name: string;
  color: string;
  fillOpacity: number;
  coords: [number, number][];
}> = [
  {
    id: 'kiit_core',
    name: 'KIIT Campus Core',
    color: '#2b6485',
    fillOpacity: 0.07,
    coords: [
      [20.3590, 85.8155],
      [20.3590, 85.8200],
      [20.3510, 85.8200],
      [20.3510, 85.8155],
    ],
  },
  {
    id: 'academic_zone',
    name: 'Academic Zone',
    color: '#b7102a',
    fillOpacity: 0.10,
    coords: [
      [20.3565, 85.8165],
      [20.3565, 85.8195],
      [20.3535, 85.8195],
      [20.3535, 85.8165],
    ],
  },
  {
    id: 'hostel_zone',
    name: 'Hostel Cluster',
    color: '#F59E0B',
    fillOpacity: 0.10,
    coords: [
      [20.3540, 85.8175],
      [20.3540, 85.8205],
      [20.3510, 85.8205],
      [20.3510, 85.8175],
    ],
  },
  {
    id: 'patia',
    name: 'Patia Area',
    color: '#64748B',
    fillOpacity: 0.05,
    coords: [
      [20.3620, 85.8100],
      [20.3620, 85.8160],
      [20.3570, 85.8160],
      [20.3570, 85.8100],
    ],
  },
  {
    id: 'chandrasekharpur',
    name: 'Chandrasekharpur',
    color: '#64748B',
    fillOpacity: 0.05,
    coords: [
      [20.3500, 85.8090],
      [20.3500, 85.8155],
      [20.3450, 85.8155],
      [20.3450, 85.8090],
    ],
  },
];

const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#E63946',
  high:     '#F59E0B',
  medium:   '#FBBF24',
  low:      '#64748B',
};

const SEVERITY_PULSE: Record<Severity, string> = {
  critical: 'gridpulse-ring-critical',
  high:     'gridpulse-ring-high',
  medium:   '',
  low:      '',
};

interface Props {
  incidents: IncidentRecord[];
  userLocation?: { lat: number; lng: number } | null;
  onClaimIncident?: (id: string) => void;
  showClaimButton?: boolean;
  onNewIncidentLocation?: (loc: LatLng) => void;
}

type FilterMode = 'all' | 'critical' | 'high' | 'active' | 'resolved';

export default function GridPulseMap({
  incidents,
  userLocation,
  onClaimIncident,
  showClaimButton,
  onNewIncidentLocation,
}: Props) {
  const mapRef      = useRef<HTMLDivElement>(null);
  const leafletMap  = useRef<import('leaflet').Map | null>(null);
  const markersRef  = useRef<Map<string, import('leaflet').CircleMarker>>(new Map());
  const pulseRefs   = useRef<Map<string, import('leaflet').Circle>>(new Map());
  const userPinRef  = useRef<import('leaflet').CircleMarker | null>(null);
  const zoneLayersRef = useRef<import('leaflet').Polygon[]>([]);
  const geofenceCircleRef = useRef<Map<string, import('leaflet').Circle>>(new Map());

  const [selectedIncident, setSelectedIncident] = useState<IncidentRecord | null>(null);
  const [filter, setFilter]   = useState<FilterMode>('all');
  const [mapReady, setMapReady] = useState(false);
  const [showZones, setShowZones] = useState(true);
  const [liveCount, setLiveCount] = useState(0);
  const [nearbyAlerts, setNearbyAlerts] = useState<IncidentRecord[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'live' | 'offline'>('live');

  // ── Initialise Map ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current || leafletMap.current) return;

    const L = require('leaflet');

    // Inject CSS for pulse animations
    if (!document.getElementById('gridpulse-css')) {
      const style = document.createElement('style');
      style.id = 'gridpulse-css';
      style.textContent = `
        @keyframes gridpulse-critical {
          0%   { stroke-opacity: 0.8; r: 18; }
          50%  { stroke-opacity: 0.2; r: 36; }
          100% { stroke-opacity: 0;   r: 54; }
        }
        @keyframes gridpulse-high {
          0%   { stroke-opacity: 0.6; r: 14; }
          50%  { stroke-opacity: 0.2; r: 28; }
          100% { stroke-opacity: 0;   r: 42; }
        }
        .gridpulse-critical-pin {
          animation: pin-pulse-critical 1.4s ease-out infinite;
        }
        .gridpulse-high-pin {
          animation: pin-pulse-high 2s ease-out infinite;
        }
        @keyframes pin-pulse-critical {
          0%   { box-shadow: 0 0 0 0 rgba(230,57,70,0.7); }
          70%  { box-shadow: 0 0 0 16px rgba(230,57,70,0); }
          100% { box-shadow: 0 0 0 0 rgba(230,57,70,0); }
        }
        @keyframes pin-pulse-high {
          0%   { box-shadow: 0 0 0 0 rgba(245,158,11,0.6); }
          70%  { box-shadow: 0 0 0 12px rgba(245,158,11,0); }
          100% { box-shadow: 0 0 0 0 rgba(245,158,11,0); }
        }
        .leaflet-container { font-family: 'Inter', sans-serif; }
        .gridpulse-tooltip {
          background: rgba(22,29,22,0.92);
          border: 1px solid rgba(183,16,42,0.4);
          border-radius: 8px;
          color: #f3fcf0;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 8px;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        }
        .gridpulse-zone-label {
          background: transparent;
          border: none;
          color: #2b6485;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          white-space: nowrap;
          text-shadow: 0 1px 3px rgba(255,255,255,0.9);
          pointer-events: none;
        }
      `;
      document.head.appendChild(style);
    }

    const map = L.map(mapRef.current, {
      center:    [20.3547, 85.8174],   // KIIT campus center
      zoom:      15,
      minZoom:   10,
      maxZoom:   19,
      zoomControl: false,
    });

    // Zoom control bottom-left
    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // CARTO Voyager tiles — clean, modern look
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains:  'abcd',
      maxZoom:     20,
    }).addTo(map);


    leafletMap.current = map;
    setMapReady(true);

    // Simulate live connection heartbeat
    const heartbeat = setInterval(() => {
      setConnectionStatus(Math.random() > 0.02 ? 'live' : 'offline');
    }, 5000);

    return () => {
      clearInterval(heartbeat);
      map.remove();
      leafletMap.current = null;
    };
  }, []);

  // ── Draw Campus Zone Polygons ───────────────────────────────────────────────
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return;
    const L = require('leaflet');
    const map = leafletMap.current;

    // Clear existing zones
    zoneLayersRef.current.forEach(l => map.removeLayer(l));
    zoneLayersRef.current = [];

    if (!showZones) return;

    CAMPUS_ZONES.forEach(zone => {
      const poly = L.polygon(zone.coords, {
        color:       zone.color,
        weight:      1.5,
        opacity:     0.7,
        fillColor:   zone.color,
        fillOpacity: zone.fillOpacity,
        dashArray:   zone.id === 'kiit_core' ? undefined : '5,5',
      }).addTo(map);

      // Zone label marker at centroid
      const lats = zone.coords.map(c => c[0]);
      const lngs = zone.coords.map(c => c[1]);
      const centLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const centLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;

      L.marker([centLat, centLng], {
        icon: L.divIcon({
          html: `<div class="gridpulse-zone-label">${zone.name}</div>`,
          className: '',
          iconSize: [120, 16],
          iconAnchor: [60, 8],
        }),
        interactive: false,
      }).addTo(map);

      zoneLayersRef.current.push(poly);
    });
  }, [mapReady, showZones]);

  // ── Draw/Update Incident Markers ────────────────────────────────────────────
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return;
    const L = require('leaflet');
    const map = leafletMap.current;

    const filtered = incidents.filter(i => {
      if (filter === 'critical') return i.severity === 'critical';
      if (filter === 'high')     return i.severity === 'high';
      if (filter === 'active')   return i.status !== 'resolved';
      if (filter === 'resolved') return i.status === 'resolved';
      return true;
    });

    const visibleIds = new Set(filtered.map(i => i.id));

    // Remove stale markers
    for (const [id, marker] of markersRef.current.entries()) {
      if (!visibleIds.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    }
    for (const [id, pulse] of pulseRefs.current.entries()) {
      if (!visibleIds.has(id)) {
        map.removeLayer(pulse);
        pulseRefs.current.delete(id);
      }
    }
    for (const [id, circle] of geofenceCircleRef.current.entries()) {
      if (!visibleIds.has(id)) {
        map.removeLayer(circle);
        geofenceCircleRef.current.delete(id);
      }
    }

    let liveActiveCount = 0;

    for (const incident of filtered) {
      if (!incident.location) continue;
      const { lat, lng } = incident.location;
      const color      = SEVERITY_COLORS[incident.severity] || '#E63946';
      const isCritical = incident.severity === 'critical';
      const isHigh     = incident.severity === 'high';
      const isResolved = incident.status === 'resolved';
      const pinColor   = isResolved ? '#3FB950' : color;
      const radius     = isCritical ? 14 : isHigh ? 11 : 9;

      if (!isResolved) liveActiveCount++;

      // Animated pulse ring for critical/high
      if ((isCritical || isHigh) && !isResolved) {
        if (!pulseRefs.current.has(incident.id)) {
          const pulseRadius = isCritical ? 50 : 35;

          // Outer pulse ring using CSS-animated circle
          const pulseCircle = L.circle([lat, lng], {
            radius:      pulseRadius,
            color:       color,
            weight:      2,
            opacity:     0.6,
            fillColor:   color,
            fillOpacity: 0.08,
            className:   isCritical ? 'gridpulse-ring-critical' : 'gridpulse-ring-high',
          }).addTo(map);
          pulseRefs.current.set(incident.id, pulseCircle);

          // 500m geofence circle for critical
          if (isCritical) {
            const geoCircle = L.circle([lat, lng], {
              radius:      500,
              color:       color,
              weight:      1,
              opacity:     0.25,
              fillColor:   color,
              fillOpacity: 0.03,
              dashArray:   '6,4',
            }).addTo(map);
            geofenceCircleRef.current.set(incident.id, geoCircle);
          }
        }
      }

      if (!markersRef.current.has(incident.id)) {
        // Build animated div icon
        const pulseClass = isResolved ? '' : isCritical ? 'gridpulse-critical-pin' : isHigh ? 'gridpulse-high-pin' : '';
        const icon = L.divIcon({
          html: `
            <div style="position:relative;width:${radius * 2}px;height:${radius * 2}px;">
              <div class="${pulseClass}" style="
                width:${radius * 2}px;
                height:${radius * 2}px;
                border-radius:50%;
                background:${pinColor};
                border:2.5px solid white;
                box-shadow:0 2px 8px rgba(0,0,0,0.35);
                display:flex;
                align-items:center;
                justify-content:center;
                font-size:${radius - 2}px;
                cursor:pointer;
              ">${isResolved ? '✅' : (CATEGORY_ICONS[incident.category] || '⚠️')}</div>
            </div>
          `,
          className:  '',
          iconSize:   [radius * 2, radius * 2],
          iconAnchor: [radius, radius],
        });

        const marker = L.circleMarker([lat, lng], { radius: 0, opacity: 0, fillOpacity: 0 });
        const actualMarker = L.marker([lat, lng], { icon, zIndexOffset: isCritical ? 1000 : isHigh ? 500 : 0 });

        // Tooltip
        const timeAgo = Math.round((Date.now() - new Date(incident.createdAt).getTime()) / 60000);
        actualMarker.bindTooltip(
          `<div class="gridpulse-tooltip">
            <b>${CATEGORY_LABELS[incident.category]}</b><br/>
            ${incident.severity.toUpperCase()} · ${timeAgo}m ago
          </div>`,
          { permanent: false, direction: 'top', offset: [0, -radius - 4] }
        );

        actualMarker.on('click', () => setSelectedIncident(incident));
        actualMarker.addTo(map);
        markersRef.current.set(incident.id, actualMarker as unknown as import('leaflet').CircleMarker);
      } else {
        // Update existing marker position
        (markersRef.current.get(incident.id) as unknown as import('leaflet').Marker)
          .setLatLng([lat, lng]);
      }
    }

    setLiveCount(liveActiveCount);

    // Compute nearby alerts (within 500m of user)
    if (userLocation) {
      const nearby = filtered.filter(i => {
        if (!i.location || i.status === 'resolved') return false;
        return turfDistance(userLocation, i.location) <= 500;
      });
      setNearbyAlerts(nearby);
    }
  }, [incidents, mapReady, filter, userLocation]);

  // ── User Location Pin ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapReady || !leafletMap.current || !userLocation) return;
    const L = require('leaflet');
    const map = leafletMap.current;

    if (userPinRef.current) {
      map.removeLayer(userPinRef.current);
    }

    const userIcon = L.divIcon({
      html: `
        <div style="position:relative;width:20px;height:20px;">
          <div style="
            position:absolute;inset:-8px;
            border-radius:50%;
            background:rgba(43,100,133,0.2);
            animation:pin-pulse-high 2s infinite;
          "></div>
          <div style="
            width:20px;height:20px;
            border-radius:50%;
            background:#2b6485;
            border:3px solid white;
            box-shadow:0 2px 8px rgba(43,100,133,0.5);
          "></div>
        </div>
      `,
      className:  '',
      iconSize:   [20, 20],
      iconAnchor: [10, 10],
    });

    const pin = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 2000 });
    pin.bindTooltip('<div class="gridpulse-tooltip">Your Location</div>', { permanent: false, direction: 'top' });
    pin.addTo(map);
    userPinRef.current = pin as unknown as import('leaflet').CircleMarker;
  }, [mapReady, userLocation]);

  return (
    <div className="relative w-full h-full" id="gridpulse-map-wrapper">
      {/* ── Filter Bar ───────────────────────────────────────────────────────── */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] flex gap-1.5 bg-white/92 backdrop-blur-md p-1.5 rounded-full border border-[#e4bebc]/60 shadow-lg">
        {([
          { id: 'all',      label: 'All',       icon: 'apps' },
          { id: 'critical', label: 'Critical',   icon: 'emergency',       color: 'text-[#E63946]' },
          { id: 'high',     label: 'High',       icon: 'warning',         color: 'text-[#F59E0B]' },
          { id: 'active',   label: 'Active',     icon: 'pending_actions' },
          { id: 'resolved', label: 'Resolved',   icon: 'check_circle',    color: 'text-[#3FB950]' },
        ] as { id: FilterMode; label: string; icon: string; color?: string }[]).map(item => (
          <button
            key={item.id}
            id={`map-filter-${item.id}`}
            onClick={() => setFilter(item.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all select-none ${
              filter === item.id
                ? 'bg-[#2b6485] text-white shadow-sm'
                : 'text-[#5b403f] hover:bg-[#edf6ea] hover:text-[#161d16]'
            }`}
          >
            <span className={`material-symbols-outlined text-[15px] ${filter === item.id ? 'text-white' : (item.color || '')}`}>
              {item.icon}
            </span>
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        ))}
      </div>

      {/* ── Map Element ────────────────────────────────────────────────────────── */}
      <div ref={mapRef} className="w-full h-full" />

      {/* ── Live Status HUD ──────────────────────────────────────────────────── */}
      <div className="absolute top-4 left-4 z-[1000] hidden md:flex flex-col gap-1.5 bg-white/92 backdrop-blur-md p-3 rounded-2xl border border-[#e4bebc]/60 shadow-md min-w-[160px]">
        <div className="flex items-center gap-2 border-b border-[#e2ebdf] pb-1.5 mb-0.5">
          <img src="/logo.png" alt="SafeGrid" className="h-5 w-5 object-contain" />
          <span className="font-extrabold text-[11px] text-[#161d16] tracking-wide">GridPulse M2</span>
          <span className={`ml-auto w-2 h-2 rounded-full ${connectionStatus === 'live' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E63946] flex-shrink-0" />
          <span className="text-[#b7102a] font-bold">{incidents.filter(i => i.severity === 'critical' && i.status !== 'resolved').length} Critical</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] flex-shrink-0" />
          <span className="text-[#92400e] font-bold">{incidents.filter(i => i.severity === 'high' && i.status !== 'resolved').length} High</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2b6485] flex-shrink-0" />
          <span className="text-[#2b6485] font-bold">{liveCount} Active Total</span>
        </div>
        {nearbyAlerts.length > 0 && (
          <div className="mt-1 bg-[#ffdad8] border border-[#f0b3b3] rounded-lg px-2 py-1.5 text-[10px] font-bold text-[#b7102a] flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px]">e911_emergency</span>
            {nearbyAlerts.length} within 500m!
          </div>
        )}
        {/* Zone Toggle */}
        <button
          onClick={() => setShowZones(v => !v)}
          className={`mt-1 flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-lg border transition-all ${
            showZones
              ? 'bg-[#edf6ea] border-[#2b6485] text-[#2b6485]'
              : 'bg-[#f3f4f6] border-[#e5e7eb] text-[#6b7280]'
          }`}
        >
          <span className="material-symbols-outlined text-[12px]">layers</span>
          {showZones ? 'Zones ON' : 'Zones OFF'}
        </button>
      </div>

      {/* ── Marker Legend ─────────────────────────────────────────────────────── */}
      <div className="absolute bottom-16 left-4 z-[1000] bg-white/92 backdrop-blur-md rounded-2xl border border-[#e4bebc]/60 shadow-md p-3 text-xs hidden sm:block">
        <p className="font-mono text-[9px] font-extrabold uppercase tracking-widest text-[#5b403f] mb-2">
          Marker Legend
        </p>
        <div className="flex flex-col gap-1.5">
          {[
            { color: '#E63946', label: 'Critical',  desc: '+ 500m geofence ring' },
            { color: '#F59E0B', label: 'High',       desc: 'Active response' },
            { color: '#FBBF24', label: 'Medium',     desc: 'Standard triage' },
            { color: '#64748B', label: 'Low',        desc: 'Non-urgent' },
            { color: '#3FB950', label: 'Resolved',   desc: 'Cleared' },
            { color: '#2b6485', label: 'Your GPS',   desc: 'Current position' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full flex-shrink-0 border border-white/60" style={{ background: s.color }} />
              <span className="font-semibold text-[#161d16] text-[10px]">{s.label}</span>
              <span className="text-[#5b403f] text-[9px]">— {s.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Slide-in Incident Detail Drawer ────────────────────────────────────── */}
      {selectedIncident && (
        <div
          className="absolute right-4 top-20 bottom-4 z-[1000] w-80 md:w-96 bg-white rounded-2xl border border-[#e4bebc] shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
          style={{ animation: 'slideInRight 0.22s cubic-bezier(.4,0,.2,1)' }}
        >
          <style>{`
            @keyframes slideInRight {
              from { transform: translateX(110%); opacity: 0; }
              to   { transform: translateX(0);    opacity: 1; }
            }
          `}</style>

          <div>
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-[#e2ebdf]">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl">{CATEGORY_ICONS[selectedIncident.category]}</span>
                <div>
                  <h3 className="font-extrabold text-sm text-[#161d16]">
                    {CATEGORY_LABELS[selectedIncident.category]}
                  </h3>
                  <p className="text-[10px] text-[#5b403f] font-mono">
                    {selectedIncident.campusZone
                      ? ZONE_LABELS[selectedIncident.campusZone]
                      : 'Unknown Zone'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="p-1 text-[#5b403f] hover:text-[#b7102a] rounded-full hover:bg-[#ffdad8] transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Severity + Status Badges */}
            <div className="flex items-center gap-2 my-3 flex-wrap">
              <SeverityBadge severity={selectedIncident.severity} />
              <StatusBadge status={selectedIncident.status} />
              <span className="text-[10px] font-mono text-[#5b403f] ml-auto">
                #{selectedIncident.id}
              </span>
            </div>

            {/* Animated severity bar */}
            <div className="h-1.5 rounded-full bg-[#e7f0e5] mb-3 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${selectedIncident.severityScore}%`,
                  background: SEVERITY_COLORS[selectedIncident.severity],
                }}
              />
            </div>

            {/* Description */}
            <div className="bg-[#f3fcf0] p-3.5 rounded-xl border border-[#dce5d9] mb-3">
              <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-[#5b403f] block mb-1">
                Field Intelligence
              </span>
              <p className="text-xs text-[#161d16] leading-relaxed">
                {selectedIncident.description}
              </p>
            </div>

            {/* Geolocation + Time */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {selectedIncident.location && (
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#5b403f] bg-[#edf6ea] p-2 rounded-lg border border-[#dce5d9]">
                  <span className="material-symbols-outlined text-[13px] text-[#2b6485]">pin_drop</span>
                  <span>{selectedIncident.location.lat.toFixed(4)}° N</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#5b403f] bg-[#edf6ea] p-2 rounded-lg border border-[#dce5d9]">
                <span className="material-symbols-outlined text-[13px] text-[#2b6485]">schedule</span>
                <span>{Math.round((Date.now() - new Date(selectedIncident.createdAt).getTime()) / 60000)}m ago</span>
              </div>
            </div>

            {/* GridPulse Broadcast Info */}
            {selectedIncident.severity === 'critical' && selectedIncident.status !== 'resolved' && (
              <div className="bg-[#ffdad8] border border-[#f0b3b3] rounded-xl p-3 mb-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="material-symbols-outlined text-[#b7102a] text-[14px] animate-pulse">cell_tower</span>
                  <span className="text-[10px] font-extrabold text-[#b7102a] uppercase tracking-wider">GridPulse Alert Active</span>
                </div>
                <p className="text-[10px] text-[#b7102a]">
                  500m geofence broadcast sent · ~124 recipients notified
                </p>
              </div>
            )}

            {/* Evidence Image */}
            {selectedIncident.photoUrl && (
              <div className="mb-3">
                <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-[#5b403f] block mb-1">
                  GridVault Evidence
                </span>
                <img
                  src={selectedIncident.photoUrl}
                  alt="Incident Evidence"
                  className="rounded-xl w-full h-28 object-cover border border-[#dce5d9]"
                />
              </div>
            )}

            {/* Responder info */}
            {selectedIncident.assignedResponderId && (
              <div className="flex items-center gap-2 text-[10px] font-mono bg-[#dbeafe] border border-[#bfdbfe] px-3 py-2 rounded-lg text-[#1e40af]">
                <span className="material-symbols-outlined text-[13px]">security</span>
                <span>Assigned: <b>{selectedIncident.assignedResponderId}</b></span>
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-[#e2ebdf] flex flex-col gap-2 mt-3">
            {showClaimButton && selectedIncident.status === 'received' && (
              <button
                id={`map-claim-${selectedIncident.id}`}
                onClick={() => {
                  onClaimIncident?.(selectedIncident.id);
                  setSelectedIncident(null);
                }}
                className="w-full bg-[#b7102a] hover:bg-[#E63946] text-white py-2.5 rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[15px]">security</span>
                Claim & Dispatch Responder
              </button>
            )}
            {selectedIncident.location && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedIncident.location.lat},${selectedIncident.location.lng}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#e7f0e5] hover:bg-[#dce5d9] text-[#161d16] py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-[15px]">navigation</span>
                Navigate to Incident
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helper: @turf/distance based proximity (metres) ────────────────────────────
function turfDistance(a: LatLng, b: LatLng): number {
  // Haversine — same accuracy as @turf/distance for campus-scale
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const c = sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) *
    Math.cos((b.lat * Math.PI) / 180) *
    sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

// ── Sub-components ─────────────────────────────────────────────────────────────
function SeverityBadge({ severity }: { severity: Severity }) {
  const styles: Record<Severity, string> = {
    critical: 'bg-[#ffdad8] text-[#b7102a]',
    high:     'bg-[#fef3c7] text-[#92400e]',
    medium:   'bg-[#fef9c3] text-[#713f12]',
    low:      'bg-[#f1f5f9] text-[#475569]',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${styles[severity]}`}>
      {severity}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    resolved:    'bg-[#dcfce7] text-[#166534]',
    dispatched:  'bg-[#dbeafe] text-[#1e40af]',
    received:    'bg-[#f3f4f6] text-[#374151]',
    false_report:'bg-[#fef3c7] text-[#92400e]',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${styles[status] || 'bg-[#f3f4f6] text-[#374151]'}`}>
      {status}
    </span>
  );
}
