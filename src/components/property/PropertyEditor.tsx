import React, { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, Check, Loader2, CalendarDays } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { readMealOptions, mealNames, mealLabel } from '@/lib/mealPricing';
import type { PropertyFormData, RoomTypeDraft, DatePricing } from '@/hooks/usePropertyForm';

interface AmenityRow {
  id: string;
  name: string;
  category: string | null;
}

interface PropertyEditorProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  formData: PropertyFormData;
  currentStep: number;
  setCurrentStep: (s: number) => void;
  updateFormData: (data: Partial<PropertyFormData>) => void;
  addRoomType: (room: Omit<RoomTypeDraft, 'id'>) => void;
  updateRoomType: (id: string, updates: Partial<RoomTypeDraft>) => void;
  removeRoomType: (id: string) => void;
  addGalleryImage: (file: File) => void;
  removeGalleryImage: (index: number) => void;
  setCoverImage: (file: File) => void;
  toggleAmenity: (id: string) => void;
  onSubmit: () => Promise<void>;
  isSubmitting: boolean;
}

const STEPS = [
  { num: 1, label: 'Basic Info' },
  { num: 2, label: 'Photos' },
  { num: 3, label: 'Amenities' },
  { num: 4, label: 'Rooms' },
];

export const PropertyEditor: React.FC<PropertyEditorProps> = ({
  title,
  subtitle,
  submitLabel,
  formData,
  currentStep,
  setCurrentStep,
  updateFormData,
  addRoomType,
  removeRoomType,
  addGalleryImage,
  removeGalleryImage,
  setCoverImage,
  toggleAmenity,
  onSubmit,
  isSubmitting,
}) => {
  const [amenities, setAmenities] = useState<AmenityRow[]>([]);
  const [roomDraft, setRoomDraft] = useState({
    name: '',
    description: '',
    basePrice: '6500',
    extraBedPrice: '1500',
    maxOccupancy: '2',
    bedType: 'King Bed',
    roomSize: '450 sq ft',
    totalRooms: '1',
    mealOptions: readMealOptions(null),
    datePricing: [] as DatePricing[],
  });
  const [ruleStart, setRuleStart] = useState('');
  const [ruleEnd, setRuleEnd] = useState('');
  const [rulePrice, setRulePrice] = useState('');
  const [ruleLabel, setRuleLabel] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('amenities')
      .select('id, name, category')
      .order('name')
      .then(({ data }) => {
        if (data) setAmenities(data);
      });
  }, []);

  const canProceed = () => {
    if (currentStep === 1) {
      return Boolean(
        formData.name && formData.description && formData.address && formData.city && formData.country
      );
    }
    if (currentStep === 2) {
      return Boolean(formData.coverImagePreview || formData.coverImage);
    }
    if (currentStep === 4) {
      return formData.roomTypes.length > 0;
    }
    return true;
  };

  const addDateRule = () => {
    if (!ruleStart || !ruleEnd || !rulePrice) return;
    setRoomDraft((prev) => ({
      ...prev,
      datePricing: [
        ...prev.datePricing,
        {
          id: crypto.randomUUID(),
          startDate: ruleStart,
          endDate: ruleEnd,
          price: Number(rulePrice) || 0,
          label: ruleLabel || `${ruleStart} to ${ruleEnd}`,
        },
      ],
    }));
    setRuleStart('');
    setRuleEnd('');
    setRulePrice('');
    setRuleLabel('');
  };

  const handleAddRoom = () => {
    if (!roomDraft.name.trim()) return;
    addRoomType({
      name: roomDraft.name.trim(),
      description: roomDraft.description.trim(),
      basePrice: Number(roomDraft.basePrice) || 0,
      extraBedPrice: Number(roomDraft.extraBedPrice) || 0,
      maxOccupancy: Math.max(1, Number(roomDraft.maxOccupancy) || 2),
      bedType: roomDraft.bedType,
      roomSize: roomDraft.roomSize,
      totalRooms: Math.max(1, Number(roomDraft.totalRooms) || 1),
      mealOptions: roomDraft.mealOptions,
      datePricing: roomDraft.datePricing,
    });
    setRoomDraft({
      name: '',
      description: '',
      basePrice: '6500',
      extraBedPrice: '1500',
      maxOccupancy: '2',
      bedType: 'King Bed',
      roomSize: '450 sq ft',
      totalRooms: '1',
      mealOptions: readMealOptions(null),
      datePricing: [],
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-6 md:py-8">
      <h1 className="font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
        {title}
      </h1>
      <p className="mt-1 text-sm text-[#5B6963] dark:text-[#9DB0A8]">{subtitle}</p>

      {/* Stepper */}
      <div className="mt-5 grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const active = currentStep === s.num;
          const done = currentStep > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setCurrentStep(s.num)}
              className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#D4653E] bg-[#FFF8F5] text-[#172722] dark:bg-[#1A2D26] dark:text-[#F4EFE6]'
                  : done
                  ? 'border-[#1A3B30]/30 bg-[#F4F0E8] text-[#1A3B30] dark:bg-[#14251F] dark:text-[#CBD5D0]'
                  : 'border-[#E5DFD4] bg-white text-[#74827C] dark:border-[#223930] dark:bg-[#101F1A]'
              }`}
            >
              <span className="truncate">
                {done ? '✓ ' : `${s.num}. `}
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step 1: Basic Info */}
      {currentStep === 1 && (
        <div className="mt-6 space-y-4 rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Property Name *</span>
              <input
                value={formData.name}
                onChange={(e) => updateFormData({ name: e.target.value })}
                placeholder="e.g., Villa Solitude Goa"
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Property Type</span>
              <select
                value={formData.propertyType}
                onChange={(e) => updateFormData({ propertyType: e.target.value })}
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              >
                {['villa', 'resort', 'hotel', 'apartment', 'lodge', 'heritage'].map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold">City *</span>
              <input
                value={formData.city}
                onChange={(e) => updateFormData({ city: e.target.value })}
                placeholder="Goa"
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Address *</span>
              <input
                value={formData.address}
                onChange={(e) => updateFormData({ address: e.target.value })}
                placeholder="Street address"
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">State</span>
              <input
                value={formData.state}
                onChange={(e) => updateFormData({ state: e.target.value })}
                placeholder="Goa"
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Country *</span>
              <input
                value={formData.country}
                onChange={(e) => updateFormData({ country: e.target.value })}
                placeholder="India"
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Contact Email</span>
              <input
                type="email"
                value={formData.contactEmail}
                onChange={(e) => updateFormData({ contactEmail: e.target.value })}
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold">Contact Phone</span>
              <input
                type="tel"
                value={formData.contactPhone}
                onChange={(e) => updateFormData({ contactPhone: e.target.value })}
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Google Maps Link</span>
              <input
                type="url"
                value={formData.googleMapLink}
                onChange={(e) => updateFormData({ googleMapLink: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-semibold">Description *</span>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => updateFormData({ description: e.target.value })}
                className="mt-1 w-full resize-none rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] p-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Step 2: Photos */}
      {currentStep === 2 && (
        <div className="mt-6 space-y-5 rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
          <div>
            <p className="text-xs font-semibold">Cover Photo *</p>
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBC2B3] bg-[#F4F0E8]/60 p-6 text-center hover:border-[#D4653E] dark:border-[#2E493E] dark:bg-[#1B3129]">
              {formData.coverImagePreview ? (
                <img
                  src={formData.coverImagePreview}
                  alt="Cover preview"
                  className="h-44 w-full rounded-xl object-cover"
                />
              ) : (
                <>
                  <Upload className="h-6 w-6 text-[#D4653E]" />
                  <span className="mt-2 text-xs font-medium">Tap to upload cover image</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setCoverImage(file);
                }}
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Gallery Photos</p>
              <label className="cursor-pointer text-xs font-semibold text-[#D4653E]">
                + Add Photo
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    Array.from(e.target.files || []).forEach(addGalleryImage);
                  }}
                />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {formData.galleryImages.map((img, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-xl">
                  <img src={img.preview} alt="Gallery" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(i)}
                    className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white"
                    aria-label="Remove photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Amenities */}
      {currentStep === 3 && (
        <div className="mt-6 rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
          <p className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
            Select property amenities (synced with database)
          </p>
          {amenities.length === 0 ? (
            <p className="mt-4 text-sm text-[#5B6963]">
              No database amenities found yet. You can continue to Room Types.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {amenities.map((a) => {
                const active = formData.amenities.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAmenity(a.id)}
                    className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3 text-left text-xs font-medium ${
                      active
                        ? 'border-[#1A3B30] bg-[#1A3B30] text-white dark:border-[#D4653E] dark:bg-[#D4653E]'
                        : 'border-[#E5DFD4] bg-[#FCFBF8] text-[#172722] dark:border-[#2A4238] dark:bg-[#0E1A16] dark:text-[#F4EFE6]'
                    }`}
                  >
                    <span className="truncate">{a.name}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Room Types */}
      {currentStep === 4 && (
        <div className="mt-6 space-y-5">
          {formData.roomTypes.length > 0 && (
            <div className="space-y-2.5">
              {formData.roomTypes.map((r) => (
                <div
                  key={r.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold">{r.name}</h3>
                    <p className="text-xs tabular-nums text-[#5B6963] dark:text-[#9DB0A8]">
                      ₹{r.basePrice.toLocaleString('en-IN')}/night · {r.maxOccupancy} guests ·{' '}
                      {r.totalRooms} rooms · {r.datePricing.length} seasonal rules
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRoomType(r.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    aria-label="Remove room type"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-4 rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
            <h3 className="font-serif text-2xl font-semibold">Add Room Type</h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="col-span-2 block">
                <span className="text-xs font-semibold">Room Name *</span>
                <input
                  value={roomDraft.name}
                  onChange={(e) => setRoomDraft({ ...roomDraft, name: e.target.value })}
                  placeholder="Deluxe Pool Suite"
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold">Base Price ₹/night</span>
                <input
                  type="number"
                  value={roomDraft.basePrice}
                  onChange={(e) => setRoomDraft({ ...roomDraft, basePrice: e.target.value })}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold">Extra Bed ₹/night</span>
                <input
                  type="number"
                  value={roomDraft.extraBedPrice}
                  onChange={(e) => setRoomDraft({ ...roomDraft, extraBedPrice: e.target.value })}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold">Max Occupancy</span>
                <input
                  type="number"
                  min={1}
                  value={roomDraft.maxOccupancy}
                  onChange={(e) => setRoomDraft({ ...roomDraft, maxOccupancy: e.target.value })}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold">Total Rooms</span>
                <input
                  type="number"
                  min={1}
                  value={roomDraft.totalRooms}
                  onChange={(e) => setRoomDraft({ ...roomDraft, totalRooms: e.target.value })}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
            </div>

            {/* Meal Plan Options */}
            <div className="border-t border-[#ECE6DA] pt-3 dark:border-[#223930]">
              <p className="text-xs font-semibold">Meal Plans</p>
              <div className="mt-2 space-y-2">
                {mealNames.map((meal) => (
                  <div key={meal} className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={roomDraft.mealOptions[meal].available}
                        onChange={(e) =>
                          setRoomDraft({
                            ...roomDraft,
                            mealOptions: {
                              ...roomDraft.mealOptions,
                              [meal]: {
                                ...roomDraft.mealOptions[meal],
                                available: e.target.checked,
                              },
                            },
                          })
                        }
                      />
                      {mealLabel(meal)}
                    </label>
                    {roomDraft.mealOptions[meal].available && (
                      <input
                        type="number"
                        min={0}
                        value={roomDraft.mealOptions[meal].price}
                        onChange={(e) =>
                          setRoomDraft({
                            ...roomDraft,
                            mealOptions: {
                              ...roomDraft.mealOptions,
                              [meal]: {
                                ...roomDraft.mealOptions[meal],
                                price: Number(e.target.value) || 0,
                              },
                            },
                          })
                        }
                        className="h-9 w-28 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs tabular-nums dark:border-[#2A4238]"
                        placeholder="₹ / guest"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Date-wise Pricing */}
            <div className="border-t border-[#ECE6DA] pt-3 dark:border-[#223930]">
              <p className="flex items-center gap-1.5 text-xs font-semibold">
                <CalendarDays className="h-3.5 w-3.5 text-[#D4653E]" />
                Date-Wise Pricing Overrides
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={ruleStart}
                  onChange={(e) => setRuleStart(e.target.value)}
                  className="h-10 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs dark:border-[#2A4238]"
                />
                <input
                  type="date"
                  value={ruleEnd}
                  onChange={(e) => setRuleEnd(e.target.value)}
                  className="h-10 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs dark:border-[#2A4238]"
                />
                <input
                  type="number"
                  placeholder="Price ₹"
                  value={rulePrice}
                  onChange={(e) => setRulePrice(e.target.value)}
                  className="h-10 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs tabular-nums dark:border-[#2A4238]"
                />
                <input
                  type="text"
                  placeholder="Label (Peak)"
                  value={ruleLabel}
                  onChange={(e) => setRuleLabel(e.target.value)}
                  className="h-10 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs dark:border-[#2A4238]"
                />
              </div>
              <button
                type="button"
                onClick={addDateRule}
                className="mt-2 text-xs font-semibold text-[#D4653E]"
              >
                + Add Date Override
              </button>
              {roomDraft.datePricing.length > 0 && (
                <p className="mt-1 text-[11px] text-[#5B6963]">
                  {roomDraft.datePricing.length} override(s) staged for this room.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddRoom}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#1A3B30] text-xs font-semibold text-white dark:bg-[#265041]"
            >
              <Plus className="h-4 w-4" />
              Add Room to Listing
            </button>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-6 flex gap-3">
        {currentStep > 1 && (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep - 1)}
            className="h-12 flex-1 rounded-xl border border-[#E5DFD4] text-sm font-semibold dark:border-[#2E493E]"
          >
            Back
          </button>
        )}
        {currentStep < 4 ? (
          <button
            type="button"
            disabled={!canProceed()}
            onClick={() => setCurrentStep(currentStep + 1)}
            className="h-12 flex-1 rounded-xl bg-[#D4653E] text-sm font-semibold text-white disabled:opacity-50"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={isSubmitting || formData.roomTypes.length === 0}
            onClick={onSubmit}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4653E] text-sm font-semibold text-white disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitLabel}
          </button>
        )}
      </div>
    </div>
  );
};
