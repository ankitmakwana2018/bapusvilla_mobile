import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit,
  Eye,
  CheckCircle2,
  XCircle,
  Banknote,
  Loader2,
  Save,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  parseISO,
} from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { usePropertyForm } from '@/hooks/usePropertyForm';
import { saveRoomPricing } from '@/lib/roomPricing';
import { readMealLines, readMealOptions } from '@/lib/mealPricing';
import { selectUserRole, roleLabel, type AppRole } from '@/lib/userRole';
import { manageUser, userActionBlockReason } from '@/lib/userManagement';
import { PropertyEditor } from '@/components/property/PropertyEditor';
import { MealBreakdown } from '@/components/booking/MealControls';

/* ================= ADMIN DASHBOARD ================= */
export const AdminDashboard: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({ properties: 0, bookings: 0, confirmed: 0, revenue: 0 });
  const [recent, setRecent] = useState<
    { id: string; guest_name: string; property_name: string; check_in: string; total_amount: number; status: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        let pQuery = supabase.from('properties').select('id', { count: 'exact' });
        if (!isAdmin) pQuery = pQuery.eq('owner_id', user.id);
        const { count: propCount } = await pQuery;

        let bQuery = supabase
          .from('bookings')
          .select('id, guest_name, check_in, total_amount, status, properties!inner(name, owner_id)')
          .order('created_at', { ascending: false })
          .limit(50);
        if (!isAdmin) bQuery = bQuery.eq('properties.owner_id', user.id);
        const { data: bRows } = await bQuery;

        const rows = (bRows || []) as unknown as Array<Record<string, unknown>>;
        const confirmedRows = rows.filter((r) => r.status === 'confirmed' || r.status === 'completed');
        const revenue = confirmedRows.reduce((s, r) => s + Number(r.total_amount || 0), 0);

        setStats({
          properties: propCount || 0,
          bookings: rows.length,
          confirmed: confirmedRows.length,
          revenue,
        });

        setRecent(
          rows.slice(0, 6).map((r) => ({
            id: String(r.id),
            guest_name: String(r.guest_name),
            property_name: String((r.properties as Record<string, unknown>)?.name || 'Property'),
            check_in: String(r.check_in),
            total_amount: Number(r.total_amount) || 0,
            status: String(r.status),
          }))
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, isAdmin]);

  if (loading) {
    return (
      <div className="flex py-16 justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#D4653E]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold">Dashboard</h1>
          <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">
            {isAdmin ? 'All platform properties & bookings' : 'Your listed properties & reservations'}
          </p>
        </div>
        <Link
          to="/admin/properties/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#D4653E] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          New Property
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Properties', value: stats.properties },
          { label: 'Bookings', value: stats.bookings },
          { label: 'Confirmed', value: stats.confirmed },
          { label: 'Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}` },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]"
          >
            <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">{k.label}</p>
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums md:text-3xl">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold">Recent Bookings</h2>
          <Link to="/admin/bookings" className="text-xs font-semibold text-[#D4653E]">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-[#5B6963]">No bookings received yet.</p>
        ) : (
          <div className="mt-3 divide-y divide-[#ECE6DA] dark:divide-[#223930]">
            {recent.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{b.guest_name}</p>
                  <p className="truncate text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                    {b.property_name} · {b.check_in}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="font-semibold">₹{b.total_amount.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] capitalize text-[#5B6963]">{b.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ================= ADMIN PROPERTIES ================= */
export const AdminProperties: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<
    { id: string; name: string; city: string; country: string; property_type: string; is_published: boolean; status: string | null }[]
  >([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    let query = supabase
      .from('properties')
      .select('id, name, city, country, property_type, is_published, status')
      .order('created_at', { ascending: false });
    if (!isAdmin) query = query.eq('owner_id', user.id);
    const { data } = await query;
    setItems(
      (data || []).map((p) => ({ ...p, is_published: Boolean(p.is_published) }))
    );
    setLoading(false);
  }, [user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePublish = async (id: string, current: boolean) => {
    const { error } = await supabase.from('properties').update({ is_published: !current }).eq('id', id);
    if (error) {
      showToast({ title: 'Update failed', description: error.message, variant: 'error' });
    } else {
      setItems((prev) => prev.map((p) => (p.id === id ? { ...p, is_published: !current } : p)));
      showToast({ title: !current ? 'Property published' : 'Property unpublished', variant: 'success' });
    }
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) {
      showToast({ title: 'Delete failed', description: error.message, variant: 'error' });
    } else {
      setItems((prev) => prev.filter((p) => p.id !== id));
      showToast({ title: 'Property deleted', variant: 'success' });
    }
  };

  const filtered = items.filter((p) =>
    `${p.name} ${p.city}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold">Properties</h1>
        <Link
          to="/admin/properties/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#D4653E] px-4 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Add Property
        </Link>
      </div>

      <div className="flex h-11 items-center gap-2 rounded-xl border border-[#E5DFD4] bg-white px-3 dark:border-[#243B32] dark:bg-[#14251F]">
        <Search className="h-4 w-4 text-[#5B6963]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search properties..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </div>

      {loading ? (
        <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-[#D4653E]" />
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#5B6963]">No properties found.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]"
            >
              <div className="min-w-0">
                <h3 className="truncate font-serif text-xl font-semibold">{p.name}</h3>
                <p className="text-xs capitalize text-[#5B6963] dark:text-[#9DB0A8]">
                  {p.property_type} · {p.city}, {p.country} ·{' '}
                  <strong className={p.is_published ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#D4653E]'}>
                    {p.is_published ? 'Published' : 'Draft / Pending'}
                  </strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/property/${p.id}`}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5DFD4] px-3 text-xs font-medium dark:border-[#2E493E]"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                <Link
                  to={`/admin/properties/${p.id}`}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5DFD4] px-3 text-xs font-medium dark:border-[#2E493E]"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => togglePublish(p.id, p.is_published)}
                  className="h-9 rounded-lg bg-[#1A3B30] px-3 text-xs font-semibold text-white dark:bg-[#265041]"
                >
                  {p.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-600 dark:border-red-900/50"
                  aria-label="Delete property"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ================= ADMIN PROPERTY NEW ================= */
export const AdminPropertyNew: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = usePropertyForm();
  const [submitting, setSubmitting] = useState(false);

  const upload = async (file: File, path: string) => {
    const { data, error } = await supabase.storage.from('property-images').upload(path, file, { upsert: true });
    if (error || !data) return null;
    return supabase.storage.from('property-images').getPublicUrl(data.path).data.publicUrl;
  };

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      let coverUrl: string | null = null;
      if (form.formData.coverImage) {
        const ext = form.formData.coverImage.name.split('.').pop() || 'jpg';
        coverUrl = await upload(form.formData.coverImage, `${user.id}/cover-${Date.now()}.${ext}`);
      }
      const { data: property, error } = await supabase
        .from('properties')
        .insert({
          owner_id: user.id,
          name: form.formData.name,
          property_type: form.formData.propertyType,
          description: form.formData.description,
          address: form.formData.address,
          city: form.formData.city,
          state: form.formData.state || null,
          country: form.formData.country,
          google_map_link: form.formData.googleMapLink || null,
          contact_email: form.formData.contactEmail || null,
          contact_phone: form.formData.contactPhone || null,
          cover_image: coverUrl,
          is_published: true,
          status: 'approved',
        })
        .select('id')
        .single();
      if (error || !property) throw error || new Error('Failed to save property');

      for (const id of form.formData.amenities) {
        await supabase.from('property_amenities').insert({ property_id: property.id, amenity_id: id });
      }
      for (const room of form.formData.roomTypes) {
        const { data: newRoom } = await supabase
          .from('room_types')
          .insert({
            property_id: property.id,
            name: room.name,
            description: room.description,
            base_price: room.basePrice,
            max_occupancy: room.maxOccupancy,
            extra_bed_price: room.extraBedPrice,
            meal_options: room.mealOptions,
            total_rooms: room.totalRooms,
            bed_type: room.bedType,
            room_size: room.roomSize,
          })
          .select('id')
          .single();
        if (newRoom) await saveRoomPricing(newRoom.id, room.datePricing);
      }

      showToast({ title: 'Property published!', variant: 'success' });
      navigate('/admin/properties');
    } catch (err) {
      showToast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save property.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PropertyEditor
      title="New Property"
      subtitle="Add a verified stay directly to your live catalog."
      submitLabel="Publish Property"
      {...form}
      onSubmit={handleSubmit}
      isSubmitting={submitting}
    />
  );
};

/* ================= ADMIN PROPERTY EDIT ================= */
export const AdminPropertyEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = usePropertyForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const { data: prop } = await supabase.from('properties').select('*').eq('id', id).single();
        if (!prop) throw new Error('Property not found');

        const { data: amenityLinks } = await supabase
          .from('property_amenities')
          .select('amenity_id')
          .eq('property_id', id);

        const { data: rooms } = await supabase.from('room_types').select('*').eq('property_id', id);
        const roomIds = (rooms || []).map((r) => r.id);
        const { data: pricing } = roomIds.length
          ? await supabase.from('room_pricing').select('*').in('room_type_id', roomIds)
          : { data: [] };

        form.updateFormData({
          name: prop.name,
          description: prop.description || '',
          propertyType: prop.property_type,
          address: prop.address,
          city: prop.city,
          state: prop.state || '',
          country: prop.country,
          zipCode: prop.zip_code || '',
          googleMapLink: prop.google_map_link || '',
          contactEmail: prop.contact_email || '',
          contactPhone: prop.contact_phone || '',
          coverImagePreview: prop.cover_image || undefined,
          amenities: (amenityLinks || []).map((a) => a.amenity_id),
          roomTypes: (rooms || []).map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description || '',
            basePrice: Number(r.base_price),
            maxOccupancy: Number(r.max_occupancy),
            extraBedPrice: Number(r.extra_bed_price),
            mealOptions: readMealOptions(r.meal_options),
            bedType: r.bed_type || 'King Bed',
            roomSize: r.room_size || '450 sq ft',
            totalRooms: Number(r.total_rooms),
            datePricing: (pricing || [])
              .filter((p) => p.room_type_id === r.id)
              .map((p) => ({
                id: p.id,
                startDate: p.start_date,
                endDate: p.end_date,
                price: Number(p.price),
                label: p.label || '',
              })),
          })),
        });
      } catch (err) {
        showToast({
          title: 'Load failed',
          description: err instanceof Error ? err.message : 'Unable to load property.',
          variant: 'error',
        });
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSave = async () => {
    if (!id) return;
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('properties')
        .update({
          name: form.formData.name,
          description: form.formData.description,
          property_type: form.formData.propertyType,
          address: form.formData.address,
          city: form.formData.city,
          state: form.formData.state || null,
          country: form.formData.country,
          google_map_link: form.formData.googleMapLink || null,
          contact_email: form.formData.contactEmail || null,
          contact_phone: form.formData.contactPhone || null,
        })
        .eq('id', id);
      if (error) throw error;

      await supabase.from('property_amenities').delete().eq('property_id', id);
      if (form.formData.amenities.length) {
        await supabase.from('property_amenities').insert(
          form.formData.amenities.map((amenity_id) => ({ property_id: id, amenity_id }))
        );
      }

      for (const r of form.formData.roomTypes) {
        const isExisting = /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(r.id);
        if (isExisting) {
          await supabase
            .from('room_types')
            .update({
              name: r.name,
              description: r.description,
              base_price: r.basePrice,
              max_occupancy: r.maxOccupancy,
              extra_bed_price: r.extraBedPrice,
              meal_options: r.mealOptions,
              total_rooms: r.totalRooms,
            })
            .eq('id', r.id);
          await saveRoomPricing(r.id, r.datePricing);
        } else {
          const { data: created } = await supabase
            .from('room_types')
            .insert({
              property_id: id,
              name: r.name,
              description: r.description,
              base_price: r.basePrice,
              max_occupancy: r.maxOccupancy,
              extra_bed_price: r.extraBedPrice,
              meal_options: r.mealOptions,
              total_rooms: r.totalRooms,
            })
            .select('id')
            .single();
          if (created) await saveRoomPricing(created.id, r.datePricing);
        }
      }

      showToast({ title: 'Changes saved', variant: 'success' });
      navigate('/admin/properties');
    } catch (err) {
      showToast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to update property.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loader2 className="mx-auto my-14 h-6 w-6 animate-spin text-[#D4653E]" />;
  }

  return (
    <PropertyEditor
      title="Edit Property"
      subtitle="Update listing details, amenities, meals, and seasonal pricing."
      submitLabel="Save Changes"
      {...form}
      onSubmit={handleSave}
      isSubmitting={submitting}
    />
  );
};

/* ================= ADMIN BOOKINGS ================= */
export const AdminBookings: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<
    {
      id: string;
      guest_name: string;
      guest_email: string;
      check_in: string;
      check_out: string;
      guests_count: number;
      room_count: number;
      total_amount: number;
      status: string;
      payment_status: string;
      meal_details: unknown;
      property_name: string;
      room_name: string;
    }[]
  >([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    let query = supabase
      .from('bookings')
      .select(
        'id, guest_name, guest_email, check_in, check_out, guests_count, room_count, total_amount, status, payment_status, meal_details, properties!inner(name, owner_id), room_types!inner(name)'
      )
      .order('created_at', { ascending: false });
    if (!isAdmin) query = query.eq('properties.owner_id', user.id);
    const { data } = await query;
    const rows = (data || []) as unknown as Array<Record<string, unknown>>;
    setBookings(
      rows.map((b) => ({
        id: String(b.id),
        guest_name: String(b.guest_name),
        guest_email: String(b.guest_email),
        check_in: String(b.check_in),
        check_out: String(b.check_out),
        guests_count: Number(b.guests_count),
        room_count: Number(b.room_count),
        total_amount: Number(b.total_amount),
        status: String(b.status),
        payment_status: String(b.payment_status),
        meal_details: b.meal_details,
        property_name: String((b.properties as Record<string, unknown>)?.name || 'Property'),
        room_name: String((b.room_types as Record<string, unknown>)?.name || 'Room'),
      }))
    );
    setLoading(false);
  }, [user, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) {
      showToast({ title: 'Update failed', description: error.message, variant: 'error' });
    } else {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      showToast({ title: `Booking marked ${status}`, variant: 'success' });
    }
  };

  const markPaid = async (id: string) => {
    const { error } = await supabase.from('bookings').update({ payment_status: 'paid' }).eq('id', id);
    if (error) {
      showToast({ title: 'Update failed', description: error.message, variant: 'error' });
    } else {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, payment_status: 'paid' } : b)));
      showToast({ title: 'Marked as paid', variant: 'success' });
    }
  };

  const filtered = bookings.filter((b) => filter === 'all' || b.status === filter);

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-3xl font-semibold">Bookings</h1>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`min-h-[38px] shrink-0 rounded-xl border px-4 text-xs font-semibold capitalize ${
              filter === s
                ? 'border-[#1A3B30] bg-[#1A3B30] text-white dark:border-[#D4653E] dark:bg-[#D4653E]'
                : 'border-[#E5DFD4] bg-white text-[#4B5A54] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-[#D4653E]" />
      ) : filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#5B6963]">No bookings match this filter.</p>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs capitalize text-[#5B6963] dark:text-[#9DB0A8]">
                    {b.status} · Payment: {b.payment_status}
                  </p>
                  <h3 className="font-serif text-xl font-semibold">{b.guest_name}</h3>
                  <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                    {b.property_name} · {b.room_name} × {b.room_count}
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-[#5B6963]">
                    {b.check_in} → {b.check_out} · {b.guests_count} guests
                  </p>
                </div>
                <p className="font-serif text-xl font-semibold tabular-nums">
                  ₹{b.total_amount.toLocaleString('en-IN')}
                </p>
              </div>
              {readMealLines(b.meal_details).length > 0 && (
                <div className="mt-2 border-t border-[#ECE6DA] pt-2 dark:border-[#223930]">
                  <MealBreakdown value={readMealLines(b.meal_details)} />
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {b.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateStatus(b.id, 'confirmed')}
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#1A3B30] px-3 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(b.id, 'cancelled')}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel
                    </button>
                  </>
                )}
                {b.payment_status !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => markPaid(b.id)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#D4653E] px-3 text-xs font-semibold text-white"
                  >
                    <Banknote className="h-3.5 w-3.5" /> Mark Paid
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ================= ADMIN CALENDAR ================= */
export const AdminCalendar: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [month, setMonth] = useState(new Date());
  const [properties, setProperties] = useState<{ id: string; name: string }[]>([]);
  const [selectedProperty, setSelectedProperty] = useState('');
  const [rooms, setRooms] = useState<{ id: string; name: string; total_rooms: number }[]>([]);
  const [bookings, setBookings] = useState<
    { id: string; room_type_id: string; room_count: number; check_in: string; check_out: string }[]
  >([]);

  useEffect(() => {
    if (!user) return;
    let q = supabase.from('properties').select('id, name');
    if (!isAdmin) q = q.eq('owner_id', user.id);
    q.then(({ data }) => {
      const list = data || [];
      setProperties(list);
      if (list[0]) setSelectedProperty(list[0].id);
    });
  }, [user, isAdmin]);

  useEffect(() => {
    if (!selectedProperty) return;
    supabase
      .from('room_types')
      .select('id, name, total_rooms')
      .eq('property_id', selectedProperty)
      .then(({ data }) => setRooms(data || []));

    supabase
      .from('bookings')
      .select('id, room_type_id, room_count, check_in, check_out')
      .eq('property_id', selectedProperty)
      .gte('check_out', format(startOfMonth(month), 'yyyy-MM-dd'))
      .lte('check_in', format(endOfMonth(month), 'yyyy-MM-dd'))
      .in('status', ['confirmed', 'pending'])
      .then(({ data }) => setBookings(data || []));
  }, [selectedProperty, month]);

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold">Availability Calendar</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonth((m) => subMonths(m, 1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] bg-white dark:border-[#243B32] dark:bg-[#14251F]"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[120px] text-center text-sm font-semibold">
            {format(month, 'MMMM yyyy')}
          </span>
          <button
            type="button"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] bg-white dark:border-[#243B32] dark:bg-[#14251F]"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {properties.length > 0 && (
        <select
          value={selectedProperty}
          onChange={(e) => setSelectedProperty(e.target.value)}
          className="h-11 w-full max-w-xs rounded-xl border border-[#E5DFD4] bg-white px-3 text-sm dark:border-[#243B32] dark:bg-[#14251F]"
        >
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      )}

      {rooms.length === 0 ? (
        <p className="text-sm text-[#5B6963]">Select a property with room types to view occupancy.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]">
          <div className="space-y-4">
            {rooms.map((room) => (
              <div key={room.id}>
                <p className="text-sm font-semibold">
                  {room.name}{' '}
                  <span className="text-xs font-normal text-[#5B6963]">
                    ({room.total_rooms} total)
                  </span>
                </p>
                <div className="mt-2 grid grid-cols-7 gap-1.5 sm:grid-cols-10">
                  {days.map((day) => {
                    const booked = bookings
                      .filter(
                        (b) =>
                          b.room_type_id === room.id &&
                          day >= parseISO(b.check_in) &&
                          day < parseISO(b.check_out)
                      )
                      .reduce((s, b) => s + (b.room_count || 1), 0);
                    const ratio = room.total_rooms ? booked / room.total_rooms : 0;
                    const cls =
                      ratio === 0
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : ratio < 1
                        ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300';
                    return (
                      <div key={day.toISOString()} className={`rounded-lg p-1.5 text-center text-[11px] tabular-nums ${cls}`}>
                        <div className="font-semibold">{format(day, 'd')}</div>
                        <div>
                          {booked}/{room.total_rooms}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= ADMIN ANALYTICS ================= */
const CHART_COLORS = ['#D4653E', '#1A3B30', '#C6973F', '#8A9690'];

export const AdminAnalytics: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [monthly, setMonthly] = useState<{ month: string; revenue: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      let q = supabase.from('bookings').select('total_amount, status, created_at, properties!inner(owner_id)');
      if (!isAdmin) q = q.eq('properties.owner_id', user.id);
      const { data } = await q;
      const rows = (data || []) as unknown as Array<Record<string, unknown>>;

      const months: Record<string, number> = {};
      for (let i = 5; i >= 0; i--) {
        months[format(subMonths(new Date(), i), 'MMM')] = 0;
      }
      const statuses: Record<string, number> = {};

      rows.forEach((b) => {
        const st = String(b.status || 'pending');
        statuses[st] = (statuses[st] || 0) + 1;
        if (st === 'confirmed' || st === 'completed') {
          const key = format(parseISO(String(b.created_at)), 'MMM');
          if (key in months) months[key] += Number(b.total_amount) || 0;
        }
      });

      setMonthly(Object.entries(months).map(([month, revenue]) => ({ month, revenue })));
      setStatusData(Object.entries(statuses).map(([name, value]) => ({ name, value })));
      setLoading(false);
    };
    load();
  }, [user, isAdmin]);

  if (loading) return <Loader2 className="mx-auto my-12 h-6 w-6 animate-spin text-[#D4653E]" />;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold">Analytics</h1>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
          <h2 className="font-serif text-xl font-semibold">6-Month Confirmed Revenue</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DFD4" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#D4653E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
          <h2 className="font-serif text-xl font-semibold">Booking Status Breakdown</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={85} label>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= ADMIN USERS ================= */
export const AdminUsers: React.FC = () => {
  const { isAdmin, user: currentUser } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState<
    { id: string; email: string; full_name: string | null; is_active: boolean; role: AppRole; ownedProperties: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    const [{ data: profiles }, { data: roles }, { data: owned }] = await Promise.all([
      supabase.from('profiles').select('id, email, full_name, is_active').order('created_at', { ascending: false }),
      supabase.from('user_roles').select('user_id, role'),
      supabase.from('properties').select('owner_id'),
    ]);

    setUsers(
      (profiles || []).map((p) => {
        const userRoles = (roles || []).filter((r) => r.user_id === p.id).map((r) => r.role);
        return {
          id: p.id,
          email: p.email,
          full_name: p.full_name,
          is_active: p.is_active,
          role: selectUserRole(userRoles) ?? 'guest',
          ownedProperties: (owned || []).filter((o) => o.owner_id === p.id).length,
        };
      })
    );
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  if (!isAdmin) return <p className="text-sm text-[#5B6963]">Admin access required.</p>;

  const handleAction = async (
    target: (typeof users)[number],
    action: 'set_role' | 'set_active' | 'delete',
    value?: AppRole | boolean
  ) => {
    const blocked = userActionBlockReason({
      action,
      isSelf: target.id === currentUser?.id,
      ownedProperties: target.ownedProperties,
    });
    if (blocked) {
      showToast({ title: 'Action blocked', description: blocked, variant: 'error' });
      return;
    }
    try {
      if (action === 'set_role') await manageUser({ action, userId: target.id, role: value as AppRole });
      if (action === 'set_active') await manageUser({ action, userId: target.id, active: Boolean(value) });
      if (action === 'delete') await manageUser({ action, userId: target.id });
      showToast({ title: 'User updated', variant: 'success' });
      load();
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Error',
        variant: 'error',
      });
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-3xl font-semibold">User Management</h1>
      {loading ? (
        <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-[#D4653E]" />
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DFD4] bg-white p-4 dark:border-[#243B32] dark:bg-[#14251F]"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold">{u.full_name || u.email}</p>
                <p className="truncate text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                  {u.email} · {roleLabel[u.role]} · {u.is_active ? 'Active' : 'Deactivated'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={u.role}
                  onChange={(e) => handleAction(u, 'set_role', e.target.value as AppRole)}
                  className="h-9 rounded-lg border border-[#E5DFD4] bg-transparent px-2 text-xs dark:border-[#2E493E]"
                >
                  <option value="guest">Guest</option>
                  <option value="property_owner">Property Owner</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleAction(u, 'set_active', !u.is_active)}
                  className="h-9 rounded-lg border border-[#E5DFD4] px-3 text-xs font-medium dark:border-[#2E493E]"
                >
                  {u.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ================= ADMIN SETTINGS ================= */
export const AdminSettings: React.FC = () => {
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = window.localStorage.getItem('bapusvilla-admin-settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      emailNotifications: true,
      bookingAlerts: true,
      requirePaymentUpfront: true,
      supportEmail: 'hello@bapusvilla.com',
    };
  });

  const save = () => {
    window.localStorage.setItem('bapusvilla-admin-settings', JSON.stringify(prefs));
    showToast({ title: 'Preferences saved', variant: 'success' });
  };

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="font-serif text-3xl font-semibold">Settings</h1>
      <div className="space-y-4 rounded-2xl border border-[#E5DFD4] bg-white p-5 dark:border-[#243B32] dark:bg-[#14251F]">
        {[
          { key: 'emailNotifications', label: 'Email Notifications' },
          { key: 'bookingAlerts', label: 'Instant Booking Alerts' },
          { key: 'requirePaymentUpfront', label: 'Unlock address only after payment' },
        ].map((item) => (
          <label key={item.key} className="flex min-h-[44px] items-center justify-between gap-3">
            <span className="text-sm font-medium">{item.label}</span>
            <input
              type="checkbox"
              checked={Boolean(prefs[item.key])}
              onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
              className="h-5 w-5 accent-[#D4653E]"
            />
          </label>
        ))}
        <label className="block">
          <span className="text-xs font-semibold text-[#5B6963]">Support Email</span>
          <input
            type="email"
            value={prefs.supportEmail}
            onChange={(e) => setPrefs({ ...prefs, supportEmail: e.target.value })}
            className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          />
        </label>
        <button
          type="button"
          onClick={save}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#D4653E] px-5 text-xs font-semibold text-white"
        >
          <Save className="h-4 w-4" />
          Save Settings
        </button>
      </div>
    </div>
  );
};
