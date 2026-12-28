'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  uploadDriverDocument,
  saveDriverVehicle,
  type DriverProfileData,
} from '@/lib/actions/driver-orders';
import { VEHICLE_TYPE_LABELS } from '@/lib/format';
import type { VehicleType } from '@/types/supabase';
import { CheckIcon, UserIcon } from './DriverIcons';

interface DriverProfileFormProps {
  initialData: DriverProfileData;
}

const VEHICLE_OPTIONS: { value: VehicleType; label: string }[] = [
  { value: 'motorcycle', label: VEHICLE_TYPE_LABELS.motorcycle },
  { value: 'tuktuk', label: VEHICLE_TYPE_LABELS.tuktuk },
  { value: 'pickup', label: VEHICLE_TYPE_LABELS.pickup },
  { value: 'van', label: VEHICLE_TYPE_LABELS.van },
  { value: 'truck_small', label: VEHICLE_TYPE_LABELS.truck_small },
  { value: 'truck_large', label: VEHICLE_TYPE_LABELS.truck_large },
];

export default function DriverProfileForm({ initialData }: DriverProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { profile, driverProfile, documents, vehicle, vehicleDocuments } = initialData;

  const [docFeedback, setDocFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [vehicleFeedback, setVehicleFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);

  // Vehicle form state
  const [vehicleType, setVehicleType] = useState<VehicleType>(vehicle?.vehicle_type ?? 'pickup');
  const [plateNumber, setPlateNumber] = useState(vehicle?.plate_number ?? '');
  const [make, setMake] = useState(vehicle?.make ?? '');
  const [model, setModel] = useState(vehicle?.model ?? '');
  const [year, setYear] = useState(vehicle?.year ? String(vehicle.year) : '');
  const [colour, setColour] = useState(vehicle?.colour ?? '');
  const [capacityKg, setCapacityKg] = useState(vehicle?.capacity_kg ? String(vehicle.capacity_kg) : '');
  const [volumeM3, setVolumeM3] = useState(vehicle?.volume_m3 ? String(vehicle.volume_m3) : '');

  function getDocStatus(type: string) {
    const doc = documents.find((d) => d.document_type === type);
    return doc ? doc.verification_status : 'not_submitted';
  }

  function getVehicleDocStatus(type: string) {
    const doc = vehicleDocuments.find((d) => d.document_type === type);
    return doc ? doc.verification_status : 'not_submitted';
  }

  async function handleDocUpload(documentType: 'national_id' | 'driving_licence' | 'profile_photo', file: File) {
    setDocFeedback(null);
    setUploadingDocType(documentType);

    const formData = new FormData();
    formData.set('document_type', documentType);
    formData.set('file', file);

    startTransition(async () => {
      const res = await uploadDriverDocument(formData);
      setUploadingDocType(null);

      if (res.success) {
        setDocFeedback({
          type: 'success',
          message: `${documentType.replace('_', ' ').toUpperCase()} uploaded successfully.`,
        });
        router.refresh();
      } else {
        setDocFeedback({
          type: 'error',
          message: res.error ?? 'Upload failed. Please try again.',
        });
      }
    });
  }

  async function handleVehicleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setVehicleFeedback(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await saveDriverVehicle(formData);

      if (res.success) {
        setVehicleFeedback({
          type: 'success',
          message: 'Vehicle information saved. Awaiting admin review.',
        });
        router.refresh();
      } else {
        setVehicleFeedback({
          type: 'error',
          message: res.error ?? 'Failed to save vehicle details.',
        });
      }
    });
  }

  const isApproved = profile.approval_status === 'approved';
  const isRejected = profile.approval_status === 'rejected';

  // Checklist status helpers
  const idStatus = getDocStatus('national_id');
  const licenceStatus = getDocStatus('driving_licence');
  const logbookStatus = getVehicleDocStatus('vehicle_logbook');
  const insuranceStatus = getVehicleDocStatus('vehicle_insurance');

  return (
    <div className="space-y-4">
      {/* 1. Reliable Neighbour Light Driver Identity Banner */}
      <section className="relative overflow-hidden rounded-[26px] border border-[#006044]/20 bg-white bg-gradient-to-br from-white via-[#FDF8F0] to-[#EAF9EE] p-5 shadow-xs">
        <div className="pointer-events-none absolute -right-8 -top-12 h-44 w-44 rounded-full border-[14px] border-[#D6F8DF]/80" />
        <div className="pointer-events-none absolute -right-4 -bottom-16 h-40 w-40 rounded-full border-[10px] border-[#006044]/10" />
      {/* 1. Figma Deep-Green Driver Identity Banner */}
      <section className="relative overflow-hidden rounded-[26px] border border-[#006044]/25 bg-[#012D1D] p-5 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-8 -top-12 h-44 w-44 rounded-full border-[14px] border-[#006044]/45" />
        <div className="pointer-events-none absolute -right-4 -bottom-16 h-40 w-40 rounded-full border-[10px] border-[#D6F8DF]/15" />

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Driver identity */}
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#006044]/25 bg-white text-base font-bold text-[#006044] shadow-sm">
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#D6F8DF]/60 bg-white text-base font-bold text-[#006044] shadow-sm">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <UserIcon className="h-7 w-7 text-[#006044]" />
                )}
              </span>
              <label
                htmlFor="profile_photo_input"
                className="absolute -bottom-1 -right-1 cursor-pointer rounded-full border border-[#006044]/20 bg-[#D6F8DF] px-2 py-0.5 text-[9px] font-bold text-[#006044] shadow-sm transition hover:bg-[#006044] hover:text-white"
                className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-[#D6F8DF] px-2 py-0.5 text-[9px] font-bold text-[#006044] shadow-sm transition hover:bg-white"
                title="Change photo"
              >
                {uploadingDocType === 'profile_photo' ? '…' : 'Edit'}
                <input
                  id="profile_photo_input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isPending}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleDocUpload('profile_photo', file);
                  }}
                />
              </label>
            </div>

            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-[#1F1B17] sm:text-xl">
                {profile.full_name}
              </h1>
              <p className="text-xs font-semibold text-[#006044]">
              <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {profile.full_name}
              </h1>
              <p className="text-xs font-semibold text-[#D6F8DF]">
                {profile.phone ?? 'No phone recorded'}
              </p>
            </div>
          </div>

          {/* Status Capsule */}
          <div className="flex flex-col gap-1 sm:items-end">
            {isApproved ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006044]/20 bg-[#D6F8DF] px-3 py-1 text-xs font-bold text-[#006044] shadow-2xs">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#006044]" />
                Approved Driver
              </span>
            ) : isRejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BA1A1A]/20 bg-[#FFDAD6] px-3 py-1 text-xs font-bold text-[#BA1A1A] shadow-2xs">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#BA1A1A]" />
                Action Required
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A244]/35 bg-[#FEF3C7] px-3 py-1 text-xs font-bold text-[#705100] shadow-2xs">
                <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[#B88628]" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6F8DF] px-3 py-1 text-xs font-bold text-[#006044] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#006044]" />
                Approved Driver
              </span>
            ) : isRejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-3 py-1 text-xs font-bold text-[#BA1A1A] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#BA1A1A]" />
                Action Required
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A244] px-3 py-1 text-xs font-bold text-white shadow-2xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                Pending Verification
              </span>
            )}

            <p className="text-[11px] font-medium text-[#3F4943]">
            <p className="text-[11px] font-medium text-white/80">
              {isApproved
                ? 'Active for bidding across marketplace'
                : isRejected
                ? driverProfile?.rejection_reason || 'Please update documents'
                : 'Review takes up to 24h • Bidding unlocks once approved'}
            </p>
          </div>
        </div>

        {/* Verification Checklist Pills */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t border-[#006044]/12 pt-3">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#006044]">
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t border-white/15 pt-3">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#D6F8DF]">
            Checklist:
          </span>
          <ChecklistChip label="National ID" status={idStatus} />
          <ChecklistChip label="Licence" status={licenceStatus} />
          <ChecklistChip label="Vehicle Info" status={vehicle ? (vehicle.is_verified ? 'verified' : 'pending') : 'not_submitted'} />
          <ChecklistChip label="Logbook" status={logbookStatus} />
          <ChecklistChip label="Insurance" status={insuranceStatus} />
        </div>
      </section>

      {/* Feedback Alerts */}
      {docFeedback && (
        <div
          role="alert"
          className={`rounded-[16px] px-4 py-2.5 text-xs font-semibold ${
            docFeedback.type === 'success'
              ? 'border border-[#006044]/25 bg-[#D6F8DF] text-[#006044]'
              : 'border border-[#BA1A1A]/30 bg-[#FFDAD6] text-[#BA1A1A]'
          }`}
        >
          {docFeedback.message}
        </div>
      )}

      {vehicleFeedback && (
        <div
          role="alert"
          className={`rounded-[16px] px-4 py-2.5 text-xs font-semibold ${
            vehicleFeedback.type === 'success'
              ? 'border border-[#006044]/25 bg-[#D6F8DF] text-[#006044]'
              : 'border border-[#BA1A1A]/30 bg-[#FFDAD6] text-[#BA1A1A]'
          }`}
        >
          {vehicleFeedback.message}
        </div>
      )}

      {/* 2. Personal Identity & KYC Documents (Side-by-Side Row) */}
      <section className="rounded-[22px] border border-[#BEC9C1] bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center justify-between border-b border-[#BEC9C1]/60 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#006044]" />
            <h2 className="font-display text-sm font-bold text-[#1F1B17]">
              1. Identity &amp; KYC
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-[#006044]">Encrypted Private Storage</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <DocumentRow
            title="National ID"
            subtitle="Kenyan National ID"
            status={idStatus}
            isUploading={uploadingDocType === 'national_id'}
            disabled={isPending}
            onSelect={(file) => handleDocUpload('national_id', file)}
          />
          <DocumentRow
            title="Driving Licence"
            subtitle="NTSA Registered Licence"
            status={licenceStatus}
            isUploading={uploadingDocType === 'driving_licence'}
            disabled={isPending}
            onSelect={(file) => handleDocUpload('driving_licence', file)}
          />
        </div>
      </section>

      {/* 3. Vehicle Registration (Balanced 2-Column Layout to make form shorter) */}
      <section className="rounded-[22px] border border-[#BEC9C1] bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex items-center justify-between border-b border-[#BEC9C1]/60 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#006044]" />
            <h2 className="font-display text-sm font-bold text-[#1F1B17]">
              2. Vehicle Registration
            </h2>
            {vehicle && (
              <StatusBadge status={vehicle.is_verified ? 'verified' : 'pending'} />
            )}
          </div>
          <span className="text-[11px] font-semibold text-[#006044]">Attached to your marketplace bids</span>
        </div>

        {/* 2-Column Form Layout: Specs on Left, Compliance Docs on Right */}
        <form onSubmit={handleVehicleSubmit} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Column 1: Vehicle Specifications (7 cols on desktop) */}
          <div className="space-y-3 lg:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F4943]">
              Vehicle Specifications
            </p>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {/* Vehicle Type */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Type *
                </label>
                <select
                  name="vehicle_type"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                  className="w-full rounded-[12px] border border-[#BEC9C1] bg-white px-2.5 py-2 text-xs font-medium text-[#1F1B17] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                  required
                >
                  {VEHICLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Number Plate */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Number Plate *
                </label>
                <input
                  type="text"
                  name="plate_number"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                  placeholder="KDA 123A"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs font-bold uppercase text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                  required
                />
              </div>

              {/* Make */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Make
                </label>
                <input
                  type="text"
                  name="make"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  placeholder="e.g. Isuzu"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>

              {/* Model */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. NPR"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>

              {/* Year */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  min="1980"
                  max="2030"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2020"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>

              {/* Colour */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Colour
                </label>
                <input
                  type="text"
                  name="colour"
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  placeholder="e.g. White"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>

              {/* Capacity */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Capacity (KG)
                </label>
                <input
                  type="number"
                  name="capacity_kg"
                  min="10"
                  value={capacityKg}
                  onChange={(e) => setCapacityKg(e.target.value)}
                  placeholder="e.g. 3000"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>

              {/* Volume */}
              <div>
                <label className="mb-1 block font-semibold text-[#1F1B17]">
                  Volume (m³)
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="volume_m3"
                  value={volumeM3}
                  onChange={(e) => setVolumeM3(e.target.value)}
                  placeholder="e.g. 14.5"
                  className="w-full rounded-[12px] border border-[#BEC9C1] px-2.5 py-2 text-xs text-[#1F1B17] placeholder:text-[#7A9080] focus:border-[#006044] focus:outline-none focus:ring-2 focus:ring-[#D6F8DF]"
                />
              </div>
            </div>
          </div>

          {/* Column 2: Compliance Documents & Save (5 cols on desktop) */}
          <div className="flex flex-col justify-between space-y-3 lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#3F4943]">
              Verification Files
            </p>

            <div className="space-y-2.5">
              <VehicleFileBox
                label="Logbook"
                status={logbookStatus}
                name="vehicle_logbook"
              />
              <VehicleFileBox
                label="Insurance Certificate"
                status={insuranceStatus}
                name="vehicle_insurance"
              />
              <VehicleFileBox
                label="Exterior Photo"
                status={vehicle?.photo_url ? 'verified' : 'not_submitted'}
                name="vehicle_photo"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isPending}
                className="flex w-full cursor-pointer items-center justify-center rounded-full bg-[#006044] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#014D36] active:scale-[0.98] disabled:opacity-50"
              >
                {isPending ? 'Saving Vehicle...' : 'Save Vehicle Info →'}
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helper Components
// ---------------------------------------------------------------------------

function StatusBadge({ status }: { status: string }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#D6F8DF] px-2.5 py-0.5 text-[10px] font-bold text-[#006044]">
        <CheckIcon className="h-3 w-3 text-[#006044]" /> Verified
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#D4A244]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#7A5410]">
        Pending
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center rounded-full bg-[#FFDAD6] px-2.5 py-0.5 text-[10px] font-bold text-[#BA1A1A]">
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#EAE1DA] px-2.5 py-0.5 text-[10px] font-medium text-[#3F4943]">
      Not Uploaded
    </span>
  );
}

function ChecklistChip({ label, status }: { label: string; status: string }) {
  const isOk = status === 'verified';
  const isP = status === 'pending';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
        isOk
          ? 'border-[#006044]/20 bg-[#D6F8DF] text-[#006044]'
          : isP
          ? 'border-[#D4A244]/35 bg-[#FEF3C7] text-[#705100]'
          : 'border-[#BEC9C1] bg-white text-[#3F4943]'
      }`}
    >
      <span aria-hidden="true" className="font-bold">
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
        isOk
          ? 'bg-[#D6F8DF] text-[#006044]'
          : isP
          ? 'bg-[#D4A244] text-white'
          : 'bg-white/15 text-white/80'
      }`}
    >
      <span className="font-bold">
        {isOk ? '✓' : isP ? '⏳' : '○'}
      </span>
      {label}
    </span>
  );
}

function DocumentRow({
  title,
  subtitle,
  status,
  isUploading,
  disabled,
  onSelect,
}: {
  title: string;
  subtitle: string;
  status: string;
  isUploading: boolean;
  disabled: boolean;
  onSelect: (file: File) => void;
}) {
  const isDone = status === 'verified';
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-[16px] border p-3.5 transition ${
        isDone
          ? 'border-[#006044]/30 bg-[#D6F8DF]/35'
          : 'border-[#BEC9C1] bg-[#FDF8F0] hover:border-[#006044]/40'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#1F1B17]">{title}</span>
          <StatusBadge status={status} />
        </div>
        <p className="truncate text-[11px] text-[#3F4943]">{subtitle}</p>
      </div>

      <label className="shrink-0 cursor-pointer rounded-full border border-[#006044]/35 bg-white px-3.5 py-1.5 text-[11px] font-bold text-[#006044] shadow-2xs transition hover:bg-[#D6F8DF] active:scale-[0.98]">
        <span>{isUploading ? '…' : status === 'not_submitted' ? 'Upload' : 'Replace'}</span>
        <input
          type="file"
          accept=".pdf,image/*"
          className="hidden"
          disabled={disabled || isUploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onSelect(file);
          }}
        />
      </label>
    </div>
  );
}

function VehicleFileBox({
  label,
  status,
  name,
}: {
  label: string;
  status: string;
  name: string;
}) {
  const isDone = status === 'verified';
  return (
    <div
      className={`rounded-[16px] border p-3 transition ${
        isDone
          ? 'border-[#006044]/30 bg-[#D6F8DF]/35'
          : 'border-[#BEC9C1] bg-[#FDF8F0] hover:border-[#006044]/40'
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-bold text-[#1F1B17]">{label}</span>
        <StatusBadge status={status} />
      </div>
      <input
        type="file"
        name={name}
        accept=".pdf,image/*"
        className="block w-full cursor-pointer text-[10px] text-[#3F4943] file:mr-2 file:rounded-full file:border file:border-[#006044]/25 file:bg-[#D6F8DF] file:px-3 file:py-1 file:text-[10px] file:font-bold file:text-[#006044] hover:file:bg-[#C2E4D2]"
      />
    </div>
  );
}
