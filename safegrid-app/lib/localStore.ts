// SafeGrid — Unified In-Memory & LocalStorage Reactive Store + Firestore Bridge
import {
  IncidentRecord, IncidentSubmission, IncidentStatus,
  Severity, AlertRecord, HotspotCell, AnalyticsReport, StatusAPIResponse,
  CAMPUS_CENTER
} from './types';
import { computeSeverityScore, scoreToSeverity, getSLAOffsetMs } from './modules/intake';

const SEED_INCIDENTS: IncidentRecord[] = [
  {
    id: 'inc-001',
    category: 'fire',
    severity: 'critical',
    severityScore: 95,
    status: 'dispatched',
    description: 'Smoke visible from 3rd floor chemistry lab in Academic Block A. Emergency alarms active.',
    campusZone: 'academic_block_a',
    location: { lat: 20.3559, lng: 85.8182 },
    isAnonymous: false,
    reporterId: 'usr-reporter-1',
    createdAt: new Date(Date.now() - 8 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: 'Officer Dave (Security)',
    escalationLevel: 0,
    viewedBy: ['Officer Dave:2026-08-21T17:15:00.000Z'],
    slaDeadline: new Date(Date.now() - 8 * 60 * 1000 + 15 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 100,
    photoUrl: '/a_close_up_high_quality_photograph_of_a_burnt_electrical_fuse_box_with_charred_screen.png',
  },
  {
    id: 'inc-002',
    category: 'medical',
    severity: 'high',
    severityScore: 80,
    status: 'received',
    description: 'Student collapsed near North Hostel entrance, unconscious and shallow breathing. First aid requested.',
    campusZone: 'north_hostel',
    location: { lat: 20.3526, lng: 85.8189 },
    isAnonymous: false,
    reporterId: 'usr-reporter-2',
    createdAt: new Date(Date.now() - 3 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: null,
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 3 * 60 * 1000 + 30 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 95,
    photoUrl: null,
  },
  {
    id: 'inc-003',
    category: 'medical',
    severity: 'critical',
    severityScore: 100,
    status: 'received',
    description: 'Athlete collapsed on sports track, suspected cardiac event. AED dispatched.',
    campusZone: 'sports_complex',
    location: { lat: 20.3582, lng: 85.8194 },
    isAnonymous: false,
    reporterId: 'usr-reporter-3',
    createdAt: new Date(Date.now() - 1 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: null,
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 1 * 60 * 1000 + 15 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 100,
    photoUrl: null,
  },
  {
    id: 'inc-004',
    category: 'unsafe_area',
    severity: 'high',
    severityScore: 70,
    status: 'dispatched',
    description: 'Unauthorized individual trespassing near Main Gate checkpoint refusing inspection.',
    campusZone: 'main_gate',
    location: { lat: 20.3587, lng: 85.8164 },
    isAnonymous: false,
    reporterId: 'usr-reporter-4',
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: 'Patrol Unit 3',
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 15 * 60 * 1000 + 30 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 88,
    photoUrl: null,
  },
  {
    id: 'inc-005',
    category: 'harassment',
    severity: 'medium',
    severityScore: 60,
    status: 'received',
    description: 'Student being stalked along the perimeter path near South Hostel. Seeking escort.',
    campusZone: 'south_hostel',
    location: { lat: 20.3567, lng: 85.8169 },
    isAnonymous: true,
    reporterId: null,
    createdAt: new Date(Date.now() - 25 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: null,
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 25 * 60 * 1000 + 60 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: null,
    photoUrl: null,
  },
  {
    id: 'inc-006',
    category: 'infrastructure',
    severity: 'low',
    severityScore: 30,
    status: 'received',
    description: 'Heavy water pipe leakage in Central Library B2 basement near electrical risers.',
    campusZone: 'library',
    location: { lat: 20.3552, lng: 85.8162 },
    isAnonymous: false,
    reporterId: 'usr-reporter-5',
    createdAt: new Date(Date.now() - 45 * 60 * 1000),
    resolvedAt: null,
    resolutionNote: null,
    assignedResponderId: null,
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 45 * 60 * 1000 + 240 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 92,
    photoUrl: null,
  },
  {
    id: 'inc-007',
    category: 'harassment',
    severity: 'medium',
    severityScore: 60,
    status: 'resolved',
    description: 'Dispute in Central Library reading hall settled by security team.',
    campusZone: 'library',
    location: { lat: 20.3550, lng: 85.8160 },
    isAnonymous: true,
    reporterId: null,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 90 * 60 * 1000),
    resolutionNote: 'De-escalated by floor warden. Students advised and returned to studies.',
    assignedResponderId: 'Officer Dave (Security)',
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 2 * 60 * 60 * 1000 + 60 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 85,
    photoUrl: null,
  },
  {
    id: 'inc-008',
    category: 'medical',
    severity: 'critical',
    severityScore: 90,
    status: 'resolved',
    description: 'Severe asthma attack at Admin Building meeting hall. Paramedic arrived.',
    campusZone: 'admin_block',
    location: { lat: 20.3537, lng: 85.8166 },
    isAnonymous: false,
    reporterId: 'usr-reporter-6',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    resolvedAt: new Date(Date.now() - 2.5 * 60 * 60 * 1000),
    resolutionNote: 'Nebulizer administered. Student rested and cleared by campus clinic.',
    assignedResponderId: 'Campus Medic Unit',
    escalationLevel: 0,
    viewedBy: [],
    slaDeadline: new Date(Date.now() - 3 * 60 * 60 * 1000 + 15 * 60 * 1000),
    slaBreached: false,
    reporterTrustScoreAtSubmission: 100,
    photoUrl: null,
  },
];

class SafeGridStore {
  private incidents: IncidentRecord[] = [];
  private listeners: Set<() => void> = new Set();
  private alerts: AlertRecord[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('safegrid_incidents');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          this.incidents = parsed.map((i: any) => ({
            ...i,
            createdAt: new Date(i.createdAt),
            resolvedAt: i.resolvedAt ? new Date(i.resolvedAt) : null,
            slaDeadline: i.slaDeadline ? new Date(i.slaDeadline) : null,
          }));
        } catch {
          this.incidents = [...SEED_INCIDENTS];
        }
      } else {
        this.incidents = [...SEED_INCIDENTS];
        this.save();
      }
    } else {
      this.incidents = [...SEED_INCIDENTS];
    }
  }

  private save() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('safegrid_incidents', JSON.stringify(this.incidents));
    }
    this.notify();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getAll(): IncidentRecord[] {
    return [...this.incidents];
  }

  public getById(id: string): IncidentRecord | undefined {
    return this.incidents.find((i) => i.id === id);
  }

  public add(submission: IncidentSubmission): IncidentRecord {
    const score = computeSeverityScore(submission.category, submission.description);
    const severity = scoreToSeverity(score);
    const now = new Date();
    const slaDeadline = new Date(now.getTime() + getSLAOffsetMs(severity));

    const newRecord: IncidentRecord = {
      id: `inc-${Date.now().toString().slice(-6)}`,
      category: submission.category,
      description: submission.description,
      photoUrl: submission.photoUrl || null,
      location: submission.location || {
        lat: CAMPUS_CENTER.lat + (Math.random() - 0.5) * 0.005,
        lng: CAMPUS_CENTER.lng + (Math.random() - 0.5) * 0.005,
      },
      campusZone: submission.campusZone || 'academic_block_a',
      isAnonymous: submission.isAnonymous,
      reporterId: submission.isAnonymous ? null : (submission.reporterId || 'student_reporter'),
      severity,
      severityScore: score,
      status: 'received',
      createdAt: now,
      resolvedAt: null,
      resolutionNote: null,
      assignedResponderId: null,
      escalationLevel: 0,
      viewedBy: [],
      slaDeadline,
      slaBreached: false,
      reporterTrustScoreAtSubmission: 100,
    };

    this.incidents.unshift(newRecord);
    this.save();
    return newRecord;
  }

  public claim(id: string, responderId: string): void {
    const item = this.incidents.find((i) => i.id === id);
    if (item) {
      item.assignedResponderId = responderId;
      item.status = 'dispatched';
      this.save();
    }
  }

  public updateStatus(id: string, status: IncidentStatus, note?: string): void {
    const item = this.incidents.find((i) => i.id === id);
    if (item) {
      item.status = status;
      if (status === 'resolved') {
        item.resolvedAt = new Date();
        item.resolutionNote = note || 'Resolved by responder';
      }
      this.save();
    }
  }

  public logPhotoAccess(id: string, uid: string): void {
    const item = this.incidents.find((i) => i.id === id);
    if (item) {
      const entry = `${uid}:${new Date().toISOString()}`;
      if (!item.viewedBy.includes(entry)) {
        item.viewedBy.push(entry);
        this.save();
      }
    }
  }

  public getStatusSummary(): StatusAPIResponse {
    const active = this.incidents.filter((i) => i.status !== 'resolved' && i.status !== 'false_report');
    const activeCritical = active.filter((i) => i.severity === 'critical').length;
    const activeHigh = active.filter((i) => i.severity === 'high').length;
    const activeMedium = active.filter((i) => i.severity === 'medium').length;
    const activeLow = active.filter((i) => i.severity === 'low').length;

    let campusStatus: 'calm' | 'elevated' | 'critical' = 'calm';
    if (activeCritical > 0) campusStatus = 'critical';
    else if (activeHigh >= 2 || activeMedium >= 4) campusStatus = 'elevated';

    return {
      activeCritical,
      activeHigh,
      activeMedium,
      activeLow,
      totalActive: active.length,
      campusStatus,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  }
}

export const safeGridStore = new SafeGridStore();
