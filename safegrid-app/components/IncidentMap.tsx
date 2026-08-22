'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import { IncidentRecord, Severity, CATEGORY_ICONS, CATEGORY_LABELS, ZONE_LABELS, LatLng } from '../lib/types';

/* ─── Coordinates & Preset Centers ───────────────────────────────────────────── */
const KIIT_CENTER: [number, number] = [20.3547, 85.8174];

const PRESETS = [
  { id: 'kiit_core', name: 'KIIT Core', coords: [20.3547, 85.8174] as [number, number], zoom: 16 },
  { id: 'patia',     name: 'Patia Area', coords: [20.3600, 85.8120] as [number, number], zoom: 15 },
  { id: 'cs_pur',    name: 'Chandrasekharpur', coords: [20.3470, 85.8120] as [number, number], zoom: 15 },
  { id: 'full',      name: 'Full Extent', coords: [20.3550, 85.8180] as [number, number], zoom: 13 },
];

/* ─── Tile Providers ─────────────────────────────────────────────────────────── */
type TileLayerId = 'osm' | 'voyager' | 'dark' | 'satellite';

const TILE_LAYERS: Record<TileLayerId, { name: string; url: string; subdomains?: string; maxZoom: number; attribution: string }> = {
  osm: {
    name: 'OpenStreetMap',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    subdomains: 'abc',
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  },
  voyager: {
    name: 'CARTO Clean',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    subdomains: 'abcd',
    maxZoom: 19,
    attribution: '&copy; CARTO &copy; OSM',
  },
  dark: {
    name: 'Tactical Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    subdomains: 'abcd',
    maxZoom: 19,
    attribution: '&copy; CARTO &copy; OSM',
  },
  satellite: {
    name: 'Satellite View',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 18,
    attribution: '&copy; Esri, Maxar, Earthstar Geographics',
  },
};

const SEV_COLOR: Record<Severity, string> = {
  critical: '#E63946',
  high:     '#F59E0B',
  medium:   '#FBBF24',
  low:      '#64748B',
};

/* ─── Campus Zones ───────────────────────────────────────────────────────────── */
const ZONES = [
  {
    id: 'kiit_core',
    label: 'KIIT Campus Core',
    color: '#2b6485',
    coords: [[20.3590, 85.8155], [20.3590, 85.8200], [20.3510, 85.8200], [20.3510, 85.8155]] as [number, number][],
    desc: 'Main academic faculties, campus labs & Central Library',
  },
  {
    id: 'academic',
    label: 'Academic Zone (Block A/B)',
    color: '#b7102a',
    coords: [[20.3565, 85.8165], [20.3565, 85.8195], [20.3535, 85.8195], [20.3535, 85.8165]] as [number, number][],
    desc: 'Lecture theaters, administration & IT facilities',
  },
  {
    id: 'hostel',
    label: 'Hostel & Residential Cluster',
    color: '#F59E0B',
    coords: [[20.3540, 85.8175], [20.3540, 85.8205], [20.3510, 85.8205], [20.3510, 85.8175]] as [number, number][],
    desc: 'North/South student residence towers & mess',
  },
  {
    id: 'patia',
    label: 'Patia Perimeter',
    color: '#64748B',
    coords: [[20.3620, 85.8100], [20.3620, 85.8160], [20.3570, 85.8160], [20.3570, 85.8100]] as [number, number][],
    desc: 'Commercial junction, perimeter gates & transit stops',
  },
  {
    id: 'chand',
    label: 'Chandrasekharpur Sector',
    color: '#3B82F6',
    coords: [[20.3500, 85.8090], [20.3500, 85.8155], [20.3450, 85.8155], [20.3450, 85.8090]] as [number, number][],
    desc: 'Access corridor connecting toward Cuttack / Nandankanan Road',
  },
];

/* ─── Props ─────────────────────────────────────────────────────────────────── */
interface Props {
  incidents: IncidentRecord[];
  userLocation?: { lat: number; lng: number } | null;
  onClaimIncident?: (id: string) => void;
  showClaimButton?: boolean;
}
type Filter = 'all' | 'critical' | 'high' | 'active' | 'resolved';

export default function IncidentMap({ incidents, userLocation, onClaimIncident, showClaimButton }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentTileLayerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersMapRef = useRef<Map<string, any>>(new Map());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const zoneLayersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userMarkerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspectMarkerRef = useRef<any>(null);

  const [selected, setSelected] = useState<IncidentRecord | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [activeTile, setActiveTile] = useState<TileLayerId>('osm');
  const [showZones, setShowZones] = useState(true);
  const [showGeofences, setShowGeofences] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [inspectPoint, setInspectPoint] = useState<{ lat: number; lng: number; distToKiit: number } | null>(null);

  /* ── 1. Initialize Map Instance ──────────────────────────────────────────── */
  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current || mapInstanceRef.current) return;

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');

    // CSS Keyframe styles for animated radar pulse & geofence waves
    if (!document.getElementById('gridpulse-custom-styles')) {
      const style = document.createElement('style');
      style.id = 'gridpulse-custom-styles';
      style.textContent = `
        @keyframes pulse-critical-ring {
          0%   { transform: scale(0.95); opacity: 0.9; box-shadow: 0 0 0 0 rgba(230, 57, 70, 0.7); }
          50%  { transform: scale(1.08); opacity: 1; box-shadow: 0 0 0 16px rgba(230, 57, 70, 0); }
          100% { transform: scale(0.95); opacity: 0.9; box-shadow: 0 0 0 0 rgba(230, 57, 70, 0); }
        }
        @keyframes pulse-high-ring {
          0%   { transform: scale(0.98); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.6); }
          70%  { transform: scale(1.05); box-shadow: 0 0 0 12px rgba(245, 158, 11, 0); }
          100% { transform: scale(0.98); box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
        }
        @keyframes geofence-ripple {
          0%   { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 24; }
        }
        .marker-pulse-critical {
          animation: pulse-critical-ring 1.5s infinite cubic-bezier(0.4, 0, 0.6, 1);
        }
        .marker-pulse-high {
          animation: pulse-high-ring 2s infinite ease-out;
        }
        .geofence-dashed-ring {
          animation: geofence-ripple 1s linear infinite;
        }
        .leaflet-container {
          font-family: 'Inter', sans-serif !important;
          background: #e5ede3 !important;
          cursor: crosshair;
        }
        .gp-popup .leaflet-popup-content-wrapper {
          background: #ffffff !important;
          color: #161d16 !important;
          border-radius: 14px !important;
          box-shadow: 0 10px 30px rgba(0,0,0,0.18) !important;
          padding: 2px !important;
          border: 1px solid #e2ebdf !important;
        }
        .gp-popup .leaflet-popup-tip {
          background: #ffffff !important;
        }
      `;
      document.head.appendChild(style);
    }

    const map = L.map(containerRef.current, {
      center: KIIT_CENTER,
      zoom: 15,
      minZoom: 11,
      maxZoom: 19,
      zoomControl: false,
      scrollWheelZoom: true,
      touchZoom: true,
      doubleClickZoom: true,
      dragging: true,
      boxZoom: true,
      keyboard: true,
    });

    // Add standard Zoom buttons in top-left (below nav)
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    // Initial Base Tile Layer (OpenStreetMap default)
    const initialConfig = TILE_LAYERS.osm;
    const initialTile = L.tileLayer(initialConfig.url, {
      attribution: initialConfig.attribution,
      subdomains: initialConfig.subdomains || 'abc',
      maxZoom: initialConfig.maxZoom,
      crossOrigin: true,
    }).addTo(map);

    currentTileLayerRef.current = initialTile;
    mapInstanceRef.current = map;

    // Click on map to inspect coordinates & measure distance
    map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      const R = 6371000;
      const dLat = ((lat - KIIT_CENTER[0]) * Math.PI) / 180;
      const dLng = ((lng - KIIT_CENTER[1]) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((KIIT_CENTER[0] * Math.PI) / 180) *
          Math.cos((lat * Math.PI) / 180) *
          Math.sin(dLng / 2) ** 2;
      const dist = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

      setInspectPoint({ lat, lng, distToKiit: dist });

      if (inspectMarkerRef.current) {
        map.removeLayer(inspectMarkerRef.current);
      }

      const inspectIcon = L.divIcon({
        html: `
          <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
            <div style="position:absolute;inset:-6px;border-radius:50%;background:rgba(43,100,133,0.25);animation:pulse-high-ring 1.8s infinite;"></div>
            <div style="width:14px;height:14px;border-radius:50%;background:#2b6485;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
          </div>
        `,
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const mark = L.marker([lat, lng], { icon: inspectIcon, zIndexOffset: 800 }).addTo(map);
      inspectMarkerRef.current = mark;
    });

    // Invalidate size on load to guarantee smooth rendering
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    setMapReady(true);

    return () => {
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  /* ── 2. Switch Tile Layer dynamically ───────────────────────────────────── */
  const switchTileLayer = useCallback((layerId: TileLayerId) => {
    if (!mapInstanceRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    const config = TILE_LAYERS[layerId];
    const newTile = L.tileLayer(config.url, {
      attribution: config.attribution,
      subdomains: config.subdomains || 'abc',
      maxZoom: config.maxZoom,
      crossOrigin: true,
    }).addTo(map);

    currentTileLayerRef.current = newTile;
    setActiveTile(layerId);
  }, []);

  /* ── 3. Render Interactive Campus Zone Polygons ─────────────────────────── */
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    zoneLayersRef.current.forEach((l) => map.removeLayer(l));
    zoneLayersRef.current = [];

    if (!showZones) return;

    ZONES.forEach((zone) => {
      const poly = L.polygon(zone.coords, {
        color: zone.color,
        weight: zone.id === 'kiit_core' ? 2.5 : 1.8,
        opacity: 0.8,
        fillColor: zone.color,
        fillOpacity: zone.id === 'kiit_core' ? 0.08 : 0.11,
        dashArray: zone.id === 'kiit_core' ? undefined : '6, 5',
        smoothFactor: 1,
      }).addTo(map);

      // Centroid for label
      const lats = zone.coords.map((c) => c[0]);
      const lngs = zone.coords.map((c) => c[1]);
      const cLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const cLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;

      const labelMarker = L.marker([cLat, cLng], {
        icon: L.divIcon({
          html: `
            <div style="background:rgba(255,255,255,0.85);backdrop-filter:blur(4px);border:1px solid ${zone.color}60;color:${zone.color};padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.08);pointer-events:none;">
              ${zone.label}
            </div>
          `,
          className: '',
          iconSize: [160, 20],
          iconAnchor: [80, 10],
        }),
        interactive: false,
        zIndexOffset: -500,
      }).addTo(map);

      // Highlight on hover
      poly.on('mouseover', () => {
        poly.setStyle({ fillOpacity: 0.25, weight: 3 });
      });
      poly.on('mouseout', () => {
        poly.setStyle({ fillOpacity: zone.id === 'kiit_core' ? 0.08 : 0.11, weight: zone.id === 'kiit_core' ? 2.5 : 1.8 });
      });
      poly.bindPopup(`
        <div style="padding:8px 4px;font-family:Inter,sans-serif;">
          <h4 style="font-weight:800;font-size:13px;color:#161d16;margin-bottom:3px;">${zone.label}</h4>
          <p style="font-size:11px;color:#5b403f;margin-bottom:6px;">${zone.desc}</p>
          <div style="font-size:10px;font-family:monospace;color:#2b6485;background:#edf6ea;padding:4px 8px;border-radius:6px;">
            Geofence active &bull; Auto-route priority
          </div>
        </div>
      `, { className: 'gp-popup' });

      zoneLayersRef.current.push(poly, labelMarker);
    });
  }, [mapReady, showZones]);

  /* ── 4. Render Animated Incident Pins & 500m Geofence Radii ──────────────── */
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    const filtered = incidents.filter((inc) => {
      if (!inc.location) return false;
      if (filter === 'critical') return inc.severity === 'critical';
      if (filter === 'high') return inc.severity === 'high';
      if (filter === 'active') return inc.status !== 'resolved';
      if (filter === 'resolved') return inc.status === 'resolved';
      return true;
    });

    const activeIds = new Set(filtered.map((i) => i.id));

    // Remove old layers not present
    for (const [id, markerObj] of markersMapRef.current.entries()) {
      if (!activeIds.has(id)) {
        if (markerObj.subLayers) {
          markerObj.subLayers.forEach((sl: any) => map.removeLayer(sl));
        }
        map.removeLayer(markerObj.marker);
        markersMapRef.current.delete(id);
      }
    }

    // Add or update markers
    filtered.forEach((inc) => {
      if (!inc.location) return;
      const { lat, lng } = inc.location;
      const isCritical = inc.severity === 'critical';
      const isHigh = inc.severity === 'high';
      const isResolved = inc.status === 'resolved';
      const color = isResolved ? '#3FB950' : SEV_COLOR[inc.severity] || '#E63946';
      const pinSize = isCritical ? 36 : isHigh ? 32 : 28;

      const animClass = isResolved ? '' : isCritical ? 'marker-pulse-critical' : isHigh ? 'marker-pulse-high' : '';

      const icon = L.divIcon({
        html: `
          <div style="position:relative;width:${pinSize}px;height:${pinSize}px;display:flex;align-items:center;justify-content:center;cursor:pointer;">
            <div class="${animClass}" style="
              width:${pinSize}px;
              height:${pinSize}px;
              border-radius:50%;
              background:${color};
              border:2.5px solid #ffffff;
              box-shadow:0 3px 12px rgba(0,0,0,0.35);
              display:flex;
              align-items:center;
              justify-content:center;
              font-size:${pinSize * 0.46}px;
              color:#ffffff;
              user-select:none;
            ">
              ${isResolved ? '✓' : CATEGORY_ICONS[inc.category] || '⚠️'}
            </div>
            ${
              isCritical && !isResolved
                ? `<div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);background:#b7102a;color:#ffffff;font-size:8px;font-weight:900;padding:1px 4px;border-radius:99px;letter-spacing:0.04em;text-transform:uppercase;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.3);">500m</div>`
                : ''
            }
          </div>
        `,
        className: '',
        iconSize: [pinSize, pinSize],
        iconAnchor: [pinSize / 2, pinSize / 2],
        popupAnchor: [0, -pinSize / 2 - 4],
      });

      if (markersMapRef.current.has(inc.id)) {
        const entry = markersMapRef.current.get(inc.id);
        entry.marker.setLatLng([lat, lng]);
        entry.marker.setIcon(icon);
      } else {
        const marker = L.marker([lat, lng], {
          icon,
          zIndexOffset: isCritical ? 1200 : isHigh ? 800 : 400,
          riseOnHover: true,
        });

        const subLayers: any[] = [];

        // 500m Geofence broadcast radius for critical incidents (GridPulse core spec)
        if (isCritical && !isResolved && showGeofences) {
          const geofenceCircle = L.circle([lat, lng], {
            radius: 500,
            color: '#E63946',
            weight: 1.5,
            opacity: 0.5,
            fillColor: '#E63946',
            fillOpacity: 0.04,
            dashArray: '8, 6',
            interactive: false,
            className: 'geofence-dashed-ring',
          }).addTo(map);

          const innerPulse = L.circle([lat, lng], {
            radius: 80,
            color: '#E63946',
            weight: 2,
            opacity: 0.7,
            fillColor: '#E63946',
            fillOpacity: 0.15,
            interactive: false,
          }).addTo(map);

          subLayers.push(geofenceCircle, innerPulse);
        }

        // Popup
        marker.bindPopup(`
          <div style="padding:10px 8px;font-family:Inter,sans-serif;min-width:210px;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              <span style="font-size:20px;">${CATEGORY_ICONS[inc.category]}</span>
              <div>
                <div style="font-weight:800;font-size:12px;color:#161d16;">${CATEGORY_LABELS[inc.category]}</div>
                <div style="font-size:9px;color:#5b403f;font-family:monospace;">${ZONE_LABELS[inc.campusZone || 'academic_block_a']}</div>
              </div>
            </div>
            <p style="font-size:11px;color:#161d16;line-height:1.4;margin-bottom:8px;">${inc.description.slice(0, 95)}...</p>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid #e2ebdf;padding-top:6px;">
              <span style="font-size:10px;font-weight:800;text-transform:uppercase;color:${color};">${inc.severity} (${inc.severityScore}%)</span>
              <span style="font-size:9px;font-family:monospace;color:#5b403f;">#${inc.id}</span>
            </div>
          </div>
        `, { className: 'gp-popup' });

        marker.on('click', () => {
          setSelected(inc);
        });

        marker.addTo(map);
        markersMapRef.current.set(inc.id, { marker, subLayers });
      }
    });
  }, [incidents, mapReady, filter, showGeofences]);

  /* ── 5. User Location Marker ─────────────────────────────────────────────── */
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !userLocation) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
    }

    const userIcon = L.divIcon({
      html: `
        <div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;inset:-8px;border-radius:50%;background:rgba(43,100,133,0.2);animation:pulse-high-ring 2s infinite;"></div>
          <div style="width:16px;height:16px;border-radius:50%;background:#2b6485;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(43,100,133,0.6);"></div>
        </div>
      `,
      className: '',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    const mark = L.marker([userLocation.lat, userLocation.lng], {
      icon: userIcon,
      zIndexOffset: 2000,
    }).addTo(map);

    mark.bindTooltip('<b>📍 Your Live Location</b>', { direction: 'top', offset: [0, -10] });
    userMarkerRef.current = mark;
  }, [mapReady, userLocation]);

  /* ── Jump To View ───────────────────────────────────────────────────────── */
  const jumpTo = (coords: [number, number], zoom: number) => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(coords, zoom, { duration: 1.2 });
  };

  const critCount = incidents.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length;
  const highCount = incidents.filter((i) => i.severity === 'high' && i.status !== 'resolved').length;
  const activeCount = incidents.filter((i) => i.status !== 'resolved').length;

  return (
    <div className="relative w-full h-full min-h-[500px] select-none overflow-hidden bg-[#e5ede3]">
      {/* ── Leaflet Container ── */}
      <div ref={containerRef} className="w-full h-full absolute inset-0 z-0" tabIndex={0} />

      {/* ── Top Floating Navigation & Preset Jumper ── */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] flex flex-wrap items-center gap-2 max-w-[95%]">
        {/* Preset quick jump */}
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-full border border-[#e4bebc]/60 shadow-lg">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5b403f] px-2.5 hidden sm:inline">
            📍 Jump To:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => jumpTo(p.coords, p.zoom)}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold text-[#161d16] hover:bg-[#edf6ea] hover:text-[#2b6485] transition-all cursor-pointer"
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-full border border-[#e4bebc]/60 shadow-lg">
          {[
            { id: 'all', label: 'All Incidents', icon: 'apps' },
            { id: 'critical', label: 'Critical', icon: 'emergency', color: 'text-[#E63946]' },
            { id: 'high', label: 'High', icon: 'warning', color: 'text-[#F59E0B]' },
            { id: 'active', label: 'Active', icon: 'pending_actions' },
            { id: 'resolved', label: 'Resolved', icon: 'check_circle', color: 'text-[#3FB950]' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id as Filter)}
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                filter === item.id ? 'bg-[#2b6485] text-white shadow-xs' : 'text-[#5b403f] hover:bg-[#edf6ea]'
              }`}
            >
              <span className={`material-symbols-outlined text-[14px] ${filter === item.id ? 'text-white' : item.color || ''}`}>
                {item.icon}
              </span>
              <span className="hidden md:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Top Left: GridPulse M2 Telemetry HUD ── */}
      <div className="absolute top-3 left-3 z-[1000] hidden sm:flex flex-col gap-2 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-[#e4bebc]/60 shadow-lg min-w-[170px]">
        <div className="flex items-center justify-between border-b border-[#e2ebdf] pb-2">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="SafeGrid" className="h-4 w-4 object-contain" />
            <span className="font-extrabold text-xs text-[#161d16]">GridPulse M2</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="Engine Live" />
        </div>

        <div className="flex flex-col gap-1 text-[11px] font-mono">
          <div className="flex items-center justify-between text-[#b7102a] font-bold">
            <span>Critical (500m push)</span>
            <span className="bg-[#ffdad8] px-1.5 py-0.5 rounded-md">{critCount}</span>
          </div>
          <div className="flex items-center justify-between text-[#92400e] font-bold">
            <span>High Urgency</span>
            <span className="bg-[#fef3c7] px-1.5 py-0.5 rounded-md">{highCount}</span>
          </div>
          <div className="flex items-center justify-between text-[#2b6485] font-bold">
            <span>Total Active</span>
            <span className="bg-[#edf6ea] px-1.5 py-0.5 rounded-md">{activeCount}</span>
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#e2ebdf]">
          <button
            onClick={() => setShowZones((v) => !v)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
              showZones ? 'bg-[#edf6ea] border-[#2b6485] text-[#2b6485]' : 'bg-[#f3f4f6] text-[#6b7280] border-gray-200'
            }`}
          >
            Zones {showZones ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setShowGeofences((v) => !v)}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
              showGeofences ? 'bg-[#ffdad8] border-[#b7102a] text-[#b7102a]' : 'bg-[#f3f4f6] text-[#6b7280] border-gray-200'
            }`}
          >
            500m {showGeofences ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* ── Top Right: Basemap Layer Switcher ── */}
      <div className="absolute top-14 right-3 z-[1000] flex flex-col gap-1 bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-[#e4bebc]/60 shadow-lg">
        <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#5b403f] px-1 mb-0.5">
          Map Style
        </span>
        {(Object.keys(TILE_LAYERS) as TileLayerId[]).map((layerKey) => (
          <button
            key={layerKey}
            onClick={() => switchTileLayer(layerKey)}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
              activeTile === layerKey ? 'bg-[#2b6485] text-white shadow-xs' : 'text-[#161d16] hover:bg-[#edf6ea]'
            }`}
          >
            <span>{TILE_LAYERS[layerKey].name}</span>
            {activeTile === layerKey && <span className="text-[10px]">✓</span>}
          </button>
        ))}
      </div>

      {/* ── Bottom Left: Coordinates & Distance Inspector Overlay ── */}
      {inspectPoint && (
        <div className="absolute bottom-16 left-3 z-[1000] bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-[#e4bebc]/60 shadow-lg max-w-[240px] text-xs">
          <div className="flex items-center justify-between pb-1 border-b border-[#e2ebdf] mb-1.5">
            <span className="font-bold text-[10px] uppercase text-[#2b6485] flex items-center gap-1">
              <span className="material-symbols-outlined text-[13px]">pin_drop</span> Map Inspector
            </span>
            <button onClick={() => setInspectPoint(null)} className="text-[#5b403f] hover:text-[#b7102a] text-sm">
              ✕
            </button>
          </div>
          <p className="font-mono text-[10px] text-[#161d16]">
            {inspectPoint.lat.toFixed(5)}°N, {inspectPoint.lng.toFixed(5)}°E
          </p>
          <p className="text-[11px] font-semibold text-[#5b403f] mt-1">
            Distance to Campus Core: <span className="text-[#b7102a] font-bold">{inspectPoint.distToKiit} m</span>
          </p>
        </div>
      )}

      {/* ── Slide-in Detail Drawer for Selected Incident ── */}
      {selected && (
        <div className="absolute top-3 right-3 bottom-3 z-[1100] w-84 sm:w-96 bg-white rounded-3xl border border-[#e4bebc] shadow-2xl p-5 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
          <div>
            <div className="flex items-start justify-between pb-3 border-b border-[#e2ebdf]">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{CATEGORY_ICONS[selected.category]}</span>
                <div>
                  <h3 className="font-extrabold text-sm text-[#161d16]">{CATEGORY_LABELS[selected.category]}</h3>
                  <p className="text-[10px] text-[#5b403f] font-mono">
                    {selected.campusZone ? ZONE_LABELS[selected.campusZone] : 'Campus Vicinity'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1 text-[#5b403f] hover:text-[#b7102a] rounded-full hover:bg-[#ffdad8]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex items-center gap-2 my-3">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  selected.severity === 'critical'
                    ? 'bg-[#ffdad8] text-[#b7102a]'
                    : selected.severity === 'high'
                    ? 'bg-[#fef3c7] text-[#92400e]'
                    : 'bg-[#edf6ea] text-[#2b6485]'
                }`}
              >
                {selected.severity} ({selected.severityScore}%)
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  selected.status === 'resolved'
                    ? 'bg-[#dcfce7] text-[#166534]'
                    : selected.status === 'dispatched'
                    ? 'bg-[#dbeafe] text-[#1e40af]'
                    : 'bg-[#f3f4f6] text-[#374151]'
                }`}
              >
                {selected.status}
              </span>
              <span className="text-[10px] font-mono text-[#5b403f] ml-auto">#{selected.id}</span>
            </div>

            <div className="bg-[#f3fcf0] p-3 rounded-xl border border-[#dce5d9] mb-3">
              <span className="text-[9px] font-mono font-extrabold uppercase tracking-wider text-[#5b403f] block mb-1">
                Dispatch Intelligence
              </span>
              <p className="text-xs text-[#161d16] leading-relaxed">{selected.description}</p>
            </div>

            {selected.severity === 'critical' && selected.status !== 'resolved' && (
              <div className="bg-[#ffdad8] border border-[#f0b3b3] rounded-xl p-3 mb-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="material-symbols-outlined text-[#b7102a] text-[15px] animate-pulse">cell_tower</span>
                  <span className="text-[10px] font-extrabold text-[#b7102a] uppercase">500m Push Broadcast Active</span>
                </div>
                <p className="text-[10px] text-[#b7102a]">
                  Automated geofence proximity dispatch active for student &amp; faculty devices.
                </p>
              </div>
            )}

            {selected.photoUrl && (
              <div className="mb-3">
                <span className="text-[9px] font-mono font-extrabold uppercase tracking-wider text-[#5b403f] block mb-1">
                  GridVault Evidence
                </span>
                <img
                  src={selected.photoUrl}
                  alt="Incident Photo"
                  className="rounded-xl w-full h-28 object-cover border border-[#dce5d9]"
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#e2ebdf] flex flex-col gap-2">
            {showClaimButton && selected.status === 'received' && (
              <button
                onClick={() => {
                  onClaimIncident?.(selected.id);
                  setSelected(null);
                }}
                className="w-full bg-[#b7102a] hover:bg-[#E63946] text-white py-2.5 rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">security</span>
                Claim &amp; Dispatch Responder
              </button>
            )}
            {selected.location && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selected.location.lat},${selected.location.lng}`}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#e7f0e5] hover:bg-[#dce5d9] text-[#161d16] py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <span className="material-symbols-outlined text-[16px]">navigation</span>
                Navigate via Google Maps
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
