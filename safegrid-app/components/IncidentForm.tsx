'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import {
  IncidentCategory, CampusZone, CATEGORY_LABELS,
  ZONE_LABELS, Severity, CAMPUS_CENTER
} from '../lib/types';
import {
  computeSeverityScore, scoreToSeverity, submitIncident,
  subscribeToIncident, uploadPhoto
} from '../lib/modules/intake';
import { useAuth } from '../lib/auth';

const CATEGORIES: { id: IncidentCategory; label: string; icon: string }[] = [
  { id: 'medical', label: 'Medical Emergency', icon: '🩺' },
  { id: 'fire', label: 'Fire Hazard', icon: '🔥' },
  { id: 'harassment', label: 'Harassment', icon: '⚠️' },
  { id: 'unsafe_area', label: 'Unsafe Area', icon: '🚧' },
  { id: 'infrastructure', label: 'Infrastructure Failure', icon: '🔧' },
  { id: 'other', label: 'Other', icon: '❓' },
];

const ZONES: { id: CampusZone; label: string }[] = [
  { id: 'academic_block_a', label: 'Academic Block A' },
  { id: 'academic_block_b', label: 'Academic Block B' },
  { id: 'north_hostel', label: 'North Hostel Block' },
  { id: 'south_hostel', label: 'South Hostel Block' },
  { id: 'library', label: 'Central Library' },
  { id: 'sports_complex', label: 'Sports Complex' },
  { id: 'canteen', label: 'Main Canteen' },
  { id: 'admin_block', label: 'Admin Building' },
  { id: 'parking_lot', label: 'Parking Lot' },
  { id: 'main_gate', label: 'Main Gate' },
];

const schema = z.object({
  category: z.enum(['medical', 'fire', 'harassment', 'unsafe_area', 'infrastructure', 'other']),
  description: z.string().min(5, 'Please provide details about the incident').max(500),
  isAnonymous: z.boolean().default(false),
  zone: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function IncidentForm() {
  const { userRecord } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<IncidentCategory>('fire');
  const [liveSeverity, setLiveSeverity] = useState<Severity>('high');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number }>({
    lat: CAMPUS_CENTER.lat + 0.0012,
    lng: CAMPUS_CENTER.lng + 0.0008,
  });
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedIncidentId, setConfirmedIncidentId] = useState<string | null>(null);
  const [incidentStatus, setIncidentStatus] = useState<string>('received');

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: 'fire',
      isAnonymous: false,
      zone: 'academic_block_a',
      description: 'Smoke visible from 3rd floor chemistry laboratory corridor in Academic Block A',
    },
  });

  const description = watch('description') || '';
  const isAnonymous = watch('isAnonymous');
  const currentZone = watch('zone') as CampusZone || 'academic_block_a';

  // Compute live severity as user types
  useEffect(() => {
    if (selectedCategory) {
      const score = computeSeverityScore(selectedCategory, description);
      setLiveSeverity(scoreToSeverity(score));
    }
  }, [description, selectedCategory]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    onDrop: (files) => {
      const file = files[0];
      if (!file) return;
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      toast.success('Evidence photo attached');
    },
  });

  const triggerGeolocation = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success('Live GPS coordinates acquired');
      },
      () => {
        setLocating(false);
        // keep fallback KIIT coordinates
      },
      { timeout: 5000 }
    );
  };

  useEffect(() => {
    triggerGeolocation();
  }, []);

  // Listen to submitted incident
  useEffect(() => {
    if (!confirmedIncidentId) return;
    const unsub = subscribeToIncident(confirmedIncidentId, (record) => {
      if (record) setIncidentStatus(record.status);
    });
    return () => unsub();
  }, [confirmedIncidentId]);

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      let photoUrl: string | null = null;
      if (photoFile) {
        photoUrl = await uploadPhoto(photoFile, `photo_${Date.now()}`).catch(() => null);
      }

      const id = await submitIncident({
        category: selectedCategory,
        description: data.description,
        photoUrl: photoUrl || (selectedCategory === 'fire' ? '/a_close_up_high_quality_photograph_of_a_burnt_electrical_fuse_box_with_charred_screen.png' : null),
        location,
        campusZone: (data.zone as CampusZone) || 'academic_block_a',
        isAnonymous: data.isAnonymous,
        reporterId: data.isAnonymous ? null : (userRecord?.uid || 'student_reporter'),
      });

      setConfirmedIncidentId(id);
      toast.success('Emergency report broadcasted to campus responders!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Confirmation View
  if (confirmedIncidentId) {
    const statusStep = { received: 1, dispatched: 2, resolved: 3, false_report: 3 }[incidentStatus] ?? 1;

    return (
      <div className="bg-[#ffffff] border border-[#e4bebc] rounded-2xl p-6 md:p-8 shadow-sm text-center max-w-lg mx-auto animate-fade-in">
        <div className="w-16 h-16 bg-[#edf6ea] rounded-full flex items-center justify-center mx-auto mb-4 text-3xl text-[#3FB950]">
          ✓
        </div>
        <h2 className="text-2xl font-bold text-[#161d16] mb-1">Incident Report Broadcasted</h2>
        <p className="text-xs text-[#5b403f] font-mono mb-4">
          Tracking ID: <span className="font-bold text-[#b7102a]">{confirmedIncidentId}</span>
        </p>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-6 bg-[#ffdad8] text-[#b7102a]">
          <span className="w-2 h-2 rounded-full bg-[#b7102a] animate-ping" />
          {liveSeverity} Priority Dispatched
        </div>

        {/* Live Status Flow */}
        <div className="bg-[#f3fcf0] rounded-xl p-5 mb-6 text-left border border-[#dce5d9]">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#5b403f] mb-4">
            Live Response Status
          </h3>
          <div className="space-y-4">
            {[
              { title: '1. Incident Received', desc: 'Auto-triaged & logged in SafeGrid Mesh', step: 1 },
              { title: '2. Responders Dispatched', desc: 'Nearest patrol unit assigned & en route', step: 2 },
              { title: '3. Hazard Resolved', desc: 'Action completed & incident cleared', step: 3 },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 transition-colors ${
                    statusStep >= s.step
                      ? 'bg-[#3FB950] text-white'
                      : statusStep === s.step - 1
                      ? 'bg-[#b7102a] text-white animate-pulse'
                      : 'bg-[#dce5d9] text-[#5b403f]'
                  }`}
                >
                  {statusStep > s.step ? '✓' : s.step}
                </div>
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      statusStep >= s.step ? 'text-[#161d16]' : 'text-[#5b403f]'
                    }`}
                  >
                    {s.title}
                  </p>
                  <p className="text-xs text-[#5b403f]">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href="/map"
            className="flex-1 bg-[#2b6485] hover:bg-[#1f4c65] text-white py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">map</span>
            <span>View on Live Map</span>
          </a>
          <button
            onClick={() => {
              setConfirmedIncidentId(null);
              setPhotoFile(null);
              setPhotoPreview(null);
            }}
            className="flex-1 bg-[#edf6ea] hover:bg-[#dce5d9] text-[#161d16] py-3 px-4 rounded-xl text-sm font-semibold border border-[#d4ddd1] transition-colors"
          >
            Report Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 pb-28">
      {/* 1. Category Selector (Matching Stitch Grid) */}
      <section className="bg-[#ffffff] border border-[#e4bebc]/60 rounded-2xl shadow-xs p-5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider">
            1. Select Incident Type
          </h2>
          <span className="text-[11px] text-[#5b403f] font-medium">Tap to select</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setValue('category', cat.id);
                }}
                className={`flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all text-center relative ${
                  isSelected
                    ? 'border-2 border-[#b7102a] bg-[#ffdad8]/30 shadow-xs'
                    : 'border-[#e4bebc]/50 bg-[#f3fcf0] hover:bg-[#edf6ea]'
                }`}
              >
                <span className="text-2xl mb-1.5">{cat.icon}</span>
                <span
                  className={`text-xs font-semibold ${
                    isSelected ? 'text-[#b7102a]' : 'text-[#161d16]'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Description Input with Real-time Severity Evaluator */}
      <section className="bg-[#ffffff] border border-[#e4bebc]/60 rounded-2xl shadow-xs p-5 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-2">
          <label
            htmlFor="description"
            className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider"
          >
            2. Description &amp; Severity
          </label>
          <div
            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 ${
              liveSeverity === 'critical'
                ? 'bg-[#E63946] text-white animate-pulse'
                : liveSeverity === 'high'
                ? 'bg-[#F59E0B] text-white'
                : liveSeverity === 'medium'
                ? 'bg-[#FBBF24] text-[#161d16]'
                : 'bg-[#64748B] text-white'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            <span>{liveSeverity} Severity</span>
          </div>
        </div>

        <textarea
          {...register('description')}
          id="description"
          rows={3}
          placeholder="Describe what is happening (e.g. Smoke visible from 3rd floor chemistry laboratory)..."
          className="w-full bg-[#f3fcf0] border border-[#e4bebc]/60 rounded-xl p-3.5 text-sm text-[#161d16] placeholder-[#5b403f]/60 focus:outline-none focus:border-[#2b6485] focus:ring-1 focus:ring-[#2b6485] transition-all resize-none font-normal"
        />
        <div className="flex justify-between items-center mt-2">
          {errors.description ? (
            <span className="text-xs text-[#b7102a] font-medium">{errors.description.message}</span>
          ) : (
            <span className="text-[11px] text-[#5b403f]">Keyword engine scores urgency automatically</span>
          )}
          <span className="font-mono text-[11px] text-[#5b403f]">{description.length}/500</span>
        </div>
      </section>

      {/* 3. Evidence & Anonymity */}
      <section className="bg-[#ffffff] border border-[#e4bebc]/60 rounded-2xl shadow-xs p-5 backdrop-blur-sm flex flex-col gap-4">
        <h2 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider">
          3. Evidence &amp; Privacy (GridVault)
        </h2>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
            isDragActive
              ? 'border-[#b7102a] bg-[#ffdad8]/20'
              : 'border-[#e4bebc] hover:border-[#2b6485] bg-[#f3fcf0]'
          }`}
        >
          <input {...getInputProps()} />
          {photoPreview ? (
            <div className="relative group">
              <img
                src={photoPreview}
                alt="Evidence"
                className="max-h-36 mx-auto rounded-lg object-cover shadow-xs"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoFile(null);
                  setPhotoPreview(null);
                }}
                className="absolute top-1 right-1 bg-[#161d16]/80 text-white rounded-full p-1 text-xs hover:bg-[#b7102a]"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-[#2b6485] py-2">
              <span className="material-symbols-outlined text-2xl">photo_camera</span>
              <span className="text-sm font-semibold">Take or Upload Evidence Photo</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#e2ebdf]">
          <div className="flex flex-col">
            <span className="text-sm font-bold text-[#161d16]">Report Anonymously</span>
            <span className="text-[11px] text-[#5b403f]">
              Your student identity and name will be shielded from responders.
            </span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 ml-4">
            <input
              type="checkbox"
              {...register('isAnonymous')}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#dce5d9] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2b6485]"></div>
          </label>
        </div>
      </section>

      {/* 4. Location Verification */}
      <section className="bg-[#ffffff] border border-[#e4bebc]/60 rounded-2xl shadow-xs p-5 backdrop-blur-sm">
        <h2 className="font-mono text-xs font-bold text-[#5b403f] uppercase tracking-wider mb-3">
          4. Location &amp; Campus Zone
        </h2>

        <div className="flex items-start gap-3 bg-[#d5e3ff]/40 p-3.5 rounded-xl border border-[#b0c7f1]/60 mb-3">
          <span className="material-symbols-outlined text-[#2b6485] mt-0.5">my_location</span>
          <div className="flex-1">
            <div className="text-sm font-bold text-[#161d16]">
              {ZONE_LABELS[currentZone] || 'Academic Block A'}
            </div>
            <div className="font-mono text-[11px] text-[#5b403f] mt-0.5">
              {location.lat.toFixed(4)}° N, {location.lng.toFixed(4)}° E · KIIT Campus
            </div>
          </div>
          {locating && (
            <span className="animate-spin text-xs text-[#2b6485]">⏳</span>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="campus-zone" className="text-[11px] font-semibold text-[#5b403f] mb-1">
            Manual Campus Zone Override
          </label>
          <select
            {...register('zone')}
            id="campus-zone"
            className="w-full border border-[#e4bebc]/60 bg-[#f3fcf0] rounded-xl p-3 text-sm text-[#161d16] focus:border-[#2b6485] focus:ring-1 focus:ring-[#2b6485] transition-all font-medium"
          >
            {ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 5. Sticky Bottom Submit Action */}
      <div className="fixed bottom-0 left-0 w-full p-4 bg-[#f3fcf0]/95 backdrop-blur-md border-t border-[#e4bebc]/60 z-40 flex justify-center">
        <div className="max-w-lg w-full">
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#E63946] hover:bg-[#b7102a] text-white py-4 rounded-xl font-bold text-base shadow-lg btn-pulse flex justify-center items-center gap-2 active:scale-98 transition-all disabled:opacity-50"
          >
            {submitting ? (
              <>
                <span className="animate-spin material-symbols-outlined text-[20px]">progress_activity</span>
                <span>Broadcasting to Responders...</span>
              </>
            ) : (
              <>
                <span>🚨</span>
                <span>SUBMIT EMERGENCY REPORT</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
