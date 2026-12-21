import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Heart, X } from 'lucide-react';
import { propertyTypes } from '@/data/properties';
import { useProperties } from '@/hooks/useProperties';
import { useFavorites } from '@/hooks/useFavorites';
import { PropertyCard } from '@/components/PropertyCard';

export const PropertiesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const initialType = searchParams.get('type') || 'all';

  const { properties, loading } = useProperties();
  const { savedIds, isFavorite, toggleFavorite } = useFavorites();

  const [query, setQuery] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState(initialType);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 60000]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return properties.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q);
      const matchesType = selectedType === 'all' || p.type === selectedType;
      const matchesPrice = p.priceFrom >= priceRange[0] && p.priceFrom <= priceRange[1];
      const matchesSaved = !savedOnly || savedIds.includes(p.id);
      return matchesQuery && matchesType && matchesPrice && matchesSaved;
    });
  }, [properties, query, selectedType, priceRange, savedOnly, savedIds]);

  const clearFilters = () => {
    setQuery('');
    setSelectedType('all');
    setPriceRange([0, 60000]);
    setSavedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#172722] md:text-4xl dark:text-[#F4EFE6]">
            Explore Stays
          </h1>
          <p className="mt-1 text-sm tabular-nums text-[#5B6963] dark:text-[#9DB0A8]">
            {filtered.length} {filtered.length === 1 ? 'stay' : 'stays'} available
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
            savedOnly
              ? 'border-[#D4653E] bg-[#D4653E] text-white'
              : 'border-[#E5DFD4] bg-white text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${savedOnly ? 'fill-current' : ''}`} />
          Saved ({savedIds.length})
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="mt-5 flex gap-2">
        <div className="flex min-h-[48px] flex-1 items-center gap-2.5 rounded-2xl border border-[#E5DFD4] bg-white px-4 dark:border-[#243B32] dark:bg-[#14251F]">
          <Search className="h-4 w-4 shrink-0 text-[#5B6963] dark:text-[#9DB0A8]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city, villa name, or neighborhood"
            className="w-full bg-transparent text-sm text-[#172722] placeholder:text-[#74827C] focus:outline-none dark:text-[#F4EFE6]"
            aria-label="Search stays"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#5B6963] hover:bg-[#F4F0E8] dark:hover:bg-[#1D352C]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setFilterSheetOpen(true)}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#E5DFD4] bg-white px-4 text-xs font-semibold text-[#172722] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#F4EFE6]"
          aria-label="Open price filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        {propertyTypes.map((type) => {
          const active = selectedType === type.value;
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => setSelectedType(type.value)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#1A3B30] bg-[#1A3B30] text-[#FCFBF8] dark:border-[#D4653E] dark:bg-[#D4653E]'
                  : 'border-[#E5DFD4] bg-white text-[#4B5A54] dark:border-[#243B32] dark:bg-[#14251F] dark:text-[#B4C2BC]'
              }`}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      {/* Results */}
      {loading && properties.length === 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-[#E5DFD4] bg-[#F4F0E8] dark:border-[#223930] dark:bg-[#14251F]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#E5DFD4] bg-[#F4F0E8]/60 p-10 text-center dark:border-[#223930] dark:bg-[#14251F]">
          <h2 className="font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
            No matching stays
          </h2>
          <p className="mt-2 text-sm text-[#5B6963] dark:text-[#9DB0A8]">
            Try broadening your search query, price range, or property category.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 h-11 rounded-xl bg-[#1A3B30] px-6 text-xs font-semibold text-white dark:bg-[#D4653E]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              saved={isFavorite(property.id)}
              onToggleSave={toggleFavorite}
            />
          ))}
        </div>
      )}

      {/* Price Filter Bottom Sheet */}
      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 backdrop-blur-xs md:items-center md:p-4"
          onClick={() => setFilterSheetOpen(false)}
        >
          <div
            className="animate-sheet-up w-full max-w-md rounded-t-3xl bg-[#FCFBF8] p-6 pb-8 shadow-2xl md:rounded-3xl dark:bg-[#13241E]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8D0C2] md:hidden dark:bg-[#2C463B]" />
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                Filter Stays
              </h3>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F0E8] text-[#172722] dark:bg-[#1D352C] dark:text-[#F4EFE6]"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold text-[#5B6963] dark:text-[#9DB0A8]">
                Nightly Price Range (INR)
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">Min ₹</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Number(e.target.value) || 0, priceRange[1]])}
                    className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-white px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#243B32] dark:bg-[#172B24]"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">Max ₹</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value) || 60000])}
                    className="mt-1 h-11 w-full rounded-xl border border-[#E5DFD4] bg-white px-3 text-sm tabular-nums focus:border-[#D4653E] focus:outline-none dark:border-[#243B32] dark:bg-[#172B24]"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { label: 'Under ₹10,000', range: [0, 10000] as [number, number] },
                  { label: '₹10k – ₹20k', range: [10000, 20000] as [number, number] },
                  { label: '₹20k+', range: [20000, 100000] as [number, number] },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPriceRange(preset.range)}
                    className="min-h-[38px] rounded-xl border border-[#E5DFD4] bg-[#F4F0E8] px-3 text-xs font-medium text-[#172722] dark:border-[#243B32] dark:bg-[#1B3129] dark:text-[#F4EFE6]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  clearFilters();
                  setFilterSheetOpen(false);
                }}
                className="h-12 flex-1 rounded-xl border border-[#E5DFD4] text-sm font-semibold text-[#172722] dark:border-[#2E493E] dark:text-[#F4EFE6]"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="h-12 flex-1 rounded-xl bg-[#D4653E] text-sm font-semibold text-white"
              >
                Show {filtered.length} Stays
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
