'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Suspense, useMemo, useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import { ClientIcon } from './ClientIcons';

import {
  createClientOrder,
  type CreateClientOrderInput,
} from '@/lib/actions/client-orders';
import { VEHICLE_TYPE_LABELS } from '@/lib/format';

import type { PickedLocation } from './LocationPicker';

const LocationPicker = dynamic(
  () => import('./LocationPicker').then((module) => module.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[280px] place-items-center rounded-[22px] border border-[#BEC9C1] bg-white text-sm text-[#3F4943] shadow-sm sm:h-[360px] lg:h-[420px]">
        Loading map…
      </div>
    ),
  },
);

type ScheduleMode = 'asap' | 'scheduled';
type FieldErrors = Partial<
  Record<
    | 'pickupAddress'
    | 'dropoffAddress'
    | 'goodsDescription'
    | 'pickupPin'
    | 'dropoffPin'
    | 'scheduledFor'
    | 'photo',
    string
  >
>;

type WizardStep = 1 | 2 | 3 | 4;

const STEPS: { id: WizardStep; title: string; subtitle: string }[] = [
  { id: 1, title: 'Pickup & Drop-off', subtitle: 'Route & map pins' },
  { id: 2, title: 'Vehicle Class', subtitle: 'Pick type of vehicle' },
  { id: 3, title: 'Item Details', subtitle: 'Load, schedule & photo' },
  { id: 4, title: 'Review & Post', subtitle: 'Confirm before bidding' },
];

const VEHICLE_DETAILS: Record<string, { capacity: string; bestFor: string }> = {
  motorcycle: { capacity: 'Up to 30 kg', bestFor: 'Documents, small parcels & urgent drops' },
  tuktuk: { capacity: 'Up to 350 kg', bestFor: 'Tight streets & medium market runs' },
  pickup: { capacity: 'Up to 1.5 tons', bestFor: 'Studio moves, appliances & hardware' },
  van: { capacity: 'Up to 2.5 tons', bestFor: '1–2 bedroom moves & weather-safe cargo' },
  truck_small: { capacity: 'Up to 5 tons', bestFor: '2–3 bedroom homes & Canter loads' },
  truck_large: { capacity: '10+ tons', bestFor: 'Full offices, warehouse pallets & bulk freight' },
};

const LOAD_TAGS = [
  'Boxes & Cartons',
  'Furniture',
  'Appliances',
  'Commercial Cargo',
  'Fragile Items',
  'Heavy Lift Needed',
  'Stairs / No Elevator',
];

const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp';
const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

const padDatePart = (value: number) => String(value).padStart(2, '0');

const localDateTimeValue = (date: Date) =>
  `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}T${padDatePart(date.getHours())}:${padDatePart(date.getMinutes())}`;

export function NewOrderForm() {
  return (
    <Suspense fallback={null}>
      <NewOrderFormInner />
    </Suspense>
  );
}

function NewOrderFormInner() {
  // Carries over the pickup/drop-off/parcel/vehicle details entered on the homepage or client quick-start card.
  const searchParams = useSearchParams();
  const [step, setStep] = useState<WizardStep>(1);
  const [pickupAddress, setPickupAddress] = useState(searchParams.get('pickup') ?? '');
  const [dropoffAddress, setDropoffAddress] = useState(searchParams.get('dropoff') ?? '');
  const [pickupAccessNotes, setPickupAccessNotes] = useState('');
  const [goodsDescription, setGoodsDescription] = useState(searchParams.get('goods') ?? '');
  const [vehicleTypeRequired, setVehicleTypeRequired] = useState(searchParams.get('vehicle') ?? '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>('asap');
  const [scheduledFor, setScheduledFor] = useState('');
  const [fragile, setFragile] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const arrivedFromQuote = Boolean(
    searchParams.get('pickup') || searchParams.get('dropoff'),
  );
  const [pickupLocation, setPickupLocation] = useState<PickedLocation | null>(null);
  const [dropoffLocation, setDropoffLocation] = useState<PickedLocation | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const minSchedule = localDateTimeValue(new Date());

  const isRouteComplete = Boolean(
    pickupAddress.trim() && dropoffAddress.trim() && pickupLocation && dropoffLocation,
  );
  const isFormComplete = useMemo(
    () => Boolean(isRouteComplete && goodsDescription.trim() && (scheduleMode === 'asap' || scheduledFor)),
    [goodsDescription, isRouteComplete, scheduleMode, scheduledFor],
  );

  function validateStep(targetStep: WizardStep): FieldErrors {
    const nextErrors: FieldErrors = {};
    if (targetStep === 1 || targetStep === 4) {
      if (!pickupAddress.trim()) nextErrors.pickupAddress = 'Enter the pickup address.';
      if (!dropoffAddress.trim()) nextErrors.dropoffAddress = 'Enter the drop-off address.';
      if (!pickupLocation) nextErrors.pickupPin = 'Place the pickup pin on the map.';
      if (!dropoffLocation) nextErrors.dropoffPin = 'Place the drop-off pin on the map.';
    }
    if (targetStep === 3 || targetStep === 4) {
      if (!goodsDescription.trim()) nextErrors.goodsDescription = 'Describe what you are moving.';
      if (scheduleMode === 'scheduled') {
        if (!scheduledFor) {
          nextErrors.scheduledFor = 'Choose a pickup date and time, or switch to as soon as possible.';
        } else if (new Date(scheduledFor).getTime() < Date.now() - 60_000) {
          nextErrors.scheduledFor = 'Scheduled pickup must be in the future.';
        }
      }
      if (photo && !PHOTO_ACCEPT.split(',').includes(photo.type)) {
        nextErrors.photo = 'Photos must be JPEG, PNG, or WebP.';
      }
      if (photo && photo.size > MAX_PHOTO_BYTES) {
        nextErrors.photo = 'Photos must be 15 MB or smaller.';
      }
    }
    return nextErrors;
  }

  function handleNextStep() {
    setServerError(null);
    const stepErrors = validateStep(step);
    setErrors((current) => ({ ...current, ...stepErrors }));
    if (Object.keys(stepErrors).length > 0) return;
    if (step < 4) setStep((prev) => (prev + 1) as WizardStep);
  }

  function handleBackStep() {
    setServerError(null);
    if (step > 1) setStep((prev) => (prev - 1) as WizardStep);
  }

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  function buildGoodsPayload(): string {
    const trimmed = goodsDescription.trim();
    if (selectedTags.length === 0) return trimmed;
    return `${trimmed}\n[Tags: ${selectedTags.join(', ')}]`;
  }

  const handleScheduleAsap = () => {
    setScheduleMode('asap');
    setScheduledFor('');
    setErrors((current) => ({ ...current, scheduledFor: undefined }));
  };

  const handleScheduleLater = () => {
    setScheduleMode('scheduled');
  };

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setPhoto(file);
    setErrors((current) => ({ ...current, photo: undefined }));
  };

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const nextErrors = validateStep(4);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !pickupLocation || !dropoffLocation) {
      if (nextErrors.pickupAddress || nextErrors.dropoffAddress || nextErrors.pickupPin || nextErrors.dropoffPin) {
        setStep(1);
      } else if (nextErrors.goodsDescription || nextErrors.scheduledFor || nextErrors.photo) {
        setStep(3);
      }
      return;
    }

    const input: CreateClientOrderInput = {
      pickupAddress: pickupAddress.trim(),
      pickupLat: pickupLocation.lat,
      pickupLng: pickupLocation.lng,
      pickupAccessNotes: pickupAccessNotes.trim() || null,
      dropoffAddress: dropoffAddress.trim(),
      dropoffLat: dropoffLocation.lat,
      dropoffLng: dropoffLocation.lng,
      goodsDescription: buildGoodsPayload(),
      vehicleTypeRequired: vehicleTypeRequired || null,
      scheduledForIso: scheduleMode === 'scheduled' ? new Date(scheduledFor).toISOString() : null,
      fragile,
    };

    startTransition(async () => {
      const result = await createClientOrder(input, photo);
      if (!result.ok) setServerError(result.error);
    });
  }

  const inputClassName =
    'w-full rounded-[14px] border border-[#BEC9C1] bg-white px-4 py-3 text-sm text-[#1F1B17] outline-none transition placeholder:text-[#7A9080] focus:border-[#006044] focus:ring-2 focus:ring-[#D6F8DF]';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Figma 4-step progress strip */}
      <div className="rounded-[24px] border border-[#BEC9C1] bg-[#FDF8F0] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#D6F8DF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#006044]">
            Step {step} of 4 · {STEPS[step - 1].title}
          </span>
          <span className="text-xs font-medium text-[#3F4943]">{STEPS[step - 1].subtitle}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((item) => {
            const active = step === item.id;
            const completed = step > item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`flex items-center gap-2.5 rounded-[14px] border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-[#006044] bg-[#D6F8DF]/80 text-[#006044]'
                    : completed
                      ? 'border-[#006044]/40 bg-white text-[#1F1B17]'
                      : 'border-[#BEC9C1] bg-white/80 text-[#3F4943] hover:border-[#006044]/40'
                }`}
              >
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    active || completed
                      ? 'bg-[#006044] text-white'
                      : 'bg-[#EAE1DA] text-[#3F4943]'
                  }`}
                >
                  {completed ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-3.5 w-3.5" aria-hidden>
                      <path d="m5 12 5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    item.id
                  )}
                </span>
                <span className="min-w-0 truncate text-xs font-semibold">{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {serverError ? (
        <div
          className="rounded-[18px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-4 py-3 text-sm font-medium text-[#BA1A1A]"
          role="alert"
        >
          {serverError}
        </div>
      ) : null}

      {arrivedFromQuote ? (
        <div
          className="rounded-[18px] border border-[#006044]/25 bg-[#D6F8DF] px-4 py-3 text-sm font-medium text-[#006044]"
          role="status"
        >
          We carried over the route from your quote — drop the exact pickup and drop-off pins on the map to continue.
        </div>
      ) : null}

      {/* STEP 1: Keep mounted so placed Leaflet pins persist when advancing between steps */}
      <div className={step === 1 ? 'grid gap-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(420px,1.12fr)] lg:items-start' : 'hidden'}>
        <section className="rounded-[20px] border border-[#BEC9C1] bg-white p-4 shadow-sm sm:rounded-[24px] sm:p-6 lg:sticky lg:top-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#006044] sm:text-xs">1 of 4 · Route</p>
          <h2 className="mt-1.5 font-display text-lg font-bold text-[#1F1B17] sm:mt-2 sm:text-2xl">Pickup &amp; Drop-off</h2>
          <p className="mt-1 text-xs leading-5 text-[#3F4943] sm:mt-1.5 sm:text-sm sm:leading-6">
            Add both addresses and drop pins so drivers quote accurately.
          </p>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#1F1B17]">Pickup address</span>
              <div className="relative">
                <ClientIcon name="pin" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#006044]" />
                <input
                  value={pickupAddress}
                  onChange={(event) => {
                    setPickupAddress(event.target.value);
                    setErrors((current) => ({ ...current, pickupAddress: undefined }));
                  }}
                  className={`${inputClassName} pl-10`}
                  placeholder="e.g. Westlands, Ojijo Road"
                  autoComplete="street-address"
                />
              </div>
              {errors.pickupAddress ? (
                <p className="mt-1.5 text-xs font-medium text-[#BA1A1A]">{errors.pickupAddress}</p>
              ) : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#1F1B17]">
                Landmark note <span className="font-normal text-[#7A9080]">(optional)</span>
              </span>
              <textarea
                value={pickupAccessNotes}
                onChange={(event) => setPickupAccessNotes(event.target.value)}
                className={`${inputClassName} min-h-20 resize-y`}
                maxLength={500}
                placeholder="e.g. Blue gate next to the chemist, call on arrival"
                aria-label="Pickup landmark note"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#1F1B17]">Drop-off address</span>
              <div className="relative">
                <ClientIcon name="pin" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D4A244]" />
                <input
                  value={dropoffAddress}
                  onChange={(event) => {
                    setDropoffAddress(event.target.value);
                    setErrors((current) => ({ ...current, dropoffAddress: undefined }));
                  }}
                  className={`${inputClassName} pl-10`}
                  placeholder="e.g. Nyali, Links Road"
                />
              </div>
              {errors.dropoffAddress ? (
                <p className="mt-1.5 text-xs font-medium text-[#BA1A1A]">{errors.dropoffAddress}</p>
              ) : null}
            </label>
          </div>

          <div className="mt-6 rounded-[18px] border border-[#006044]/20 bg-[#D6F8DF]/50 p-4">
            <p className="text-sm font-semibold text-[#006044]">Pin accuracy tip</p>
            <p className="mt-1 text-xs leading-5 text-[#3F4943]">
              Tap &quot;Use current location&quot; or click directly on the gate/compound entrance on the map.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <div>
            <LocationPicker
              label="Pickup pin"
              value={pickupLocation}
              onChange={(location) => {
                setPickupLocation(location);
                setErrors((current) => ({ ...current, pickupPin: undefined }));
              }}
            />
            {errors.pickupPin ? (
              <p className="mt-2 rounded-[12px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                {errors.pickupPin}
              </p>
            ) : null}
          </div>

          <div>
            <LocationPicker
              label="Drop-off pin"
              value={dropoffLocation}
              onChange={(location) => {
                setDropoffLocation(location);
                setErrors((current) => ({ ...current, dropoffPin: undefined }));
              }}
            />
            {errors.dropoffPin ? (
              <p className="mt-2 rounded-[12px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">
                {errors.dropoffPin}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      {/* STEP 2: Pick type of car */}
      {step === 2 ? (
        <section className="rounded-[20px] border border-[#BEC9C1] bg-white p-4 shadow-sm sm:rounded-[24px] sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#006044] sm:text-xs">2 of 4 · Vehicle</p>
          <h2 className="mt-1.5 font-display text-lg font-bold text-[#1F1B17] sm:mt-2 sm:text-2xl">Pick type of vehicle</h2>
          <p className="mt-1 text-xs leading-5 text-[#3F4943] sm:mt-1.5 sm:text-sm sm:leading-6">
            Choose a vehicle size, or leave open for all suitable drivers.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => setVehicleTypeRequired('')}
              className={`flex flex-col justify-between rounded-[18px] border p-4 text-left transition ${
                vehicleTypeRequired === ''
                  ? 'border-[#006044] bg-[#D6F8DF]/70 ring-1 ring-[#006044]'
                  : 'border-[#BEC9C1] bg-[#FDF8F0] hover:border-[#006044]/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid h-10 w-10 place-items-center rounded-[12px] bg-white text-[#006044] shadow-2xs">
                  <ClientIcon name="truck" className="h-5 w-5" />
                </div>
                {vehicleTypeRequired === '' ? (
                  <span className="rounded-full bg-[#006044] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    SELECTED
                  </span>
                ) : null}
              </div>
              <div className="mt-4">
                <p className="font-semibold text-[#1F1B17]">Any suitable vehicle</p>
                <p className="mt-1 text-xs text-[#3F4943]">Let verified drivers recommend and bid</p>
              </div>
            </button>

            {Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => {
              const selected = vehicleTypeRequired === value;
              const info = VEHICLE_DETAILS[value];
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setVehicleTypeRequired(value)}
                  className={`flex flex-col justify-between rounded-[18px] border p-4 text-left transition ${
                    selected
                      ? 'border-[#006044] bg-[#D6F8DF]/70 ring-1 ring-[#006044]'
                      : 'border-[#BEC9C1] bg-white hover:border-[#006044]/50 hover:bg-[#FDF8F0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#F7F1E5] text-[#006044]">
                      <ClientIcon name="truck" className="h-5 w-5" />
                    </div>
                    {selected ? (
                      <span className="rounded-full bg-[#006044] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        SELECTED
                      </span>
                    ) : info ? (
                      <span className="rounded-full bg-[#EAE1DA] px-2.5 py-0.5 text-[10px] font-semibold text-[#1F1B17]">
                        {info.capacity}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-4">
                    <p className="font-semibold text-[#1F1B17]">{label}</p>
                    {info ? <p className="mt-1 text-xs text-[#3F4943]">{info.bestFor}</p> : null}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* STEP 3: Item Details & Handling */}
      {step === 3 ? (
        <section className="rounded-[20px] border border-[#BEC9C1] bg-white p-4 shadow-sm sm:rounded-[24px] sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#006044] sm:text-xs">3 of 4 · Cargo details</p>
          <h2 className="mt-1.5 font-display text-lg font-bold text-[#1F1B17] sm:mt-2 sm:text-2xl">Item details &amp; handling</h2>
          <p className="mt-1 text-xs leading-5 text-[#3F4943] sm:mt-1.5 sm:text-sm sm:leading-6">
            Add tags, pickup timing, and a short description of your load.
          </p>

          <div className="mt-5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#3F4943]">Quick cargo & handling tags</p>
            <div className="flex flex-wrap gap-2">
              {LOAD_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#006044] bg-[#D6F8DF] text-[#006044]'
                        : 'border-[#BEC9C1] bg-[#FDF8F0] text-[#3F4943] hover:border-[#006044]/50'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="mt-6 block">
            <span className="mb-2 block text-sm font-semibold text-[#1F1B17]">What are you moving?</span>
            <textarea
              value={goodsDescription}
              onChange={(event) => {
                setGoodsDescription(event.target.value);
                setErrors((current) => ({ ...current, goodsDescription: undefined }));
              }}
              className={`${inputClassName} min-h-36 resize-y`}
              placeholder="Describe the items, approximate weight/quantity, floor level, and any fragile handling requirements."
            />
            {errors.goodsDescription ? (
              <p className="mt-1.5 text-xs font-medium text-[#BA1A1A]">{errors.goodsDescription}</p>
            ) : null}
          </label>

          <div className="mt-5 space-y-5">
            <label className="flex items-start gap-3 rounded-[14px] border border-[#BEC9C1] bg-[#FDF8F0] px-4 py-3">
              <input
                type="checkbox"
                checked={fragile}
                onChange={(event) => setFragile(event.target.checked)}
                className="mt-1 h-4 w-4 rounded border-[#BEC9C1] text-[#006044] focus:ring-[#D6F8DF]"
              />
              <span>
                <span className="block text-sm font-semibold text-[#1F1B17]">Fragile items</span>
                <span className="mt-0.5 block text-xs text-[#3F4943]">
                  Tick this if anything can break (glass, electronics, crockery).
                </span>
              </span>
            </label>

            <fieldset className="space-y-3 rounded-[14px] border border-[#BEC9C1] bg-white p-4">
              <legend className="px-1 text-sm font-semibold text-[#1F1B17]">When do you need the truck?</legend>
              <label className="flex items-center gap-3 text-sm text-[#1F1B17]">
                <input
                  type="radio"
                  name="schedule-mode"
                  checked={scheduleMode === 'asap'}
                  onChange={handleScheduleAsap}
                  className="h-4 w-4 border-[#BEC9C1] text-[#006044] focus:ring-[#D6F8DF]"
                />
                As soon as possible
              </label>
              <label className="flex items-center gap-3 text-sm text-[#1F1B17]">
                <input
                  type="radio"
                  name="schedule-mode"
                  checked={scheduleMode === 'scheduled'}
                  onChange={handleScheduleLater}
                  className="h-4 w-4 border-[#BEC9C1] text-[#006044] focus:ring-[#D6F8DF]"
                />
                Schedule for later
              </label>
              {scheduleMode === 'scheduled' ? (
                <label className="block pt-1">
                  <span className="mb-2 block text-xs font-semibold text-[#3F4943]">Pickup date and time</span>
                  <input
                    type="datetime-local"
                    value={scheduledFor}
                    min={minSchedule}
                    onChange={(event) => {
                      setScheduledFor(event.target.value);
                      setErrors((current) => ({ ...current, scheduledFor: undefined }));
                    }}
                    className={inputClassName}
                    aria-label="Scheduled pickup date and time"
                  />
                  {errors.scheduledFor ? (
                    <p className="mt-1.5 text-xs font-medium text-[#BA1A1A]">{errors.scheduledFor}</p>
                  ) : null}
                </label>
              ) : null}
            </fieldset>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-[#1F1B17]">
                Photo of items <span className="font-normal text-[#7A9080]">(optional)</span>
              </span>
              <input
                type="file"
                accept={PHOTO_ACCEPT}
                onChange={handlePhotoChange}
                className="block w-full text-sm text-[#3F4943] file:mr-3 file:rounded-full file:border-0 file:bg-[#D6F8DF] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#006044]"
                aria-label="Photo of items to move"
              />
              {photo ? <p className="mt-1.5 text-xs text-[#3F4943]">{photo.name}</p> : null}
              {errors.photo ? (
                <p className="mt-1.5 text-xs font-medium text-[#BA1A1A]">{errors.photo}</p>
              ) : null}
            </label>
          </div>
        </section>
      ) : null}

      {/* STEP 4: Review & Post */}
      {step === 4 ? (
        <section className="rounded-[20px] border border-[#BEC9C1] bg-white p-4 shadow-sm sm:rounded-[24px] sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#006044] sm:text-xs">4 of 4 · Summary</p>
          <h2 className="mt-1.5 font-display text-lg font-bold text-[#1F1B17] sm:mt-2 sm:text-2xl">Review your booking</h2>
          <p className="mt-1 text-xs leading-5 text-[#3F4943] sm:mt-1.5 sm:text-sm sm:leading-6">
            Confirm route, vehicle, and cargo details before posting.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[18px] border border-[#BEC9C1] bg-[#FDF8F0] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#006044]">Route & Pins</span>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-[#006044] underline underline-offset-4"
                >
                  Edit
                </button>
              </div>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-[#7A9080]">Pickup</dt>
                  <dd className="font-medium text-[#1F1B17]">{pickupAddress || 'Not entered'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#7A9080]">Drop-off</dt>
                  <dd className="font-medium text-[#1F1B17]">{dropoffAddress || 'Not entered'}</dd>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      pickupLocation ? 'bg-[#D6F8DF] text-[#006044]' : 'bg-[#FFDAD6] text-[#BA1A1A]'
                    }`}
                  >
                    {pickupLocation ? 'Pickup pin placed' : 'Pickup pin missing'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      dropoffLocation ? 'bg-[#D6F8DF] text-[#006044]' : 'bg-[#FFDAD6] text-[#BA1A1A]'
                    }`}
                  >
                    {dropoffLocation ? 'Drop-off pin placed' : 'Drop-off pin missing'}
                  </span>
                </div>
              </dl>
            </div>

            <div className="rounded-[18px] border border-[#BEC9C1] bg-[#FDF8F0] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#006044]">Vehicle & Load</span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-[#006044] underline underline-offset-4"
                >
                  Change
                </button>
              </div>
              <div className="mt-3 space-y-3 text-sm">
                <div className="flex items-center gap-2 font-semibold text-[#1F1B17]">
                  <ClientIcon name="truck" className="h-4 w-4 text-[#006044]" />
                  {vehicleTypeRequired
                    ? VEHICLE_TYPE_LABELS[vehicleTypeRequired as keyof typeof VEHICLE_TYPE_LABELS] ?? vehicleTypeRequired
                    : 'Any suitable vehicle'}
                </div>
                <div className="flex items-start gap-2 text-[#3F4943]">
                  <ClientIcon name="package" className="mt-0.5 h-4 w-4 shrink-0 text-[#006044]" />
                  <p className="whitespace-pre-line text-sm text-[#1F1B17]">
                    {goodsDescription.trim() || 'No description entered yet.'}
                  </p>
                </div>
                {selectedTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#D6F8DF] px-2.5 py-0.5 text-[11px] font-semibold text-[#006044]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-[18px] border border-[#006044]/20 bg-[#D6F8DF]/50 p-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="mt-0.5 h-5 w-5 shrink-0 text-[#006044]" aria-hidden>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-[#006044]">Transparent bidding guarantee</p>
              <p className="mt-1 text-xs leading-5 text-[#3F4943]">
                Verified TaniAfrika drivers will send fixed bids. You compare ratings, chat, and choose the driver you trust before confirming.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Sticky Figma action bar */}
      <div className="sticky bottom-3 z-20 rounded-[22px] border border-[#BEC9C1] bg-white/95 p-3 shadow-[0_18px_50px_rgba(1,45,29,0.12)] backdrop-blur sm:flex sm:items-center sm:justify-between sm:gap-5 sm:p-4">
        <div className="mb-3 sm:mb-0">
          <p className="text-sm font-bold text-[#1F1B17]">
            {step < 4 ? STEPS[step - 1].title : 'Ready to receive driver bids?'}
          </p>
          <p className="mt-0.5 text-xs text-[#3F4943]">
            {isFormComplete
              ? 'All required route, pin, and cargo details are complete.'
              : step === 1
                ? 'Enter both addresses and place both pins to continue.'
                : 'Complete the details below before posting your request.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {step === 1 ? (
            <Link
              href="/client"
              className="inline-flex items-center justify-center rounded-full border border-[#BEC9C1] px-5 py-2.5 text-sm font-semibold text-[#3F4943] transition hover:border-[#1F1B17] hover:text-[#1F1B17]"
            >
              Cancel
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleBackStep}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#BEC9C1] px-5 py-2.5 text-sm font-semibold text-[#1F1B17] transition hover:bg-[#F7F1E5]"
            >
              <ClientIcon name="arrow" className="h-4 w-4 rotate-180" />
              Back
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#006044] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#014D36] sm:flex-none"
            >
              Continue
              <ClientIcon name="arrow" className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!isFormComplete || isPending}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#006044] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#014D36] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none sm:min-w-48"
            >
              {isPending ? 'Posting order…' : 'Find Drivers'}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
