'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import { IncidentRecord, Severity, CATEGORY_ICONS, CATEGORY_LABELS, ZONE_LABELS } from '../lib/types';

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
    attribution: '&copy; Esri, Maxar',
  },
};

const SEV_COLOR: Record<Severity, string> = {
  critical: '#c8102e',
  high:     '#d97706',
  medium:   '#2b6cb0',
  low:      '#16a34a',
};

/* ─── Campus Zones ───────────────────────────────────────────────────────────── */
const ZONES = [
  {
    id: 'kiit_core',
    label: 'KIIT Campus Core',
    color: '#1d6e7e',
    coords: [[20.3590, 85.8155], [20.3590, 85.8200], [20.3510, 85.8200], [20.3510, 85.8155]] as [number, number][],
    desc: 'Main academic faculties, campus labs & Central Library',
  },
  {
    id: 'academic',
    label: 'Academic Zone (Block A/B)',
    color: '#c8102e',
    coords: [[20.3565, 85.8165], [20.3565, 85.8195], [20.3535, 85.8195], [20.3535, 85.8165]] as [number, number][],
    desc: 'Lecture theaters, administration & IT facilities',
  },
  {
    id: 'hostel',
    label: 'Hostel & Residential Cluster',
    color: '#d97706',
    coords: [[20.3540, 85.8175], [20.3540, 85.8205], [20.3510, 85.8205], [20.3510, 85.8175]] as [number, number][],
    desc: 'North/South student residence towers & mess',
  },
  {
    id: 'patia',
    label: 'Patia Perimeter',
    color: '#4a5568',
    coords: [[20.3620, 85.8100], [20.3620, 85.8160], [20.3570, 85.8160], [20.3570, 85.8100]] as [number, number][],
    desc: 'Commercial junction, perimeter gates & transit stops',
  },
  {
    id: 'chand',
    label: 'Chandrasekharpur Sector',
    color: '#2563eb',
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
  onLocateUser?: () => void;
  isLocating?: boolean;
}
type Filter = 'all' | 'critical' | 'high' | 'active' | 'resolved';

export default function IncidentMap({
  incidents,
  userLocation,
  onClaimIncident,
  showClaimButton,
  onLocateUser,
  isLocating,
}: Props) {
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
    if (typeof window === 'undefined' || !containerRef.current) return;
    if (mapInstanceRef.current) return;

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');

    if ((containerRef.current as any)._leaflet_id) {
      delete (containerRef.current as any)._leaflet_id;
    }

    if (!document.getElementById('gridpulse-custom-styles')) {
      const style = document.createElement('style');
      style.id = 'gridpulse-custom-styles';
      style.textContent = `
        @keyframes pulse-critical-ring {
          0%   { transform: scale(0.95); opacity: 0.9; box-shadow: 0 0 0 0 rgba(200, 16, 46, 0.7); }
          50%  { transform: scale(1.08); opacity: 1; box-shadow: 0 0 0 16px rgba(200, 16, 46, 0); }
          100% { transform: scale(0.95); opacity: 0.9; box-shadow: 0 0 0 0 rgba(200, 16, 46, 0); }
        }
        @keyframes pulse-high-ring {
          0%   { transform: scale(0.98); box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.6); }
          70%  { transform: scale(1.05); box-shadow: 0 0 0 12px rgba(217, 119, 6, 0); }
          100% { transform: scale(0.98); box-shadow: 0 0 0 0 rgba(217, 119, 6, 0); }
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
          background: #e8edf3 !important;
          cursor: crosshair;
        }
        .gp-popup .leaflet-popup-content-wrapper {
          background: #ffffff !important;
          color: #0f2044 !important;
          border-radius: 12px !important;
          box-shadow: 0 10px 30px rgba(15,32,68,0.18) !important;
          padding: 2px !important;
          border: 1px solid #d8e0ea !important;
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

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    const initialConfig = TILE_LAYERS.osm;
    const initialTile = L.tileLayer(initialConfig.url, {
      attribution: initialConfig.attribution,
      subdomains: initialConfig.subdomains || 'abc',
      maxZoom: initialConfig.maxZoom,
      crossOrigin: true,
    }).addTo(map);

    currentTileLayerRef.current = initialTile;
    mapInstanceRef.current = map;

    map.on('click', (e: any) => {
      if (!e.latlng) return;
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
        try {
          map.removeLayer(inspectMarkerRef.current);
        } catch (err) {}
      }

      const inspectIcon = L.divIcon({
        html: `
          <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
            <div style="position:absolute;inset:-6px;border-radius:50%;background:rgba(29,110,126,0.25);animation:pulse-high-ring 1.8s infinite;"></div>
            <div style="width:14px;height:14px;border-radius:50%;background:#1d6e7e;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
          </div>
        `,
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const mark = L.marker([lat, lng], { icon: inspectIcon, zIndexOffset: 800 }).addTo(map);
      inspectMarkerRef.current = mark;
    });

    setMapReady(true);

    const resizeTimer = setTimeout(() => {
      if (mapInstanceRef.current && (mapInstanceRef.current as any)._mapPane) {
        try {
          mapInstanceRef.current.invalidateSize();
        } catch (err) {}
      }
    }, 200);

    const handleResize = () => {
      if (mapInstanceRef.current && (mapInstanceRef.current as any)._mapPane) {
        try {
          mapInstanceRef.current.invalidateSize();
        } catch (err) {}
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      setMapReady(false);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch (err) {}
        mapInstanceRef.current = null;
      }
      if (containerRef.current) {
        delete (containerRef.current as any)._leaflet_id;
      }
    };
  }, []);

  /* ── 2. Switch Tile Layer dynamically ───────────────────────────────────── */
  const switchTileLayer = useCallback((layerId: TileLayerId) => {
    if (!mapInstanceRef.current || !(mapInstanceRef.current as any)._mapPane) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    if (currentTileLayerRef.current) {
      try {
        map.removeLayer(currentTileLayerRef.current);
      } catch (err) {}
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
    if (!mapReady || !mapInstanceRef.current || !(mapInstanceRef.current as any)._mapPane) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    zoneLayersRef.current.forEach((l) => {
      try { map.removeLayer(l); } catch (err) {}
    });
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

      const lats = zone.coords.map((c) => c[0]);
      const lngs = zone.coords.map((c) => c[1]);
      const cLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const cLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;

      const labelMarker = L.marker([cLat, cLng], {
        icon: L.divIcon({
          html: `
            <div style="background:rgba(255,255,255,0.92);backdrop-filter:blur(4px);border:1px solid ${zone.color}60;color:${zone.color};padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;white-space:nowrap;box-shadow:0 2px 6px rgba(15,32,68,0.1);pointer-events:none;">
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

      poly.on('mouseover', () => {
        poly.setStyle({ fillOpacity: 0.25, weight: 3 });
      });
      poly.on('mouseout', () => {
        poly.setStyle({ fillOpacity: zone.id === 'kiit_core' ? 0.08 : 0.11, weight: zone.id === 'kiit_core' ? 2.5 : 1.8 });
      });
      poly.bindPopup(`
        <div style="padding:8px 4px;font-family:Inter,sans-serif;">
          <h4 style="font-weight:800;font-size:13px;color:#0f2044;margin-bottom:3px;">${zone.label}</h4>
          <p style="font-size:11px;color:#4a5568;margin-bottom:6px;">${zone.desc}</p>
          <div style="font-size:10px;font-family:monospace;color:#1d6e7e;background:#e0f7fa;padding:4px 8px;border-radius:6px;">
            Geofence active &bull; Auto-route priority
          </div>
        </div>
      `, { className: 'gp-popup' });

      zoneLayersRef.current.push(poly, labelMarker);
    });
  }, [mapReady, showZones]);

  /* ── 4. Render Animated Incident Pins & 500m Geofence Radii ──────────────── */
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !(mapInstanceRef.current as any)._mapPane) return;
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

    for (const [id, markerObj] of markersMapRef.current.entries()) {
      if (!activeIds.has(id)) {
        if (markerObj.subLayers) {
          markerObj.subLayers.forEach((sl: any) => {
            try { map.removeLayer(sl); } catch (err) {}
          });
        }
        try { map.removeLayer(markerObj.marker); } catch (err) {}
        markersMapRef.current.delete(id);
      }
    }

    filtered.forEach((inc) => {
      if (!inc.location) return;
      const { lat, lng } = inc.location;
      const isCritical = inc.severity === 'critical';
      const isHigh = inc.severity === 'high';
      const isResolved = inc.status === 'resolved';
      const color = isResolved ? '#16a34a' : SEV_COLOR[inc.severity] || '#c8102e';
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
              box-shadow:0 3px 12px rgba(15,32,68,0.35);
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
                ? `<div style="position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);background:#c8102e;color:#ffffff;font-size:8px;font-weight:900;padding:1px 4px;border-radius:99px;letter-spacing:0.04em;text-transform:uppercase;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.3);">500m</div>`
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

        if (isCritical && !isResolved && showGeofences) {
          const geofenceCircle = L.circle([lat, lng], {
            radius: 500,
            color: '#c8102e',
            weight: 1.5,
            opacity: 0.5,
            fillColor: '#c8102e',
            fillOpacity: 0.05,
            dashArray: '8, 6',
            interactive: false,
            className: 'geofence-dashed-ring',
          }).addTo(map);

          const innerPulse = L.circle([lat, lng], {
            radius: 80,
            color: '#c8102e',
            weight: 2,
            opacity: 0.7,
            fillColor: '#c8102e',
            fillOpacity: 0.15,
            interactive: false,
          }).addTo(map);

          subLayers.push(geofenceCircle, innerPulse);
        }

        marker.bindPopup(`
          <div style="padding:10px 8px;font-family:Inter,sans-serif;min-width:210px;">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              <span style="font-size:20px;">${CATEGORY_ICONS[inc.category]}</span>
              <div>
                <div style="font-weight:800;font-size:12px;color:#0f2044;">${CATEGORY_LABELS[inc.category]}</div>
                <div style="font-size:9px;color:#7a8aa0;font-family:monospace;">${ZONE_LABELS[inc.campusZone || 'academic_block_a']}</div>
              </div>
            </div>
            <p style="font-size:11px;color:#0f2044;line-height:1.4;margin-bottom:8px;">${inc.description.slice(0, 95)}...</p>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid #d8e0ea;padding-top:6px;">
              <span style="font-size:10px;font-weight:800;text-transform:uppercase;color:${color};">${inc.severity} (${inc.severityScore}%)</span>
              <span style="font-size:9px;font-family:monospace;color:#7a8aa0;">#${inc.id}</span>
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
    if (!mapReady || !mapInstanceRef.current || !(mapInstanceRef.current as any)._mapPane || !userLocation) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    if (userMarkerRef.current) {
      try { map.removeLayer(userMarkerRef.current); } catch (err) {}
    }

    const userIcon = L.divIcon({
      html: `
        <div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;inset:-8px;border-radius:50%;background:rgba(29,110,126,0.25);animation:pulse-high-ring 2s infinite;"></div>
          <div style="width:16px;height:16px;border-radius:50%;background:#1d6e7e;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(29,110,126,0.6);"></div>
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
    if (!mapInstanceRef.current || !(mapInstanceRef.current as any)._mapPane) return;
    try {
      mapInstanceRef.current.flyTo(coords, zoom, { duration: 1.2 });
    } catch (err) {}
  };

  const critCount = incidents.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length;
  const highCount = incidents.filter((i) => i.severity === 'high' && i.status !== 'resolved').length;
  const activeCount = incidents.filter((i) => i.status !== 'resolved').length;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '100%', userSelect: 'none', overflow: 'hidden' }}>
      {/* ── Leaflet Container ── */}
      <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', inset: 0, zIndex: 0 }} tabIndex={0} />

      {/* ── Top Floating Navigation & Preset Jumper ── */}
      <div style={{
        position: 'absolute', top: '14px', left: '50%', transform: 'translateX(-50%)',
        zIndex: 1000, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center',
        gap: '8px', maxWidth: '95%', pointerEvents: 'auto',
      }}>
        {/* Preset quick jump */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
          padding: '4px 8px', borderRadius: '99px', border: '1px solid #d8e0ea',
          boxShadow: '0 4px 12px rgba(15,32,68,0.1)',
        }}>
          <span style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#7a8aa0', padding: '0 6px' }}>
            📍 Jump:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => jumpTo(p.coords, p.zoom)}
              style={{
                padding: '4px 10px', borderRadius: '99px', fontSize: '11px',
                fontWeight: 700, color: '#0f2044', background: 'transparent',
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#e8edf3'; e.currentTarget.style.color = '#1d6e7e'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#0f2044'; }}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Filter Pills */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)',
          padding: '4px 8px', borderRadius: '99px', border: '1px solid #d8e0ea',
          boxShadow: '0 4px 12px rgba(15,32,68,0.1)',
        }}>
          {[
            { id: 'all', label: 'All Incidents', icon: 'apps' },
            { id: 'critical', label: 'Critical', icon: 'emergency', color: '#c8102e' },
            { id: 'high', label: 'High', icon: 'warning', color: '#d97706' },
            { id: 'active', label: 'Active', icon: 'pending_actions' },
            { id: 'resolved', label: 'Resolved', icon: 'check_circle', color: '#16a34a' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id as Filter)}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '4px 12px', borderRadius: '99px', fontSize: '11px',
                fontWeight: 700, cursor: 'pointer', border: 'none',
                background: filter === item.id ? '#0f2044' : 'transparent',
                color: filter === item.id ? '#ffffff' : (item.color || '#4a5568'),
                boxShadow: filter === item.id ? '0 2px 6px rgba(15,32,68,0.2)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Top Left: GridPulse M2 Telemetry HUD ── */}
      <div style={{
        position: 'absolute', top: '14px', left: '14px', zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: '8px',
        background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(8px)',
        padding: '14px', borderRadius: '14px', border: '1px solid #d8e0ea',
        boxShadow: '0 4px 14px rgba(15,32,68,0.1)', minWidth: '180px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #d8e0ea', paddingBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '15px' }}>🛰️</span>
            <span style={{ fontWeight: 800, fontSize: '12px', color: '#0f2044' }}>GridPulse M2</span>
          </div>
          <span className="status-dot live" />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', fontFamily: 'monospace' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#c8102e', fontWeight: 700 }}>
            <span>Critical (500m)</span>
            <span style={{ background: '#fee2e2', padding: '1px 6px', borderRadius: '4px' }}>{critCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#d97706', fontWeight: 700 }}>
            <span>High Urgency</span>
            <span style={{ background: '#fef3c7', padding: '1px 6px', borderRadius: '4px' }}>{highCount}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#1d6e7e', fontWeight: 700 }}>
            <span>Total Active</span>
            <span style={{ background: '#e0f7fa', padding: '1px 6px', borderRadius: '4px' }}>{activeCount}</span>
          </div>
        </div>

        {/* Toggles */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', paddingTop: '6px', borderTop: '1px solid #d8e0ea' }}>
          <button
            onClick={() => setShowZones((v) => !v)}
            style={{
              padding: '4px 6px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
              border: showZones ? '1px solid #1d6e7e' : '1px solid #d8e0ea',
              background: showZones ? '#e0f7fa' : '#f0f4f8',
              color: showZones ? '#1d6e7e' : '#7a8aa0', cursor: 'pointer',
            }}
          >
            Zones {showZones ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setShowGeofences((v) => !v)}
            style={{
              padding: '4px 6px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
              border: showGeofences ? '1px solid #c8102e' : '1px solid #d8e0ea',
              background: showGeofences ? '#fee2e2' : '#f0f4f8',
              color: showGeofences ? '#c8102e' : '#7a8aa0', cursor: 'pointer',
            }}
          >
            500m {showGeofences ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* ── Top Right: Basemap Layer Switcher ── */}
      <div style={{
        position: 'absolute', top: '14px', right: '14px', zIndex: 1000,
        display: 'flex', flexDirection: 'column', gap: '4px',
        background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(8px)',
        padding: '10px', borderRadius: '14px', border: '1px solid #d8e0ea',
        boxShadow: '0 4px 14px rgba(15,32,68,0.1)',
      }}>
        <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#7a8aa0', padding: '0 4px', marginBottom: '2px' }}>
          Map Style
        </span>
        {(Object.keys(TILE_LAYERS) as TileLayerId[]).map((layerKey) => (
          <button
            key={layerKey}
            onClick={() => switchTileLayer(layerKey)}
            style={{
              padding: '5px 10px', borderRadius: '8px', fontSize: '11px',
              fontWeight: 700, textAlign: 'left', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px',
              border: 'none',
              background: activeTile === layerKey ? '#0f2044' : 'transparent',
              color: activeTile === layerKey ? '#ffffff' : '#0f2044',
              transition: 'all 0.15s',
            }}
          >
            <span>{TILE_LAYERS[layerKey].name}</span>
            {activeTile === layerKey && <span style={{ fontSize: '10px' }}>✓</span>}
          </button>
        ))}
      </div>

      {/* ── Bottom Left: Coordinates & Distance Inspector Overlay ── */}
      {inspectPoint && (
        <div style={{
          position: 'absolute', bottom: '24px', left: '14px', zIndex: 1000,
          background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(8px)',
          padding: '12px 14px', borderRadius: '14px', border: '1px solid #d8e0ea',
          boxShadow: '0 4px 14px rgba(15,32,68,0.1)', maxWidth: '240px', fontSize: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #d8e0ea', paddingBottom: '4px', marginBottom: '6px' }}>
            <span style={{ fontWeight: 800, fontSize: '10px', textTransform: 'uppercase', color: '#1d6e7e', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>pin_drop</span> Map Inspector
            </span>
            <button onClick={() => setInspectPoint(null)} style={{ color: '#7a8aa0', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '14px' }}>
              ✕
            </button>
          </div>
          <p style={{ fontFamily: 'monospace', fontSize: '10px', color: '#0f2044', margin: 0 }}>
            {inspectPoint.lat.toFixed(5)}°N, {inspectPoint.lng.toFixed(5)}°E
          </p>
          <p style={{ fontSize: '11px', fontWeight: 600, color: '#4a5568', marginTop: '4px', marginBottom: 0 }}>
            Distance to Campus Core: <span style={{ color: '#c8102e', fontWeight: 800 }}>{inspectPoint.distToKiit} m</span>
          </p>
        </div>
      )}

      {/* ── Slide-in Detail Drawer for Selected Incident ── */}
      {selected && (
        <div style={{
          position: 'absolute', top: '14px', right: '14px', bottom: '14px', zIndex: 1100,
          width: '360px', background: '#ffffff', borderRadius: '20px',
          border: '1px solid #d8e0ea', boxShadow: '0 12px 36px rgba(15,32,68,0.2)',
          padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          overflowY: 'auto',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: '1px solid #d8e0ea', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '28px' }}>{CATEGORY_ICONS[selected.category]}</span>
                <div>
                  <h3 style={{ fontWeight: 800, fontSize: '14px', color: '#0f2044', margin: 0 }}>{CATEGORY_LABELS[selected.category]}</h3>
                  <p style={{ fontSize: '10px', color: '#7a8aa0', fontFamily: 'monospace', margin: '2px 0 0' }}>
                    {selected.campusZone ? ZONE_LABELS[selected.campusZone] : 'Campus Vicinity'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{ padding: '4px', color: '#7a8aa0', borderRadius: '50%', border: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '12px 0' }}>
              <span className={`badge badge-${selected.severity}`}>
                {selected.severity} ({selected.severityScore}%)
              </span>
              <span className={`badge badge-${selected.status === 'resolved' ? 'green' : selected.status === 'dispatched' ? 'teal' : 'high'}`}>
                {selected.status}
              </span>
              <span style={{ fontSize: '10px', fontFamily: 'monospace', color: '#7a8aa0', marginLeft: 'auto' }}>#{selected.id}</span>
            </div>

            <div style={{ background: '#f0f4f8', padding: '12px', borderRadius: '10px', border: '1px solid #d8e0ea', marginBottom: '12px' }}>
              <span style={{ fontSize: '9px', fontFamily: 'monospace', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#7a8aa0', display: 'block', marginBottom: '4px' }}>
                Dispatch Intelligence
              </span>
              <p style={{ fontSize: '12px', color: '#0f2044', lineHeight: 1.5, margin: 0 }}>{selected.description}</p>
            </div>

            {selected.severity === 'critical' && selected.status !== 'resolved' && (
              <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '10px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                  <span className="material-symbols-outlined" style={{ color: '#c8102e', fontSize: '15px' }}>cell_tower</span>
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#c8102e', textTransform: 'uppercase' }}>500m Push Broadcast Active</span>
                </div>
                <p style={{ fontSize: '10px', color: '#c8102e', margin: 0 }}>
                  Automated geofence proximity dispatch active for student &amp; faculty devices.
                </p>
              </div>
            )}

            {selected.photoUrl && (
              <div style={{ marginBottom: '12px' }}>
                <span style={{ fontSize: '9px', fontFamily: 'monospace', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#7a8aa0', display: 'block', marginBottom: '4px' }}>
                  GridVault Evidence
                </span>
                <img
                  src={selected.photoUrl}
                  alt="Incident Photo"
                  style={{ borderRadius: '10px', width: '100%', height: '110px', objectFit: 'cover', border: '1px solid #d8e0ea' }}
                />
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #d8e0ea', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {showClaimButton && selected.status === 'received' && (
              <button
                onClick={() => {
                  onClaimIncident?.(selected.id);
                  setSelected(null);
                }}
                className="btn btn-danger"
                style={{ width: '100%', padding: '10px', fontSize: '12px', borderRadius: '10px' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>security</span>
                Claim &amp; Dispatch Responder
              </button>
            )}
            {selected.location && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selected.location.lat},${selected.location.lng}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ width: '100%', padding: '9px', fontSize: '12px', borderRadius: '10px', color: '#0f2044' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>navigation</span>
                Navigate via Google Maps
              </a>
            )}
          </div>
        </div>
      )}

      {/* ── Locate Me Button ── */}
      {onLocateUser && (
        <button
          onClick={onLocateUser}
          disabled={isLocating}
          style={{
            position: 'absolute', bottom: '24px', right: '24px', zIndex: 1000,
            background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(8px)',
            border: '1px solid #d8e0ea', borderRadius: '12px', padding: '10px 16px',
            display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px',
            fontWeight: 700, color: '#1d6e7e', boxShadow: '0 4px 12px rgba(15,32,68,0.12)',
            cursor: 'pointer', opacity: isLocating ? 0.6 : 1,
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{isLocating ? 'refresh' : 'my_location'}</span>
          <span>{isLocating ? 'Locating...' : 'Locate Me'}</span>
        </button>
      )}
    </div>
  );
}
