/**
 * SafeGrid Module 2: GridPulse — Integration & Usage Example
 * ==========================================================
 * This example shows how to import and use the GridPulse module in
 * any web application, emergency operations dashboard, or GIS service.
 */

import {
  haversineDistanceMeters,
  pointInPolygon,
  resolveZone,
  buildAlert,
  shouldReceiveAlert,
  getAlertRecipients,
  KIIT_CAMPUS_BOUNDS,
  KIIT_CAMPUS_ZONES,
  MARKER_STYLES,
} from './index';
import { LatLng, MapIncidentPin } from './types';

console.log('=== SafeGrid GridPulse Engine Example ===\n');

// 1. Campus coordinates (KIIT University, Bhubaneswar)
const studentLocation: LatLng = { lat: 20.3547, lng: 85.8174 }; // KIIT Campus Center
const fireIncidentLocation: LatLng = { lat: 20.3559, lng: 85.8182 }; // Academic Block A

// 2. Compute Haversine distance
const distanceMeters = haversineDistanceMeters(studentLocation, fireIncidentLocation);
console.log(`📍 Distance from Student to Fire Incident: ${Math.round(distanceMeters)} meters`);

// 3. Resolve campus zone using Ray-Casting Point-in-Polygon
const zone = resolveZone(fireIncidentLocation, KIIT_CAMPUS_ZONES);
console.log(`🏢 Incident Zone Identified: ${zone ? zone.name : 'Unknown Campus Zone'}`);

// 4. Generate 500m geofenced alert broadcast
const alert = buildAlert('inc-001', fireIncidentLocation, 'critical', 500, 120);
console.log(`🚨 Broadcast Payload Generated:`, alert);

// 5. Test if student is in 500m alert radius
const studentReceivesAlert = shouldReceiveAlert(studentLocation, alert);
console.log(`📲 Student within 500m alert perimeter: ${studentReceivesAlert ? 'YES (Push Notification Sent)' : 'NO'}`);

// 6. Test multiple users
const mockUsers = [
  { uid: 'usr-1', name: 'Alice (Hostel 1)', location: { lat: 20.3530, lng: 85.8180 } },
  { uid: 'usr-2', name: 'Bob (Patia Station)', location: { lat: 20.3640, lng: 85.8100 } },
  { uid: 'usr-3', name: 'Charlie (Library)', location: { lat: 20.3550, lng: 85.8170 } },
];

const recipients = getAlertRecipients(mockUsers, alert);
console.log(`\n👥 Alert Broadcast Recipients (${recipients.length}/${mockUsers.length} in 500m range):`);
recipients.forEach((u) => console.log(`   - ${u.name} (Location: ${u.location.lat}, ${u.location.lng})`));

console.log('\n✅ GridPulse Module 2 test run finished successfully!');
