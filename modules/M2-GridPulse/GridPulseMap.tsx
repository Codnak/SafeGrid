'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapIncidentPin, AlertRecord, LatLng, Severity, GeofenceZone, TileLayerId } from './types';

export const KIIT_CENTER: [number, number] = [20.3547, 85.8174];

export const DEFAULT_ZONES: GeofenceZone[] = [
  {
    id: 'kiit_core',
    label: 'KIIT Campus Core',
    color: '#2b6485',
    coords: [[20.3590, 85.8155], [20.3590, 85.8200], [20.3510, 85.8200], [20.3510, 85.8155]],
    desc: 'Main academic faculties, campus labs & Central Library',
  },
  {
    id: 'academic',
    label: 'Academic Zone (Block A/B)',
    color: '#b7102a',
    coords: [[20.3565, 85.8165], [20.3565, 85.8195], [20.3535, 85.8195], [20.3535, 85.8165]],
    desc: 'Lecture theaters, administration & IT facilities',
  },
  {
    id: 'hostel',
    label: 'Hostel & Residential Cluster',
    color: '#F59E0B',
    coords: [[20.3540, 85.8175], [20.3540, 85.8205], [20.3510, 85.8205], [20.3510, 85.8175]],
    desc: 'North/South student residence towers & mess',
  },
  {
    id: 'patia',
    label: 'Patia Perimeter',
    color: '#64748B',
    coords: [[20.3620, 85.8100], [20.3620, 85.8160], [20.3570, 85.8160], [20.3570, 85.8100]],
    desc: 'Commercial junction, perimeter gates & transit stops',
  },
  {
    id: 'chand',
    label: 'Chandrasekharpur Sector',
    color: '#3B82F6',
    coords: [[20.3500, 85.8090], [20.3500, 85.8155], [20.3450, 85.8155], [20.3450, 85.8090]],
    desc: 'Access corridor connecting toward Cuttack / Nandankanan Road',
  },
];

export const TILE_LAYERS: Record<TileLayerId, { name: string; url: string; subdomains?: string; maxZoom: number; attribution: string }> = {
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
  high: '#F59E0B',
  medium: '#FBBF24',
  low: '#64748B',
};

const CATEGORY_EMOJIS: Record<string, string> = {
  medical: '🚑',
  fire: '🔥',
  harassment: '⚠️',
  unsafe_area: '🚧',
  infrastructure: '🔧',
  other: '📋',
};

export interface GridPulseMapProps {
  incidents: MapIncidentPin[];
  userLocation?: LatLng | null;
  onSelectIncident?: (incident: MapIncidentPin) => void;
  onClaimIncident?: (id: string) => void;
  zones?: GeofenceZone[];
  initialCenter?: [number, number];
  initialZoom?: number;
  showControls?: boolean;
}

export default function GridPulseMap({
  incidents,
  userLocation,
  onSelectIncident,
  onClaimIncident,
  zones = DEFAULT_ZONES,
  initialCenter = KIIT_CENTER,
  initialZoom = 15,
  showControls = true,
}: GridPulseMapProps) {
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

  const [selected, setSelected] = useState<MapIncidentPin | null>(null);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'active' | 'resolved'>('all');
  const [activeTile, setActiveTile] = useState<TileLayerId>('osm');
  const [showZones, setShowZones] = useState(true);
  const [showGeofences, setShowGeofences] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  // Initialize Leaflet
  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current || mapInstanceRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 10,
      maxZoom: 19,
      zoomControl: false,
      scrollWheelZoom: true,
      touchZoom: true,
      dragging: true,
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

    setTimeout(() => map.invalidateSize(), 200);
    setMapReady(true);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [initialCenter, initialZoom]);

  // Switch Tile Layer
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

  // Render Zones
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const L = require('leaflet');
    const map = mapInstanceRef.current;

    zoneLayersRef.current.forEach((l) => map.removeLayer(l));
    zoneLayersRef.current = [];

    if (!showZones) return;

    zones.forEach((zone) => {
      const poly = L.polygon(zone.coords, {
        color: zone.color,
        weight: 2,
        opacity: 0.8,
        fillColor: zone.color,
        fillOpacity: 0.09,
        dashArray: '6, 5',
      }).addTo(map);

      poly.bindPopup(`<b>${zone.label}</b><br/>${zone.desc || 'Geofenced Campus Zone'}`);
      zoneLayersRef.current.push(poly);
    });
  }, [mapReady, showZones, zones]);

  // Render Markers & 500m Rings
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

    for (const [id, markerObj] of markersMapRef.current.entries()) {
      if (!activeIds.has(id)) {
        if (markerObj.subLayers) markerObj.subLayers.forEach((sl: any) => map.removeLayer(sl));
        map.removeLayer(markerObj.marker);
        markersMapRef.current.delete(id);
      }
    }

    filtered.forEach((inc) => {
      const { lat, lng } = inc.location;
      const isCritical = inc.severity === 'critical';
      const isResolved = inc.status === 'resolved';
      const color = isResolved ? '#3FB950' : SEV_COLOR[inc.severity] || '#E63946';
      const size = isCritical ? 34 : 28;

      const icon = L.divIcon({
        html: `
          <div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:#fff;font-size:${size * 0.45}px;">
            ${isResolved ? '✓' : CATEGORY_EMOJIS[inc.category] || '⚠️'}
          </div>
        `,
        className: '',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      if (markersMapRef.current.has(inc.id)) {
        markersMapRef.current.get(inc.id).marker.setLatLng([lat, lng]);
      } else {
        const marker = L.marker([lat, lng], { icon, zIndexOffset: isCritical ? 1000 : 500 });
        const subLayers: any[] = [];

        if (isCritical && !isResolved && showGeofences) {
          const ring = L.circle([lat, lng], {
            radius: 500,
            color: '#E63946',
            weight: 1.5,
            opacity: 0.45,
            fillColor: '#E63946',
            fillOpacity: 0.05,
            dashArray: '6, 6',
          }).addTo(map);
          subLayers.push(ring);
        }

        marker.bindPopup(`
          <div style="font-family:sans-serif;padding:4px;">
            <b>${inc.category.toUpperCase()} (${inc.severity})</b>
            <p style="margin:4px 0;font-size:12px;">${inc.description}</p>
            <span style="font-size:10px;color:#666;">Status: ${inc.status}</span>
          </div>
        `);

        marker.on('click', () => {
          setSelected(inc);
          onSelectIncident?.(inc);
        });

        marker.addTo(map);
        markersMapRef.current.set(inc.id, { marker, subLayers });
      }
    });
  }, [incidents, mapReady, filter, showGeofences, onSelectIncident]);

  return (
    <div className="relative w-full h-full min-h-[400px] overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      {showControls && (
        <div className="absolute top-3 left-3 z-[1000] flex gap-1 bg-white/90 p-1.5 rounded-full shadow-md">
          {(['all', 'critical', 'high', 'active', 'resolved'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase transition-all ${
                filter === f ? 'bg-[#2b6485] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
