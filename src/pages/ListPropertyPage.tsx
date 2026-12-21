import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { usePropertyForm } from '@/hooks/usePropertyForm';
import { saveRoomPricing } from '@/lib/roomPricing';
import { PropertyEditor } from '@/components/property/PropertyEditor';

export const ListPropertyPage: React.FC = () => {
  const { user, loading: authLoading, refreshRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const form = usePropertyForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth?type=owner&redirect=%2Flist-property');
    }
  }, [user, authLoading, navigate]);

  const uploadFile = async (file: File, path: string): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from('property-images')
      .upload(path, file, { upsert: true });
    if (error || !data) return null;
    const { data: pub } = supabase.storage.from('property-images').getPublicUrl(data.path);
    return pub.publicUrl;
  };

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      let coverUrl = '';
      if (form.formData.coverImage) {
        const ext = form.formData.coverImage.name.split('.').pop() || 'jpg';
        coverUrl =
          (await uploadFile(form.formData.coverImage, `${user.id}/cover-${Date.now()}.${ext}`)) || '';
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
          zip_code: form.formData.zipCode || null,
          google_map_link: form.formData.googleMapLink || null,
          contact_email: form.formData.contactEmail || null,
          contact_phone: form.formData.contactPhone || null,
          cover_image: coverUrl || null,
          is_published: false,
          status: 'pending',
        })
        .select('id')
        .single();

      if (error || !property) throw error || new Error('Failed to create property');

      for (const img of form.formData.galleryImages) {
        if (!img.file) continue;
        const ext = img.file.name.split('.').pop() || 'jpg';
        const url = await uploadFile(
          img.file,
          `${user.id}/${property.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
        );
        if (url) {
          await supabase.from('property_images').insert({
            property_id: property.id,
            image_url: url,
          });
        }
      }

      for (const amenityId of form.formData.amenities) {
        await supabase.from('property_amenities').insert({
          property_id: property.id,
          amenity_id: amenityId,
        });
      }

      for (const room of form.formData.roomTypes) {
        const { data: newRoom, error: roomErr } = await supabase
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
        if (roomErr) throw roomErr;
        if (newRoom) await saveRoomPricing(newRoom.id, room.datePricing);
      }

      await supabase.from('user_roles').insert({
        user_id: user.id,
        role: 'property_owner',
      });
      await refreshRole();

      showToast({
        title: 'Property submitted!',
        description: 'Your listing is saved and pending admin approval.',
        variant: 'success',
      });
      navigate('/admin/properties');
    } catch (err) {
      showToast({
        title: 'Submission failed',
        description: err instanceof Error ? err.message : 'Unable to submit property.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PropertyEditor
      title="List Your Property"
      subtitle="Publish your villa, resort, or heritage stay on BapusVilla web and Android."
      submitLabel="Submit for Approval"
      {...form}
      onSubmit={handleSubmit}
      isSubmitting={submitting}
    />
  );
};
