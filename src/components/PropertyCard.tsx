import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import type { Property } from '@/data/properties';
import { SafeImage } from '@/components/ui/SafeImage';

interface PropertyCardProps {
  property: Property;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  compact?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  saved = false,
  onToggleSave,
  compact = false,
}) => {
  return (
    <Link
      to={`/property/${property.slug}`}
      className="group block overflow-hidden rounded-2xl border border-[#E5DFD4] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#223930] dark:bg-[#14251F]"
    >
      <div className={`relative overflow-hidden ${compact ? 'aspect-[4/3]' : 'aspect-[16/11]'}`}>
        <SafeImage
          src={property.image}
          alt={property.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
        {onToggleSave && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleSave(property.id);
            }}
            className="absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#172722] backdrop-blur-xs transition-transform active:scale-90 dark:bg-[#0E1A16]/85 dark:text-[#F4EFE6]"
            aria-label={saved ? 'Remove from saved stays' : 'Save stay'}
          >
            <Heart
              className={`h-4 w-4 ${saved ? 'fill-[#D4653E] text-[#D4653E]' : 'text-current'}`}
            />
          </button>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5B6963] dark:text-[#9DB0A8]">
          <span className="truncate capitalize">
            {property.type} · {property.city}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold tabular-nums text-[#172722] dark:text-[#F4EFE6]">
            <Star className="h-3.5 w-3.5 fill-[#C6973F] text-[#C6973F]" />
            {property.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-1 line-clamp-1 font-serif text-xl font-semibold leading-snug text-[#172722] transition-colors group-hover:text-[#D4653E] dark:text-[#F4EFE6]">
          {property.name}
        </h3>

        <p className="mt-0.5 truncate text-xs text-[#5B6963] dark:text-[#9DB0A8]">
          {property.location}
          {property.reviewCount > 0 ? ` · ${property.reviewCount} reviews` : ''}
        </p>

        <div className="mt-3 flex items-baseline justify-between border-t border-[#ECE6DA] pt-3 dark:border-[#223930]">
          <div className="tabular-nums">
            <span className="font-serif text-xl font-semibold text-[#1A3B30] dark:text-[#F4EFE6]">
              ₹{property.priceFrom.toLocaleString('en-IN')}
            </span>
            <span className="ml-1 text-xs text-[#5B6963] dark:text-[#9DB0A8]">/ night</span>
          </div>
          <span className="text-xs font-semibold text-[#D4653E]">View stay</span>
        </div>
      </div>
    </Link>
  );
};
