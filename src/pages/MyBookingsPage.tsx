import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Users,
  CreditCard,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  Mail,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useRazorpay } from '@/hooks/useRazorpay';
import { canViewPropertyDetails } from '@/lib/bookingDetails';
import { canEditCancelledBooking } from '@/lib/resumeBooking';
import { readMealLines } from '@/lib/mealPricing';
import { MealBreakdown } from '@/components/booking/MealControls';

interface BookingRow {
  id: string;
  property_id: string;
  room_type_id: string;
  check_in: string;
  check_out: string;
  guests_count: number;
  room_count: number;
  guest_allocation: number[] | null;
  extra_bed_total: number;
  meal_details: unknown;
  meal_total: number;
  total_amount: number;
  status: string;
  payment_status: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string | null;
  special_requests: string | null;
  created_at: string;
  property_name: string;
  property_city: string;
  property_address: string;
  property_state: string | null;
  property_country: string;
  property_google_map_link: string | null;
  property_contact_email: string | null;
  property_contact_phone: string | null;
  owner_email: string | null;
  owner_phone: string | null;
  room_name: string;
}

export const MyBookingsPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const { initiatePayment, isLoading: paymentLoading } = useRazorpay();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [cancelTarget, setCancelTarget] = useState<BookingRow | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          id,
          property_id,
          room_type_id,
          check_in,
          check_out,
          guests_count,
          room_count,
          guest_allocation,
          extra_bed_total,
          meal_details,
          meal_total,
          total_amount,
          status,
          payment_status,
          guest_name,
          guest_email,
          guest_phone,
          special_requests,
          created_at,
          properties!inner(name, city, address, country, state, owner_id, google_map_link, contact_email, contact_phone),
          room_types!inner(name)
        `
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const rows = (data || []) as unknown as Array<Record<string, unknown>>;
      const ownerIds = [
        ...new Set(
          rows
            .map((b) => (b.properties as Record<string, unknown> | null)?.owner_id as string | undefined)
            .filter(Boolean)
        ),
      ] as string[];

      const ownerMap: Record<string, { email: string; phone: string | null }> = {};
      if (ownerIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, email, phone')
          .in('id', ownerIds);
        (profiles || []).forEach((p) => {
          ownerMap[p.id] = { email: p.email, phone: p.phone };
        });
      }

      setBookings(
        rows.map((b) => {
          const prop = (b.properties || {}) as Record<string, unknown>;
          const rt = (b.room_types || {}) as Record<string, unknown>;
          const owner = ownerMap[String(prop.owner_id || '')];
          return {
            id: String(b.id),
            property_id: String(b.property_id),
            room_type_id: String(b.room_type_id),
            check_in: String(b.check_in),
            check_out: String(b.check_out),
            guests_count: Number(b.guests_count),
            room_count: Number(b.room_count),
            guest_allocation: (b.guest_allocation as number[]) || null,
            extra_bed_total: Number(b.extra_bed_total) || 0,
            meal_details: b.meal_details,
            meal_total: Number(b.meal_total) || 0,
            total_amount: Number(b.total_amount) || 0,
            status: String(b.status),
            payment_status: String(b.payment_status),
            guest_name: String(b.guest_name),
            guest_email: String(b.guest_email),
            guest_phone: (b.guest_phone as string) || null,
            special_requests: (b.special_requests as string) || null,
            created_at: String(b.created_at),
            property_name: String(prop.name || 'Property'),
            property_city: String(prop.city || ''),
            property_address: String(prop.address || ''),
            property_state: (prop.state as string) || null,
            property_country: String(prop.country || 'India'),
            property_google_map_link: (prop.google_map_link as string) || null,
            property_contact_email: (prop.contact_email as string) || null,
            property_contact_phone: (prop.contact_phone as string) || null,
            owner_email: owner?.email || null,
            owner_phone: owner?.phone || null,
            room_name: String(rt.name || 'Room'),
          };
        })
      );
    } catch (err) {
      console.error('Error fetching bookings:', err);
      showToast({
        title: 'Could not load trips',
        description: err instanceof Error ? err.message : 'Please refresh.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!authLoading && !user) {
      setLoading(false);
      return;
    }
    fetchBookings();

    if (!user || !isSupabaseConfigured) return;

    const channel = supabase
      .channel(`user-bookings-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'bookings', filter: `user_id=eq.${user.id}` },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, authLoading, fetchBookings]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { error } = await supabase.rpc('cancel_my_booking', { _booking_id: cancelTarget.id });
      if (error) throw error;
      setBookings((prev) =>
        prev.map((b) => (b.id === cancelTarget.id ? { ...b, status: 'cancelled' } : b))
      );
      showToast({ title: 'Booking cancelled', variant: 'success' });
      setCancelTarget(null);
    } catch (err) {
      showToast({
        title: 'Cancellation failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = (booking: BookingRow) => {
    setPayingId(booking.id);
    initiatePayment({
      amount: booking.total_amount,
      bookingId: booking.id,
      guestName: booking.guest_name,
      guestEmail: booking.guest_email,
      guestPhone: booking.guest_phone || undefined,
      propertyName: booking.property_name,
      onSuccess: () => {
        setPayingId(null);
        fetchBookings();
      },
      onFailure: () => setPayingId(null),
      onDismiss: () => setPayingId(null),
    });
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4653E]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
          Sign in to view your trips
        </h1>
        <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
          Your reservations from the BapusVilla website sync automatically once you sign in.
        </p>
        <Link
          to="/auth?redirect=%2Fmy-bookings"
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-[#D4653E] px-6 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
            My Trips
          </h1>
          <p className="mt-1 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
            Live synced with your BapusVilla web account
          </p>
        </div>
        <button
          type="button"
          onClick={fetchBookings}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5DFD4] bg-white px-3 text-xs font-semibold text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Sync
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#E5DFD4] bg-[#F4F0E8]/60 p-10 text-center dark:border-[#223930] dark:bg-[#14251F]">
          <h2 className="font-serif text-2xl font-semibold">No trips yet</h2>
          <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
            Book your next villa escape and manage payments, meals, and directions right here.
          </p>
          <Link
            to="/properties"
            className="mt-5 inline-flex h-11 items-center rounded-xl bg-[#1A3B30] px-6 text-xs font-semibold text-white dark:bg-[#D4653E]"
          >
            Explore Stays
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bookings.map((b) => {
            const isOpen = Boolean(expanded[b.id]);
            const paid = canViewPropertyDetails(b.payment_status);
            const mealItems = readMealLines(b.meal_details);
            const canResume = canEditCancelledBooking(b);
            const mapHref =
              b.property_google_map_link ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${b.property_address}, ${b.property_city}, ${b.property_country}`
              )}`;

            return (
              <div
                key={b.id}
                className="overflow-hidden rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium capitalize text-[#5B6963] dark:text-[#9DB0A8]">
                      Status: <strong className="text-[#172722] dark:text-[#F4EFE6]">{b.status}</strong>{' '}
                      · Payment:{' '}
                      <strong
                        className={
                          paid ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#D4653E]'
                        }
                      >
                        {b.payment_status}
                      </strong>
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                      {b.property_name}
                    </h2>
                    <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                      {b.room_name} × {b.room_count} · {b.property_city}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-serif text-2xl font-semibold text-[#1A3B30] dark:text-[#F4EFE6]">
                      ₹{b.total_amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#5B6963] dark:text-[#9DB0A8]">Total incl. GST</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-4 border-t border-[#ECE6DA] pt-3 text-xs text-[#4B5A54] dark:border-[#223930] dark:text-[#CBD5D0]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#D4653E]" />
                    {b.check_in} → {b.check_out}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="h-3.5 w-3.5 text-[#D4653E]" />
                    {b.guests_count} guests
                  </span>
                </div>

                {mealItems.length > 0 && (
                  <div className="mt-3 rounded-xl bg-[#F4F0E8]/70 p-3 dark:bg-[#1B3129]">
                    <MealBreakdown value={mealItems} />
                  </div>
                )}

                {/* Unlocked Details (only after payment_status === 'paid') */}
                {paid && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => ({ ...prev, [b.id]: !isOpen }))}
                      className="flex min-h-[42px] w-full items-center justify-between rounded-xl bg-[#F4F0E8] px-3 text-xs font-semibold text-[#172722] dark:bg-[#1B3129] dark:text-[#F4EFE6]"
                    >
                      <span>Property Directions & Host Contact</span>
                      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    {isOpen && (
                      <div className="mt-2 space-y-2 rounded-xl border border-[#E5DFD4] p-3 text-xs dark:border-[#243B32]">
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4653E]" />
                          <span>
                            {b.property_address}, {b.property_city}, {b.property_state}{' '}
                            {b.property_country}
                          </span>
                        </p>
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#D4653E]"
                        >
                          Open in Google Maps <ExternalLink className="h-3 w-3" />
                        </a>
                        {(b.property_contact_phone || b.owner_phone) && (
                          <p className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 text-[#D4653E]" />
                            <a href={`tel:${b.property_contact_phone || b.owner_phone}`}>
                              {b.property_contact_phone || b.owner_phone}
                            </a>
                          </p>
                        )}
                        {(b.property_contact_email || b.owner_email) && (
                          <p className="flex items-center gap-2">
                            <Mail className="h-3.5 w-3.5 text-[#D4653E]" />
                            <a href={`mailto:${b.property_contact_email || b.owner_email}`}>
                              {b.property_contact_email || b.owner_email}
                            </a>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {b.status === 'pending' && b.payment_status !== 'paid' && (
                    <button
                      type="button"
                      disabled={paymentLoading && payingId === b.id}
                      onClick={() => handlePayNow(b)}
                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1A3B30] px-4 text-xs font-semibold text-white hover:bg-[#265041] disabled:opacity-60 dark:bg-[#D4653E]"
                    >
                      {paymentLoading && payingId === b.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      Pay Now
                    </button>
                  )}

                  {b.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="h-11 rounded-xl border border-[#E5DFD4] px-4 text-xs font-semibold text-red-700 dark:border-[#2E493E] dark:text-red-400"
                    >
                      Cancel Booking
                    </button>
                  )}

                  {canResume && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/booking?${new URLSearchParams({
                            property: b.property_id,
                            resume: b.id,
                          }).toString()}`
                        )
                      }
                      className="h-11 flex-1 rounded-xl bg-[#D4653E] px-4 text-xs font-semibold text-white"
                    >
                      Edit & Reconfirm
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirm Dialog */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 backdrop-blur-xs md:items-center md:p-4"
          onClick={() => setCancelTarget(null)}
        >
          <div
            className="animate-sheet-up w-full max-w-sm rounded-t-3xl bg-[#FCFBF8] p-6 pb-8 shadow-2xl md:rounded-3xl dark:bg-[#13241E]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-2xl font-semibold">Cancel this booking?</h3>
            <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
              Your reservation at {cancelTarget.property_name} ({cancelTarget.check_in}) will be
              cancelled. Unpaid cancelled bookings can be edited and reconfirmed later.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="h-11 flex-1 rounded-xl border border-[#E5DFD4] text-xs font-semibold dark:border-[#2E493E]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="h-11 flex-1 rounded-xl bg-red-600 text-xs font-semibold text-white disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
