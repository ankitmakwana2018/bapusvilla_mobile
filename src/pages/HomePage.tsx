import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, ShieldCheck, Clock, Sparkles, Star } from 'lucide-react';
import {
  heroVilla,
  popularDestinations,
  propertyTypes,
  guestTestimonials,
} from '@/data/properties';
import { useProperties } from '@/hooks/useProperties';
import { useFavorites } from '@/hooks/useFavorites';
import { PropertyCard } from '@/components/PropertyCard';
import { SafeImage } from '@/components/ui/SafeImage';
import { PWAInstallButton } from '@/components/pwa/PWAInstallButton';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { properties, loading } = useProperties();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedType !== 'all') params.set('type', selectedType);
    navigate(`/properties${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const featured = properties
    .filter((p) => (selectedType === 'all' ? true : p.type === selectedType))
    .slice(0, 6);

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Hero with Single Visual Anchor & Search */}
      <section className="relative overflow-hidden bg-[#1A3B30]">
        <div className="relative mx-auto grid max-w-7xl items-stretch lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-center px-4 py-12 text-[#FCFBF8] md:px-6 md:py-16 lg:col-span-6 lg:py-20">
            <p className="text-xs font-medium tracking-wide text-[#E5C98B]">
              Handpicked Stays Across India
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Private villas and coastal retreats, ready in your pocket
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#D8E1DC] md:text-base">
              Browse verified estates, customize meals and extra beds, and keep every reservation
              synced with your BapusVilla web account.
            </p>

            {/* Mobile-First Search Card */}
            <form
              onSubmit={handleSearch}
              className="mt-7 flex flex-col gap-2 rounded-2xl bg-[#FCFBF8] p-2 shadow-xl sm:flex-row sm:items-center dark:bg-[#13241E]"
            >
              <div className="flex min-h-[48px] flex-1 items-center gap-2.5 px-3">
                <Search className="h-4 w-4 shrink-0 text-[#5B6963] dark:text-[#9DB0A8]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where are you heading? (Goa, Jaipur, Manali...)"
                  className="w-full bg-transparent text-sm text-[#172722] placeholder:text-[#74827C] focus:outline-none dark:text-[#F4EFE6] dark:placeholder:text-[#7E9289]"
                  aria-label="Search destinations or properties"
                />
              </div>
              <button
                type="submit"
                className="h-12 shrink-0 rounded-xl bg-[#D4653E] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B9512D] active:scale-[0.99]"
              >
                Explore Stays
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#D8E1DC]">
              <span>50+ destinations</span>
              <span aria-hidden="true">·</span>
              <span>Live web & Android sync</span>
              <span aria-hidden="true">·</span>
              <span>Instant Razorpay checkout</span>
            </div>

            <div className="mt-5 md:hidden">
              <PWAInstallButton className="bg-[#FCFBF8] text-[#1A3B30] hover:bg-[#F4F0E8] dark:bg-[#D4653E] dark:text-white" />
            </div>
          </div>

          <div className="relative min-h-[260px] lg:col-span-6 lg:min-h-[460px]">
            <SafeImage
              src={heroVilla}
              alt="BapusVilla luxury infinity pool overlooking the coast"
              className="h-full w-full object-cover lg:absolute lg:inset-0"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A3B30] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#1A3B30] lg:via-[#1A3B30]/15 lg:to-transparent" />
          </div>
        </div>
      </section>

      {/* Interactive Property Type Filter Tabs */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
              Curated Stays
            </h2>
            <p className="mt-1 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
              Live listings from our database paired with signature estates.
            </p>
          </div>
          <Link
            to="/properties"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#D4653E] hover:underline"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {propertyTypes.map((type) => {
            const active = selectedType === type.value;
            return (
              <button
                key={type.value}
                type="button"
                onClick={() => setSelectedType(type.value)}
                className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1A3B30] bg-[#1A3B30] text-[#FCFBF8] dark:border-[#D4653E] dark:bg-[#D4653E]'
                    : 'border-[#E5DFD4] bg-white text-[#4B5A54] hover:border-[#CBC2B3] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>

        {loading && featured.length === 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-[#E5DFD4] bg-[#F4F0E8] dark:border-[#223930] dark:bg-[#14251F]"
              />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#E5DFD4] bg-[#F4F0E8]/60 p-8 text-center dark:border-[#223930] dark:bg-[#14251F]">
            <p className="text-sm text-[#5B6963] dark:text-[#9DB0A8]">
              No stays found for this category yet.
            </p>
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className="mt-3 text-sm font-semibold text-[#D4653E]"
            >
              Show all stays
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                saved={isFavorite(property.id)}
                onToggleSave={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular Destinations (Horizontal Snap Carousel on Mobile, 3-Col Grid on Desktop) */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
              Popular Destinations
            </h2>
            <p className="mt-1 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
              Coastal Goa to Himalayan valleys.
            </p>
          </div>
          <Link
            to="/destinations"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#D4653E] hover:underline"
          >
            All cities
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible">
          {popularDestinations.map((dest) => (
            <Link
              key={dest.name}
              to={`/properties?q=${encodeURIComponent(dest.name)}`}
              className="group relative aspect-[4/3] w-[78vw] shrink-0 snap-start overflow-hidden rounded-2xl md:w-auto"
            >
              <SafeImage
                src={dest.image}
                alt={dest.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="font-serif text-2xl font-semibold">{dest.name}</h3>
                <p className="mt-0.5 text-xs text-white/85 tabular-nums">
                  {dest.propertyCount} properties · {dest.avgRating} avg rating
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Choose BapusVilla */}
      <section className="border-y border-[#E5DFD4] bg-[#F4F0E8]/60 py-12 dark:border-[#20352D] dark:bg-[#11201B]">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Verified Luxury Estates',
                body: 'Every villa and resort is reviewed by our team before publishing, with full directions unlocked after payment.',
              },
              {
                icon: Clock,
                title: 'Real-Time Session Sync',
                body: 'Log in once across the BapusVilla website and your Android app. Trips, edits, and cancellations stay mirrored.',
              },
              {
                icon: Sparkles,
                title: 'Flexible Dining & Extra Beds',
                body: 'Select breakfast, lunch, or dinner plans, allocate extra beds per room, and view live date-wise pricing.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1A3B30] text-[#E5C98B] dark:bg-[#1D352C]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#5B6963] dark:text-[#A4B3AC]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
          Guest Stories
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {guestTestimonials.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-[#E5DFD4] bg-white p-6 dark:border-[#223930] dark:bg-[#14251F]"
            >
              <div className="flex items-center gap-0.5 text-[#C6973F]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#394842] dark:text-[#CBD5D0]">
                “{t.quote}”
              </p>
              <p className="mt-4 text-xs font-semibold text-[#172722] dark:text-[#F4EFE6]">
                {t.name}
                <span className="font-normal text-[#5B6963] dark:text-[#9DB0A8]">
                  {' '}
                  · {t.role} · {t.location}
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Host Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-6 md:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#1A3B30] p-7 text-[#FCFBF8] md:flex-row md:items-center md:p-10">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-semibold md:text-4xl">
              Own a villa or boutique stay?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#D8E1DC]">
              List your property, configure seasonal pricing and meal plans, and confirm guest
              bookings right from your phone.
            </p>
          </div>
          <Link
            to="/list-property"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#D4653E] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#B9512D]"
          >
            List Your Property
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
