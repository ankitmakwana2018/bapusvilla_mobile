import { useState } from 'react';
import { readMealOptions, type MealOptions } from '@/lib/mealPricing';

export interface DatePricing {
  id: string;
  startDate: string; // yyyy-MM-dd
  endDate: string; // yyyy-MM-dd
  price: number;
  label: string;
}

export interface RoomTypeDraft {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  maxOccupancy: number;
  extraBedPrice: number;
  mealOptions: MealOptions;
  bedType: string;
  roomSize: string;
  totalRooms: number;
  imageFile?: File;
  imagePreview?: string;
  datePricing: DatePricing[];
}

export interface PropertyFormData {
  name: string;
  description: string;
  propertyType: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  googleMapLink: string;
  contactEmail: string;
  contactPhone: string;
  coverImage?: File;
  coverImagePreview?: string;
  galleryImages: { file?: File; preview: string; existing?: boolean }[];
  amenities: string[];
  roomTypes: RoomTypeDraft[];
}

export const initialPropertyFormData: PropertyFormData = {
  name: '',
  description: '',
  propertyType: 'villa',
  address: '',
  city: '',
  state: '',
  country: 'India',
  zipCode: '',
  googleMapLink: '',
  contactEmail: '',
  contactPhone: '',
  galleryImages: [],
  amenities: [],
  roomTypes: [],
};

export const usePropertyForm = () => {
  const [formData, setFormData] = useState<PropertyFormData>(initialPropertyFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const updateFormData = (data: Partial<PropertyFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const addRoomType = (room: Omit<RoomTypeDraft, 'id'>) => {
    setFormData((prev) => ({
      ...prev,
      roomTypes: [
        ...prev.roomTypes,
        {
          ...room,
          mealOptions: room.mealOptions ?? readMealOptions(null),
          id: crypto.randomUUID(),
        },
      ],
    }));
  };

  const updateRoomType = (id: string, updates: Partial<RoomTypeDraft>) => {
    setFormData((prev) => ({
      ...prev,
      roomTypes: prev.roomTypes.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  };

  const removeRoomType = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      roomTypes: prev.roomTypes.filter((r) => r.id !== id),
    }));
  };

  const addGalleryImage = (file: File) => {
    const preview = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, { file, preview }],
    }));
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => {
      const next = [...prev.galleryImages];
      const item = next[index];
      if (item && !item.existing) {
        URL.revokeObjectURL(item.preview);
      }
      next.splice(index, 1);
      return { ...prev, galleryImages: next };
    });
  };

  const setCoverImage = (file: File) => {
    if (formData.coverImage && formData.coverImagePreview) {
      URL.revokeObjectURL(formData.coverImagePreview);
    }
    setFormData((prev) => ({
      ...prev,
      coverImage: file,
      coverImagePreview: URL.createObjectURL(file),
    }));
  };

  const toggleAmenity = (amenityId: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenityId)
        ? prev.amenities.filter((id) => id !== amenityId)
        : [...prev.amenities, amenityId],
    }));
  };

  const resetForm = () => {
    setFormData(initialPropertyFormData);
    setCurrentStep(1);
  };

  return {
    formData,
    currentStep,
    setCurrentStep,
    totalSteps,
    updateFormData,
    addRoomType,
    updateRoomType,
    removeRoomType,
    addGalleryImage,
    removeGalleryImage,
    setCoverImage,
    toggleAmenity,
    resetForm,
  };
};
