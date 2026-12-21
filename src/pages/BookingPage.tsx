import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Users, Minus, Plus, Loader2, Check } from 'lucide-react';
import { format, differenceInDays, addDays } from 'date-fns';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getCuratedPropertyBySlug } from '@/data/properties';
import { mealLines, readMealOptions } from '@/lib/mealPricing';
import { stayTotal, type PriceRule } from '@/lib/roomPricing';
import { allocateGuests, extraBedTotal, requiredRooms } from '@/lib/guestPricing';
import { canEditCancelledBooking, resumedGuestDetails } from '@/lib/resumeBooking';
import { MealSelection, MealBreakdown } from '@/components/booking/MealControls';
import { ExtraRoomDialog } from '@/components/booking/ExtraRoomDialog';

interface BookingRoomType {
  id: string;
  name: string;
  base_price: number;
  max_occupancy: number;
  extra_bed_price: number;
  meal_options: unknown;
  total_rooms: number;
  image_url: string | null;
  description: string | null;
}

interface BookingProperty {
  id: string;
  name: string;
  city: string;
  address: string;
  cover_image: string | null;
  isLive: boolean;
}

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const propertySlug = searchParams.get('property') || '';
  const initialRoomId = searchParams.get('room') || '';
  const resumeId = searchParams.get('resume') || '';

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resumeReady, setResumeReady] = useState(false);
  const [property, setProperty] = useState<BookingProperty | null>(null);
  const [roomTypes, setRoomTypes] = useState<BookingRoomType[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<BookingRoomType | null>(null);
  const [priceRules, setPriceRules] = useState<PriceRule[]>([]);

  const [selectedMeals, setSelectedMeals] = useState<string[]>(
    (searchParams.get('meals') || '').split(',').filter(Boolean)
  );
  const [roomCount, setRoomCount] = useState(
    Math.max(1, parseInt(searchParams.get('rooms') || '1', 10) || 1)
  );
  const [pendingGuests, setPendingGuests] = useState<number | null>(null);
  const [pendingAdults, setPendingAdults] = useState<number | null>(null);
  const [pendingRoom, setPendingRoom] = useState<BookingRoomType | null>(null);

  const [formData, setFormData] = useState({
    checkIn: searchParams.get('checkIn') || format(addDays(new Date(), 1), 'yyyy-MM-dd'),
    checkOut: searchParams.get('checkOut') || format(addDays(new Date(), 3), 'yyyy-MM-dd'),
    adults: Math.max(1, parseInt(searchParams.get('guests') || '2', 10) || 2),
    children: 0,
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    specialRequests: '',
  });

  useEffect(() => {
    if (user?.email && !formData.email) {
      setFormData((prev) => ({ ...prev, email: user.email || '' }));
    }
  }, [user, formData.email]);

  useEffect(() => {
    if (!authLoading && !user) {
      showToast({
        title: 'Sign in required',
        description: 'Please sign in to complete and sync your booking.',
        variant: 'error',
      });
      const current = `/booking?${searchParams.toString()}`;
      navigate(`/auth?redirect=${encodeURIComponent(current)}`);
    }
  }, [user, authLoading, navigate, showToast, searchParams]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!propertySlug) {
        setLoading(false);
        return;
      }
      if (resumeId && !user) return;

      try {
        let savedBooking: Record<string, unknown> | null = null;
        if (resumeId && user && isSupabaseConfigured) {
          const { data, error } = await supabase
            .from('bookings')
            .select('*')
            .eq('id', resumeId)
            .eq('user_id', user.id)
            .single();
          if (error) throw error;
          if (!canEditCancelledBooking(data)) {
            throw new Error('Only cancelled unpaid bookings can be edited and reconfirmed.');
          }
          savedBooking = data as unknown as Record<string, unknown>;
        }

        const isUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(propertySlug);

        if (isSupabaseConfigured && isUuid) {
          const { data: prop } = await supabase
            .from('properties')
            .select('id, name, city, address, cover_image')
            .eq('id', propertySlug)
            .maybeSingle();

          if (prop && mounted) {
            setProperty({ ...prop, isLive: true });
            const { data: rooms } = await supabase
              .from('room_types')
              .select('*')
              .eq('property_id', prop.id);

            const roomList = (rooms || []) as BookingRoomType[];
            setRoomTypes(roomList);

            if (roomList.length) {
              const targetRoomId = (savedBooking?.room_type_id as string) || initialRoomId;
              const match = roomList.find((r) => r.id === targetRoomId) || roomList[0];
              setSelectedRoom(match);

              const { data: rules } = await supabase
                .from('room_pricing')
                .select('room_type_id, start_date, end_date, price')
                .in(
                  'room_type_id',
                  roomList.map((r) => r.id)
                );
              if (mounted) setPriceRules((rules as PriceRule[]) || []);
            }

            if (savedBooking) {
              const details = resumedGuestDetails(savedBooking as never);
              setFormData((prev) => ({ ...prev, ...details }));
              setRoomCount(Number(savedBooking.room_count) || 1);
              setSelectedMeals((savedBooking.selected_meals as string[]) || []);
              setResumeReady(true);
            }
            setLoading(false);
            return;
          }
        }

        // Fallback to curated stay info
        const curated = getCuratedPropertyBySlug(propertySlug);
        if (curated && mounted) {
          setProperty({
            id: curated.id,
            name: curated.name,
            city: curated.city,
            address: curated.location,
            cover_image: curated.image,
            isLive: false,
          });
          const mappedRooms: BookingRoomType[] = curated.rooms.map((r) => ({
            id: r.id,
            name: r.name,
            base_price: r.price,
            max_occupancy: r.maxGuests,
            extra_bed_price: r.extraBedPrice || 1500,
            meal_options: r.mealOptions || {
              breakfast: { available: true, price: 0 },
              lunch: { available: true, price: 650 },
              dinner: { available: true, price: 850 },
            },
            total_rooms: r.totalRooms || 4,
            image_url: r.image,
            description: r.description,
          }));
          setRoomTypes(mappedRooms);
          setSelectedRoom(mappedRooms.find((r) => r.id === initialRoomId) || mappedRooms[0] || null);
        }
      } catch (err) {
        console.error('Booking load error:', err);
        showToast({
          title: 'Could not load booking',
          description: err instanceof Error ? err.message : 'Please try again.',
          variant: 'error',
        });
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [propertySlug, initialRoomId, resumeId, user, showToast]);

  const guestCount = formData.adults + formData.children;
  const totalNights =
    formData.checkIn && formData.checkOut
      ? Math.max(0, differenceInDays(new Date(formData.checkOut), new Date(formData.checkIn)))
      : 0;
  const allocation = selectedRoom
    ? allocateGuests(guestCount, selectedRoom.max_occupancy, roomCount)
    : null;
  const roomSubtotal =
    selectedRoom && totalNights > 0
      ? stayTotal(selectedRoom.id, selectedRoom.base_price, formData.checkIn, formData.checkOut, priceRules) *
        roomCount
      : 0;
  const extraCharge = selectedRoom
    ? extraBedTotal(
        guestCount,
        selectedRoom.max_occupancy,
        roomCount,
        selectedRoom.extra_bed_price,
        totalNights
      )
    : 0;
  const mealOpts = readMealOptions(selectedRoom?.meal_options);
  const meals = mealLines(mealOpts, selectedMeals, guestCount, totalNights);
  const mealTotal = meals.reduce((sum, l) => sum + l.total, 0);
  const subtotal = roomSubtotal + extraCharge + mealTotal;
  const taxes = Math.round(subtotal * 0.18);
  const totalPrice = subtotal + taxes;
  const nightlyRate = totalNights > 0 ? Math.round(roomSubtotal / (totalNights * roomCount)) : selectedRoom?.base_price || 0;

  const ensureRoomCapacity = (nextAdults: number, nextChildren: number, room = selectedRoom) => {
    const total = nextAdults + nextChildren;
    if (!room) return true;
    if (total > room.max_occupancy * roomCount) {
      setPendingAdults(nextAdults);
      setPendingGuests(total);
      setPendingRoom(room);
      return false;
    }
    return true;
  };

  const handleGuestsChange = (field: 'adults' | 'children', delta: number) => {
    const nextAdults =
      field === 'adults' ? Math.max(1, formData.adults + delta) : formData.adults;
    const nextChildren =
      field === 'children' ? Math.max(0, formData.children + delta) : formData.children;
    if (ensureRoomCapacity(nextAdults, nextChildren)) {
      setFormData((prev) => ({ ...prev, adults: nextAdults, children: nextChildren }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !property || !selectedRoom) return;

    if (!property.isLive) {
      showToast({
        title: 'Demo Showcase Stay',
        description:
          'This curated sample villa is for preview. Select a live published property or list one in Host Portal to create a synced DB booking.',
        variant: 'default',
      });
      return;
    }

    if (!allocation) {
      setPendingGuests(guestCount);
      setPendingAdults(formData.adults);
      setPendingRoom(selectedRoom);
      return;
    }

    if (totalNights <= 0 || formData.checkIn < format(new Date(), 'yyyy-MM-dd')) {
      showToast({ title: 'Please select valid future dates', variant: 'error' });
      setStep(1);
      return;
    }

    if (resumeId && !resumeReady) return;

    setSubmitting(true);
    try {
      const bookingInput = {
        user_id: user.id,
        property_id: property.id,
        room_type_id: selectedRoom.id,
        check_in: formData.checkIn,
        check_out: formData.checkOut,
        guests_count: guestCount,
        room_count: roomCount,
        extra_bed_total: extraCharge,
        selected_meals: meals.map((l) => l.meal),
        guest_name: `${formData.firstName} ${formData.lastName}`.trim(),
        guest_email: formData.email.trim(),
        guest_phone: formData.phone.trim() || null,
        special_requests: formData.specialRequests.trim() || null,
        total_amount: totalPrice,
        status: 'pending',
      };

      const { error } = resumeId
        ? await supabase.rpc('edit_and_resume_my_booking', {
            _booking_id: resumeId,
            _room_type_id: selectedRoom.id,
            _check_in: formData.checkIn,
            _check_out: formData.checkOut,
            _guests_count: guestCount,
            _room_count: roomCount,
            _selected_meals: bookingInput.selected_meals,
            _guest_name: bookingInput.guest_name,
            _guest_email: bookingInput.guest_email,
            _guest_phone: bookingInput.guest_phone || '',
            _special_requests: bookingInput.special_requests || '',
          })
        : await supabase.from('bookings').insert(bookingInput);

      if (error) throw error;

      showToast({
        title: resumeId ? 'Booking Reconfirmed!' : 'Booking Submitted!',
        description: 'Your booking is now live across both web and Android.',
        variant: 'success',
      });
      navigate('/my-bookings');
    } catch (err) {
      showToast({
        title: 'Booking failed',
        description: err instanceof Error ? err.message : 'Unable to save booking.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4653E]" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold">No stay selected</h1>
        <p className="mt-2 text-sm text-[#5B6963]">
          Pick a villa or resort first to start your reservation.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#1A3B30] px-6 text-sm font-semibold text-white"
        >
          Browse Stays
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 md:px-6 md:py-10">
      <button
        type="button"
        onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5DFD4] bg-white px-3 text-xs font-semibold text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
      >
        <ArrowLeft className="h-4 w-4" />
        {step > 1 ? 'Previous step' : 'Back'}
      </button>

      <div className="mt-4">
        <p className="text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
          {resumeId ? 'Editing cancelled booking' : 'New reservation'} · {property.city}
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
          {property.name}
        </h1>
      </div>

      {/* Stepper */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          { num: 1, label: 'Dates & Guests' },
          { num: 2, label: 'Room & Meals' },
          { num: 3, label: 'Guest & Review' },
        ].map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => (done ? setStep(s.num) : undefined)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                active
                  ? 'border-[#D4653E] bg-[#FFF8F5] text-[#172722] dark:bg-[#1A2D26] dark:text-[#F4EFE6]'
                  : done
                  ? 'border-[#1A3B30]/30 bg-[#F4F0E8] text-[#1A3B30] dark:border-[#2E493E] dark:bg-[#14251F] dark:text-[#CBD5D0]'
                  : 'border-[#E5DFD4] bg-white text-[#74827C] dark:border-[#20352D] dark:bg-[#101F1A]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {done ? <Check className="h-3.5 w-3.5 text-[#1A3B30] dark:text-[#D8B46C]" /> : <span className="tabular-nums">{s.num}.</span>}
                <span className="truncate">{s.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step 1: Dates & Guests */}
      {step === 1 && (
        <div className="mt-6 space-y-5">
          <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[#D4653E]" />
              <h2 className="font-serif text-2xl font-semibold">Select Dates</h2>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  Check-in
                </span>
                <input
                  type="date"
                  value={formData.checkIn}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  Check-out
                </span>
                <input
                  type="date"
                  value={formData.checkOut}
                  min={formData.checkIn}
                  onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
            </div>
            <p className="mt-3 text-xs tabular-nums text-[#5B6963] dark:text-[#9DB0A8]">
              {totalNights > 0 ? `${totalNights} night(s) selected` : 'Choose valid check-out date'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#D4653E]" />
              <h2 className="font-serif text-2xl font-semibold">Guests & Rooms</h2>
            </div>

            <div className="mt-4 divide-y divide-[#ECE6DA] dark:divide-[#223930]">
              {[
                { label: 'Adults', sub: 'Ages 13+', field: 'adults' as const, value: formData.adults },
                { label: 'Children', sub: 'Ages 2–12', field: 'children' as const, value: formData.children },
              ].map((row) => (
                <div key={row.field} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold">{row.label}</p>
                    <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">{row.sub}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleGuestsChange(row.field, -1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] dark:border-[#2E493E]"
                      aria-label={`Decrease ${row.label}`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center text-base font-semibold tabular-nums">
                      {row.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleGuestsChange(row.field, 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] dark:border-[#2E493E]"
                      aria-label={`Increase ${row.label}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={totalNights <= 0}
            onClick={() => setStep(2)}
            className="h-12 w-full rounded-xl bg-[#D4653E] text-sm font-semibold text-white transition-colors hover:bg-[#B9512D] disabled:opacity-50"
          >
            Continue to Room & Meals
          </button>
        </div>
      )}

      {/* Step 2: Room & Meals */}
      {step === 2 && (
        <div className="mt-6 space-y-5">
          <div className="space-y-3">
            {roomTypes.map((room) => {
              const selected = room.id === selectedRoom?.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    setSelectedRoom(room);
                    if (guestCount > room.max_occupancy * roomCount) {
                      setRoomCount(requiredRooms(guestCount, room.max_occupancy));
                    }
                  }}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left ${
                    selected
                      ? 'border-[#D4653E] bg-[#FFF8F5] dark:bg-[#1A2D26]'
                      : 'border-[#E5DFD4] bg-white dark:border-[#243B32] dark:bg-[#14251F]'
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold">{room.name}</h3>
                    <p className="mt-0.5 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                      Base {room.max_occupancy} guests (+1 extra bed) · ₹
                      {room.extra_bed_price.toLocaleString('en-IN')}/night extra bed
                    </p>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="font-serif text-xl font-semibold text-[#1A3B30] dark:text-[#F4EFE6]">
                      ₹{Number(room.base_price).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#5B6963]">/ night</p>
                  </div>
                </button>
              );
            })}
          </div>

          <MealSelection options={mealOpts} selected={selectedMeals} onChange={setSelectedMeals} />

          <button
            type="button"
            onClick={() => {
              if (!allocation && selectedRoom) {
                setPendingGuests(guestCount);
                setPendingAdults(formData.adults);
                setPendingRoom(selectedRoom);
              } else {
                setStep(3);
              }
            }}
            className="h-12 w-full rounded-xl bg-[#D4653E] text-sm font-semibold text-white hover:bg-[#B9512D]"
          >
            Continue to Guest Details
          </button>
        </div>
      )}

      {/* Step 3: Guest Details & Live Summary */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
            <h2 className="font-serif text-2xl font-semibold">Guest Details</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  First Name *
                </span>
                <input
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="mt-1 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  Last Name
                </span>
                <input
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="mt-1 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  Email *
                </span>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                  Phone *
                </span>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 h-12 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
                />
              </label>
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                Special Requests
              </span>
              <textarea
                rows={3}
                value={formData.specialRequests}
                onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                placeholder="Airport pickup, dietary preferences, celebration setup..."
                className="mt-1 w-full resize-none rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] p-3 text-sm focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238] dark:bg-[#0E1A16]"
              />
            </label>
          </div>

          {/* Summary */}
          <div className="rounded-2xl border border-[#E5DFD4] bg-[#F4F0E8]/80 p-5 dark:border-[#243B32] dark:bg-[#172B24]">
            <h3 className="font-serif text-2xl font-semibold">Booking Summary</h3>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#5B6963] dark:text-[#9DB0A8]">Room</span>
                <span className="font-medium">
                  {selectedRoom?.name} × {roomCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6963] dark:text-[#9DB0A8]">Dates</span>
                <span className="tabular-nums">
                  {formData.checkIn} → {formData.checkOut}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5B6963] dark:text-[#9DB0A8]">Avg. nightly rate</span>
                <span className="tabular-nums">₹{nightlyRate.toLocaleString('en-IN')}</span>
              </div>
              {allocation?.map((count, i) => (
                <div key={i} className="flex justify-between text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                  <span>Room {i + 1}</span>
                  <span>
                    {count} guests
                    {selectedRoom && count > selectedRoom.max_occupancy ? ' · 1 extra bed' : ''}
                  </span>
                </div>
              ))}
              <div className="flex justify-between">
                <span className="text-[#5B6963] dark:text-[#9DB0A8]">
                  Rooms ({roomCount} × {totalNights} nights)
                </span>
                <span className="tabular-nums">₹{roomSubtotal.toLocaleString('en-IN')}</span>
              </div>
              {extraCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#5B6963] dark:text-[#9DB0A8]">Extra bed charge</span>
                  <span className="tabular-nums">₹{extraCharge.toLocaleString('en-IN')}</span>
                </div>
              )}
              <MealBreakdown value={meals} />
              <div className="flex justify-between">
                <span className="text-[#5B6963] dark:text-[#9DB0A8]">Taxes & Fees (18% GST)</span>
                <span className="tabular-nums">₹{taxes.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-[#D8CFC0] pt-3 font-semibold dark:border-[#2E493E]">
                <span>Total Payable</span>
                <span className="font-serif text-2xl tabular-nums text-[#1A3B30] dark:text-[#F4EFE6]">
                  ₹{totalPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D4653E] text-sm font-semibold text-white hover:bg-[#B9512D] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : resumeId ? (
              'Reconfirm Booking'
            ) : (
              'Confirm Booking Request'
            )}
          </button>
        </form>
      )}

      <ExtraRoomDialog
        guests={pendingGuests}
        capacity={(pendingRoom || selectedRoom)?.max_occupancy || 2}
        totalRooms={(pendingRoom || selectedRoom)?.total_rooms || 1}
        onClose={() => {
          setPendingGuests(null);
          setPendingRoom(null);
          setPendingAdults(null);
        }}
        onConfirm={(count, rooms) => {
          setRoomCount(rooms);
          setFormData((prev) => ({
            ...prev,
            adults: pendingAdults ?? count,
            children: Math.max(0, count - (pendingAdults ?? count)),
          }));
          setPendingGuests(null);
          setPendingRoom(null);
          setPendingAdults(null);
        }}
      />
    </div>
  );
};
