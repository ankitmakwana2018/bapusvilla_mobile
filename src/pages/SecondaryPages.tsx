import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Users,
  BedDouble,
  Bath,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  Clock,
  Send,
  Award,
  Heart,
} from 'lucide-react';
import {
  popularDestinations,
  curatedRooms,
  galleryPhotos,
  heroVilla,
} from '@/data/properties';
import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/contexts/ToastContext';

/* ================= DESTINATIONS ================= */
export const DestinationsPage: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
    <h1 className="font-serif text-4xl font-semibold">Popular Destinations</h1>
    <p className="mt-2 max-w-2xl text-sm text-[#5B6963] dark:text-[#9DB0A8]">
      From the beaches of North Goa to the pine forests of Manali and palaces of Jaipur.
    </p>
    <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {popularDestinations.map((dest) => (
        <Link
          key={dest.name}
          to={`/properties?q=${encodeURIComponent(dest.name)}`}
          className="group relative aspect-[4/3] overflow-hidden rounded-3xl"
        >
          <SafeImage
            src={dest.image}
            alt={dest.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="inline-flex items-center gap-1 text-xs text-white/80">
              <MapPin className="h-3.5 w-3.5" /> {dest.state}
            </p>
            <h2 className="mt-0.5 font-serif text-3xl font-semibold">{dest.name}</h2>
            <p className="mt-1 text-xs text-white/85 tabular-nums">
              {dest.propertyCount} properties · {dest.avgRating} avg rating
            </p>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

/* ================= ROOMS ================= */
export const RoomsPage: React.FC = () => {
  const [cat, setCat] = useState('all');
  const filtered = curatedRooms.filter((r) => cat === 'all' || r.category === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl font-semibold">Rooms & Suites</h1>
      <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
        Signature accommodations across our villa and palace estates.
      </p>

      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {['all', 'room', 'suite', 'villa'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[40px] shrink-0 rounded-xl border px-4 text-xs font-semibold capitalize ${
              cat === c
                ? 'border-[#1A3B30] bg-[#1A3B30] text-white dark:border-[#D4653E] dark:bg-[#D4653E]'
                : 'border-[#E5DFD4] bg-white text-[#4B5A54] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
            }`}
          >
            {c === 'all' ? 'All Categories' : `${c}s`}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((room) => (
          <div
            key={room.id}
            className="overflow-hidden rounded-2xl border border-[#E5DFD4] bg-white dark:border-[#243B32] dark:bg-[#14251F]"
          >
            <div className="aspect-[16/10] overflow-hidden">
              <SafeImage src={room.image} alt={room.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold">{room.name}</h2>
                <span className="shrink-0 font-serif text-2xl font-semibold tabular-nums text-[#1A3B30] dark:text-[#F4EFE6]">
                  ₹{room.price.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-[#5B6963] dark:text-[#9DB0A8]">{room.description}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {room.guests} guests
                </span>
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="h-3.5 w-3.5" /> {room.beds} beds
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bath className="h-3.5 w-3.5" /> {room.baths} baths
                </span>
              </div>
              <Link
                to={`/property/${room.propertySlug}`}
                className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-[#D4653E] px-5 text-xs font-semibold text-white"
              >
                View Stay <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ================= GALLERY ================= */
export const GalleryPage: React.FC = () => {
  const [cat, setCat] = useState('all');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const filtered = galleryPhotos.filter((img) => cat === 'all' || img.category === cat);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl font-semibold">Photo Gallery</h1>
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {['all', 'exterior', 'rooms', 'amenities', 'views'].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[40px] shrink-0 rounded-xl border px-4 text-xs font-semibold capitalize ${
              cat === c
                ? 'border-[#1A3B30] bg-[#1A3B30] text-white dark:border-[#D4653E] dark:bg-[#D4653E]'
                : 'border-[#E5DFD4] bg-white text-[#4B5A54] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {filtered.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightbox(idx)}
            className="group aspect-square overflow-hidden rounded-2xl"
          >
            <SafeImage
              src={photo.src}
              alt={photo.alt}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {lightbox !== null && filtered[lightbox] && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/92 p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
            aria-label="Close gallery"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
            }}
            className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <img
            src={filtered[lightbox].src}
            alt={filtered[lightbox].alt}
            className="max-h-[80dvh] max-w-full rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((i) => (i === null ? null : (i + 1) % filtered.length));
            }}
            className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
            aria-label="Next image"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
};

/* ================= ABOUT ================= */
export const AboutPage: React.FC = () => (
  <div className="mx-auto max-w-4xl space-y-10 px-4 py-8 md:px-6 md:py-12">
    <div className="relative aspect-[16/9] overflow-hidden rounded-3xl">
      <SafeImage src={heroVilla} alt="BapusVilla estate" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
        <p className="text-xs text-[#E5C98B]">Our Story</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold md:text-5xl">
          Creating Unforgettable Memories Since 2014
        </h1>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {[
        { icon: Award, value: '10+', label: 'Years of Hospitality' },
        { icon: Users, value: '5000+', label: 'Happy Guests' },
        { icon: MapPin, value: '15+', label: 'Luxury Villas' },
        { icon: Heart, value: '4.9', label: 'Guest Rating' },
      ].map((s) => {
        const Icon = s.icon;
        return (
          <div
            key={s.label}
            className="rounded-2xl border border-[#E5DFD4] bg-white p-4 text-center dark:border-[#243B32] dark:bg-[#14251F]"
          >
            <Icon className="mx-auto h-5 w-5 text-[#D4653E]" />
            <p className="mt-2 font-serif text-3xl font-semibold tabular-nums">{s.value}</p>
            <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">{s.label}</p>
          </div>
        );
      })}
    </div>

    <div className="space-y-4 text-sm leading-relaxed text-[#394842] md:text-base dark:text-[#CBD5D0]">
      <p>
        Founded by the Bapu family in North Goa in 2014, BapusVilla began with a single dream: to
        blend warm Indian hospitality with thoughtfully curated coastal and mountain sanctuaries.
      </p>
      <p>
        Today, our mobile app and web platform work together in real time so guests can discover
        handpicked stays, customize meals and extra beds, complete secure payments, and access host
        directions seamlessly from anywhere.
      </p>
    </div>
  </div>
);

/* ================= CONTACT ================= */
export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'booking', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    showToast({
      title: 'Message sent',
      description: 'Our team will reach out within 24 hours.',
      variant: 'success',
    });
    setForm({ name: '', email: '', phone: '', subject: 'booking', message: '' });
    setSending(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-12">
      <h1 className="font-serif text-4xl font-semibold">Contact Us</h1>
      <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
        Questions about a stay, group booking, or property partnership?
      </p>

      <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          {[
            { icon: MapPin, title: 'Address', value: 'Candolim Beach Road, Goa, India 403509' },
            { icon: Phone, title: 'Phone', value: '+91 98765 43210' },
            { icon: Mail, title: 'Email', value: 'hello@bapusvilla.com' },
            { icon: Clock, title: 'Reception', value: '24/7 Concierge Support' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F0E8] text-[#D4653E] dark:bg-[#1B3129]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold">{c.title}</p>
                  <p className="text-sm text-[#5B6963] dark:text-[#9DB0A8]">{c.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#E5DFD4] bg-white p-5 md:col-span-3 dark:border-[#243B32] dark:bg-[#14251F]"
        >
          <input
            required
            placeholder="Your Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          />
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] px-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          >
            <option value="booking">Booking Inquiry</option>
            <option value="general">General Question</option>
            <option value="partnership">Property Partnership</option>
            <option value="feedback">Feedback</option>
          </select>
          <textarea
            required
            rows={4}
            placeholder="How can we help?"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full resize-none rounded-xl border border-[#E5DFD4] bg-[#FCFBF8] p-3 text-sm dark:border-[#2A4238] dark:bg-[#0E1A16]"
          />
          <button
            type="submit"
            disabled={sending}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D4653E] text-sm font-semibold text-white disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ================= POLICY PAGES ================= */
export const PolicyPage: React.FC<{
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}> = ({ title, updated, sections }) => (
  <div className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
    <h1 className="font-serif text-4xl font-semibold">{title}</h1>
    <p className="mt-2 text-xs text-[#5B6963] dark:text-[#9DB0A8]">Last updated: {updated}</p>
    <div className="mt-8 space-y-6">
      {sections.map((s) => (
        <section key={s.heading}>
          <h2 className="font-serif text-2xl font-semibold">{s.heading}</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#394842] dark:text-[#CBD5D0]">{s.body}</p>
        </section>
      ))}
    </div>
  </div>
);

export const PrivacyPolicyPage = () => (
  <PolicyPage
    title="Privacy Policy"
    updated="Dec 28, 2025"
    sections={[
      {
        heading: 'Information We Collect',
        body: 'BapusVilla collects account credentials, contact details, and booking records strictly to synchronize your stays across our website and mobile app and verify reservations securely.',
      },
      {
        heading: 'How We Use Your Information',
        body: 'Your information is used to process bookings, unlock property contact details once payment completes, provide customer support, and keep your session synced seamlessly.',
      },
      {
        heading: 'Data Protection & Storage',
        body: 'We do not sell or share your personal details with third parties outside payment processing (Razorpay) and the property host for confirmed stays.',
      },
    ]}
  />
);

export const TermsPage = () => (
  <PolicyPage
    title="Terms & Conditions"
    updated="Dec 28, 2025"
    sections={[
      {
        heading: 'Reservations & Payments',
        body: 'All bookings are subject to room availability and host confirmation. Full property addresses and host contact details are released once payment status is verified as paid.',
      },
      {
        heading: 'Guest Responsibilities',
        body: 'Guests agree to respect property capacity limits including extra bed allocations (maximum one extra bed per room) and follow local check-in regulations.',
      },
    ]}
  />
);

export const CancellationRefundPage = () => (
  <PolicyPage
    title="Cancellation & Refund Policy"
    updated="Dec 28, 2025"
    sections={[
      {
        heading: 'Unpaid Pending Bookings',
        body: 'You may cancel any pending unpaid booking directly inside My Trips. Cancelled unpaid bookings can be edited and reconfirmed at any time.',
      },
      {
        heading: 'Paid Reservations & Refunds',
        body: 'For assistance with paid reservation cancellations or refund timelines, contact our support desk at hello@bapusvilla.com or +91 98765 43210.',
      },
    ]}
  />
);

export const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-md px-4 py-20 text-center">
    <h1 className="font-serif text-4xl font-semibold">Page not found</h1>
    <p className="mt-2 text-sm text-[#5B6963]">Let’s get you back to exploring stays.</p>
    <Link
      to="/"
      className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#1A3B30] px-6 text-sm font-semibold text-white"
    >
      Go Home
    </Link>
  </div>
);
