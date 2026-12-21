import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  Heart,
  Users,
  BedDouble,
  Maximize2,
  Check,
  ChevronLeft,
  ChevronRight,
  Share2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { getCuratedPropertyBySlug, heroVilla, type Property, type Room } from '@/data/properties';
import { useFavorites } from '@/hooks/useFavorites';
import { useToast } from '@/contexts/ToastContext';
import { readMealOptions, mealLines } from '@/lib/mealPricing';
import { stayTotal, type PriceRule } from '@/lib/roomPricing';
import { extraBedTotal, requiredRooms } from '@/lib/guestPricing';
import { MealSelection } from '@/components/booking/MealControls';
import { SafeImage } from '@/components/ui/SafeImage';
import { format, addDays, differenceInDays } from 'date-fns';

export const PropertyDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState<Property | null>(null);
  const [priceRules, setPriceRules] = useState<PriceRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [checkIn, setCheckIn] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [checkOut, setCheckOut] = useState(format(addDays(new Date(), 3), 'yyyy-MM-dd'));
  const [guests, setGuests] = useState(2);
  const [selectedMeals, setSelectedMeals] = useState<string[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }

      try {
        // Attempt UUID lookup in live Supabase first
        const isUuid =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);

        if (isSupabaseConfigured && isUuid) {
          const { data } = await supabase
            .from('properties')
            .select(
              `
              *,
              property_images(image_url, display_order),
              property_amenities(amenities(name)),
              room_types(*)
            `
            )
            .eq('id', slug)
            .maybeSingle();

          if (data && mounted) {
            const gallery = ((data as { property_images?: { image_url: string }[] }).property_images || []).map(
              (img) => img.image_url
            );
            const images = [data.cover_image, ...gallery].filter(Boolean) as string[];
            const amenities = (
              (data as { property_amenities?: { amenities?: { name: string } | null }[] })
                .property_amenities || []
            )
              .map((pa) => pa.amenities?.name)
              .filter(Boolean) as string[];

            const roomsRaw = ((data as { room_types?: Record<string, unknown>[] }).room_types || []);
            const rooms: Room[] = roomsRaw.map((rt) => ({
              id: String(rt.id),
              name: String(rt.name),
              description: String(rt.description || 'Comfortable stay with curated amenities'),
              image: String(rt.image_url || data.cover_image || heroVilla),
              price: Number(rt.base_price) || 5000,
              maxGuests: Number(rt.max_occupancy) || 2,
              extraBedPrice: Number(rt.extra_bed_price) || 0,
              mealOptions: readMealOptions(rt.meal_options),
              totalRooms: Number(rt.total_rooms) || 1,
              beds: 1,
              baths: 1,
              size: Number(String(rt.room_size || '420').replace(/\D/g, '')) || 420,
              bedType: String(rt.bed_type || 'King Bed'),
              amenities: ['AC', 'WiFi'],
            }));

            const mapped: Property = {
              id: data.id,
              slug: data.id,
              name: data.name,
              type: (data.property_type as Property['type']) || 'villa',
              description: data.description || '',
              shortDescription: (data.description || '').slice(0, 120),
              location: `${data.city}, ${data.state || data.country}`,
              city: data.city,
              state: data.state || data.country,
              image: images[0] || heroVilla,
              images: images.length ? images : [heroVilla],
              rating: data.rating ? Number(data.rating) : 4.8,
              reviewCount: data.review_count || 0,
              priceFrom: rooms.length ? Math.min(...rooms.map((r) => r.price)) : 5000,
              amenities: amenities.length ? amenities : ['Free WiFi', 'Parking', 'AC'],
              highlights: ['Verified Estate', 'Instant Sync'],
              rooms: rooms.length
                ? rooms
                : [
                    {
                      id: 'default',
                      name: 'Standard Room',
                      description: 'Comfortable room with all essentials',
                      image: heroVilla,
                      price: 5000,
                      maxGuests: 2,
                      beds: 1,
                      baths: 1,
                      size: 400,
                      amenities: ['Free WiFi', 'AC'],
                    },
                  ],
              featured: Boolean(data.is_featured),
              verified: true,
              isLive: true,
            };

            setProperty(mapped);
            setSelectedRoomId(mapped.rooms[0]?.id || '');

            const roomIds = roomsRaw.map((rt) => String(rt.id));
            if (roomIds.length) {
              const { data: rules } = await supabase
                .from('room_pricing')
                .select('room_type_id, start_date, end_date, price')
                .in('room_type_id', roomIds);
              if (mounted) setPriceRules((rules as PriceRule[]) || []);
            }
            setLoading(false);
            return;
          }
        }

        const curated = getCuratedPropertyBySlug(slug);
        if (mounted) {
          setProperty(curated || null);
          setSelectedRoomId(curated?.rooms[0]?.id || '');
        }
      } catch (err) {
        console.error('Property detail load error:', err);
        const curated = slug ? getCuratedPropertyBySlug(slug) : undefined;
        if (mounted) {
          setProperty(curated || null);
          setSelectedRoomId(curated?.rooms[0]?.id || '');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 px-4 py-8">
        <div className="aspect-[16/10] animate-pulse rounded-3xl bg-[#F4F0E8] dark:bg-[#14251F]" />
        <div className="h-8 w-2/3 animate-pulse rounded-xl bg-[#F4F0E8] dark:bg-[#14251F]" />
        <div className="h-32 animate-pulse rounded-2xl bg-[#F4F0E8] dark:bg-[#14251F]" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
          Stay not found
        </h1>
        <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
          This listing may have been unpublished or moved.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-[#1A3B30] px-6 text-sm font-semibold text-white"
        >
          Browse All Stays
        </Link>
      </div>
    );
  }

  const activeRoom = property.rooms.find((r) => r.id === selectedRoomId) || property.rooms[0];
  const nights =
    checkIn && checkOut ? Math.max(0, differenceInDays(new Date(checkOut), new Date(checkIn))) : 0;
  const roomsNeeded = activeRoom ? requiredRooms(guests, activeRoom.maxGuests) : 1;
  const baseRoomTotal = activeRoom
    ? nights > 0
      ? stayTotal(activeRoom.id, activeRoom.price, checkIn, checkOut, priceRules) * roomsNeeded
      : activeRoom.price * roomsNeeded
    : 0;
  const extraBed = activeRoom
    ? extraBedTotal(guests, activeRoom.maxGuests, roomsNeeded, activeRoom.extraBedPrice || 0, nights)
    : 0;
  const mealOpts = activeRoom?.mealOptions || readMealOptions(null);
  const meals = mealLines(mealOpts, selectedMeals, guests, nights);
  const mealTotal = meals.reduce((sum, l) => sum + l.total, 0);
  const subtotal = baseRoomTotal + extraBed + mealTotal;
  const taxes = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + taxes;

  const handleBookNow = () => {
    const params = new URLSearchParams({
      property: property.slug,
      checkIn,
      checkOut,
      guests: String(guests),
      rooms: String(roomsNeeded),
    });
    if (activeRoom) params.set('room', activeRoom.id);
    if (selectedMeals.length) params.set('meals', selectedMeals.join(','));
    navigate(`/booking?${params.toString()}`);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: property.name,
          text: `Check out ${property.name} on BapusVilla`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast({ title: 'Link copied', variant: 'success' });
      }
    } catch {
      // user cancelled share
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-3 md:px-6 md:pt-6">
      {/* Top Contextual Bar */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5DFD4] bg-white px-3 text-xs font-semibold text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] bg-white text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
            aria-label="Share property"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] bg-white text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
            aria-label="Save stay"
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorite(property.id) ? 'fill-[#D4653E] text-[#D4653E]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Gallery */}
      <div className="relative overflow-hidden rounded-3xl bg-[#F4F0E8] dark:bg-[#14251F]">
        <div className="aspect-[16/10] w-full md:aspect-[21/9]">
          <SafeImage
            src={property.images[activePhoto] || property.image}
            alt={property.name}
            className="h-full w-full object-cover"
          />
        </div>
        {property.images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActivePhoto((i) => (i - 1 + property.images.length) % property.images.length)
              }
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#172722] shadow-md"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActivePhoto((i) => (i + 1) % property.images.length)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#172722] shadow-md"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 right-3 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-medium tabular-nums text-white">
              {activePhoto + 1} / {property.images.length}
            </div>
          </>
        )}
      </div>

      {/* Main Split Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium capitalize text-[#5B6963] dark:text-[#9DB0A8]">
              {property.type} · {property.city}, {property.state}
              {property.isLive ? ' · Live listing' : ''}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
              {property.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
              <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-[#172722] dark:text-[#F4EFE6]">
                <Star className="h-4 w-4 fill-[#C6973F] text-[#C6973F]" />
                {property.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{property.reviewCount} reviews</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {property.location}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#394842] md:text-base dark:text-[#CBD5D0]">
              {property.description}
            </p>
          </div>

          {/* Amenities */}
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
              Amenities
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 text-sm text-[#394842] dark:text-[#CBD5D0]"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#D4653E]" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rooms Selector */}
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
              Choose Your Room
            </h2>
            <div className="mt-4 space-y-3">
              {property.rooms.map((room) => {
                const selected = room.id === activeRoom?.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`flex w-full flex-col gap-3 rounded-2xl border p-3 text-left transition-all sm:flex-row sm:items-center ${
                      selected
                        ? 'border-[#D4653E] bg-[#FFF8F5] dark:bg-[#1A2D26]'
                        : 'border-[#E5DFD4] bg-white hover:border-[#CBC2B3] dark:border-[#243B32] dark:bg-[#14251F]'
                    }`}
                  >
                    <SafeImage
                      src={room.image}
                      alt={room.name}
                      className="h-36 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-28"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                          {room.name}
                        </h3>
                        <span className="shrink-0 font-serif text-lg font-semibold tabular-nums text-[#1A3B30] dark:text-[#F4EFE6]">
                          ₹{room.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                        {room.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" /> Up to {room.maxGuests}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5" /> {room.bedType || `${room.beds} bed`}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Maximize2 className="h-3.5 w-3.5" /> {room.size} sq ft
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <MealSelection options={mealOpts} selected={selectedMeals} onChange={setSelectedMeals} />
        </div>

        {/* Desktop Booking Summary Card */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24 rounded-3xl border border-[#E5DFD4] bg-white p-6 shadow-sm dark:border-[#243B32] dark:bg-[#14251F]">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="font-serif text-3xl font-semibold tabular-nums text-[#1A3B30] dark:text-[#F4EFE6]">
                  ₹{(activeRoom?.price || property.priceFrom).toLocaleString('en-IN')}
                </span>
                <span className="ml-1 text-sm text-[#5B6963] dark:text-[#9DB0A8]">/ night</span>
              </div>
              <span className="text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
                {activeRoom?.name}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
                  Check-in
                </span>
                <input
                  type="date"
                  value={checkIn}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-transparent px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238]"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">
                  Check-out
                </span>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-transparent px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238]"
                />
              </label>
            </div>

            <label className="mt-3 block">
              <span className="text-xs font-medium text-[#5B6963] dark:text-[#9DB0A8]">Guests</span>
              <input
                type="number"
                min={1}
                max={20}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-transparent px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#2A4238]"
              />
            </label>

            {nights > 0 && (
              <div className="mt-5 space-y-2 border-t border-[#ECE6DA] pt-4 text-sm dark:border-[#243B32]">
                <div className="flex justify-between">
                  <span className="text-[#5B6963] dark:text-[#9DB0A8]">
                    {roomsNeeded} {roomsNeeded === 1 ? 'room' : 'rooms'} × {nights}{' '}
                    {nights === 1 ? 'night' : 'nights'}
                  </span>
                  <span className="tabular-nums">₹{baseRoomTotal.toLocaleString('en-IN')}</span>
                </div>
                {extraBed > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#5B6963] dark:text-[#9DB0A8]">Extra bed charge</span>
                    <span className="tabular-nums">₹{extraBed.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {mealTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#5B6963] dark:text-[#9DB0A8]">Selected meals</span>
                    <span className="tabular-nums">₹{mealTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#5B6963] dark:text-[#9DB0A8]">Taxes & GST (18%)</span>
                  <span className="tabular-nums">₹{taxes.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t border-[#ECE6DA] pt-3 font-semibold dark:border-[#243B32]">
                  <span>Estimated Total</span>
                  <span className="font-serif text-xl tabular-nums text-[#1A3B30] dark:text-[#F4EFE6]">
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleBookNow}
              className="mt-5 h-12 w-full rounded-xl bg-[#D4653E] text-sm font-semibold text-white transition-colors hover:bg-[#B9512D]"
            >
              Continue to Booking
            </button>
            <p className="mt-3 text-center text-xs text-[#5B6963] dark:text-[#9DB0A8]">
              Address & host phone unlock securely after payment.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Booking Bar */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-50 border-t border-[#E5DFD4] bg-[#FCFBF8]/96 px-4 py-3 backdrop-blur-md lg:hidden dark:border-[#223930] dark:bg-[#0E1A16]/96">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate font-serif text-2xl font-semibold tabular-nums leading-none text-[#1A3B30] dark:text-[#F4EFE6]">
              ₹{(nights > 0 ? grandTotal : activeRoom?.price || property.priceFrom).toLocaleString('en-IN')}
            </p>
            <p className="mt-1 truncate text-[11px] text-[#5B6963] dark:text-[#9DB0A8]">
              {nights > 0 ? `${nights} nights incl. GST` : 'Per night'} · {roomsNeeded}{' '}
              {roomsNeeded === 1 ? 'room' : 'rooms'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBookNow}
            className="h-12 shrink-0 rounded-xl bg-[#D4653E] px-6 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
          >
            Reserve Stay
          </button>
        </div>
      </div>
    </div>
  );
};
