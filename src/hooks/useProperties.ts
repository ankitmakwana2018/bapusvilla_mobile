import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/integrations/supabase/client';
import { curatedProperties, type Property, type PropertyCategory } from '@/data/properties';
import heroVilla from '@/assets/hero-villa.jpg';

interface DbPropertyRow {
  id: string;
  name: string;
  city: string;
  country: string;
  state: string | null;
  address: string;
  description: string | null;
  property_type: string;
  cover_image: string | null;
  rating: number | null;
  review_count: number | null;
  is_featured: boolean | null;
  room_types: { base_price: number }[];
}

export function useProperties() {
  const [liveProperties, setLiveProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLive = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('properties')
        .select(
          `
          id,
          name,
          city,
          country,
          state,
          address,
          description,
          property_type,
          cover_image,
          rating,
          review_count,
          is_featured,
          room_types(base_price)
        `
        )
        .eq('is_published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const mapped: Property[] = ((data as unknown as DbPropertyRow[]) || []).map((p) => {
        const minPrice = p.room_types?.length
          ? Math.min(...p.room_types.map((r) => Number(r.base_price) || 0))
          : 0;
        const type = (['hotel', 'villa', 'resort', 'apartment', 'lodge', 'heritage'].includes(
          p.property_type
        )
          ? p.property_type
          : 'villa') as PropertyCategory;

        return {
          id: p.id,
          slug: p.id,
          name: p.name,
          type,
          description: p.description || '',
          shortDescription: (p.description || '').slice(0, 110),
          location: `${p.city}, ${p.state || p.country}`,
          city: p.city,
          state: p.state || p.country,
          image: p.cover_image || heroVilla,
          images: [p.cover_image || heroVilla],
          rating: p.rating ? Number(p.rating) : 4.8,
          reviewCount: p.review_count || 0,
          priceFrom: minPrice || 6500,
          amenities: ['Free WiFi', 'Verified Stay', 'Instant Sync'],
          highlights: ['Verified Listing'],
          rooms: [],
          featured: Boolean(p.is_featured),
          verified: true,
          isLive: true,
        };
      });

      setLiveProperties(mapped);
    } catch (err) {
      console.error('Error loading live properties:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLive();

    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('public-properties-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'properties' },
        () => {
          fetchLive();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchLive]);

  const allProperties = [...liveProperties, ...curatedProperties];
  return { properties: allProperties, liveProperties, loading, refresh: fetchLive };
}
