import type { MealOptions } from '@/lib/mealPricing';
import propertyResort from '@/assets/property-resort.jpg';
import propertyHotel from '@/assets/property-hotel.jpg';
import propertyLodge from '@/assets/property-lodge.jpg';
import propertyVilla2 from '@/assets/property-villa-2.jpg';
import propertyHeritage from '@/assets/property-heritage.jpg';
import propertyApartment from '@/assets/property-apartment.jpg';
import heroVilla from '@/assets/hero-villa.jpg';
import roomDeluxe from '@/assets/room-deluxe.jpg';
import roomSuite from '@/assets/room-suite.jpg';
import roomFamily from '@/assets/room-family.jpg';

export type PropertyCategory = 'hotel' | 'villa' | 'resort' | 'apartment' | 'lodge' | 'heritage';

export interface Room {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  maxGuests: number;
  extraBedPrice?: number;
  mealOptions?: MealOptions;
  totalRooms?: number;
  beds: number;
  baths: number;
  size: number;
  bedType?: string;
  amenities: string[];
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  type: PropertyCategory;
  description: string;
  shortDescription: string;
  location: string;
  city: string;
  state: string;
  image: string;
  images: string[];
  rating: number;
  reviewCount: number;
  priceFrom: number;
  amenities: string[];
  highlights: string[];
  rooms: Room[];
  featured: boolean;
  verified: boolean;
  isLive?: boolean;
}

export const curatedProperties: Property[] = [
  {
    id: '1',
    slug: 'bapus-villa-goa',
    name: 'BapusVilla',
    type: 'villa',
    description:
      'Experience luxury living at BapusVilla, a stunning beachfront property in Goa. This exclusive villa offers breathtaking ocean views, private pool, and personalized butler service. Perfect for families and groups seeking an unforgettable vacation.',
    shortDescription: 'Luxury beachfront villa with private pool and ocean views',
    location: 'Candolim Beach, North Goa',
    city: 'Goa',
    state: 'Goa',
    image: heroVilla,
    images: [heroVilla, roomDeluxe, roomSuite, roomFamily],
    rating: 4.9,
    reviewCount: 248,
    priceFrom: 8500,
    amenities: [
      'Private Pool',
      'Beach Access',
      'Free WiFi',
      'Butler Service',
      'Airport Transfer',
      'Breakfast Included',
      'Air Conditioning',
      'Kitchen',
    ],
    highlights: ['Beachfront Location', 'Sunset Views', 'Private Chef Available'],
    rooms: [
      {
        id: '1-1',
        name: 'Deluxe Room',
        description: 'Elegant room with garden views',
        image: roomDeluxe,
        price: 8500,
        maxGuests: 2,
        extraBedPrice: 1500,
        beds: 1,
        baths: 1,
        size: 450,
        bedType: 'King Bed',
        amenities: ['Free WiFi', 'Breakfast', 'AC'],
      },
      {
        id: '1-2',
        name: 'Pool Suite',
        description: 'Suite with private plunge pool',
        image: roomSuite,
        price: 15000,
        maxGuests: 4,
        extraBedPrice: 2000,
        beds: 2,
        baths: 2,
        size: 800,
        bedType: 'King Bed',
        amenities: ['Private Pool', 'Ocean View', 'Butler'],
      },
      {
        id: '1-3',
        name: 'Family Villa',
        description: 'Perfect for families',
        image: roomFamily,
        price: 25000,
        maxGuests: 8,
        extraBedPrice: 2500,
        beds: 4,
        baths: 3,
        size: 1500,
        bedType: '4 King Beds',
        amenities: ['Private Pool', 'Kitchen', 'Garden'],
      },
    ],
    featured: true,
    verified: true,
  },
  {
    id: '2',
    slug: 'palm-beach-resort',
    name: 'Palm Beach Resort & Spa',
    type: 'resort',
    description:
      'A world-class beachfront resort offering luxury accommodations, multiple restaurants, spa services, and water sports. Perfect for both romantic getaways and family vacations.',
    shortDescription: 'Premium beachfront resort with spa and multiple dining options',
    location: 'Calangute Beach, North Goa',
    city: 'Goa',
    state: 'Goa',
    image: propertyResort,
    images: [propertyResort, roomSuite, roomDeluxe],
    rating: 4.7,
    reviewCount: 512,
    priceFrom: 12000,
    amenities: ['Infinity Pool', 'Spa', 'Private Beach', 'Restaurant', 'Free WiFi', 'Fitness Center', 'Kids Club'],
    highlights: ['Direct Beach Access', 'Award-Winning Spa', 'Sunset Dining'],
    rooms: [
      {
        id: '2-1',
        name: 'Garden Room',
        description: 'Serene room overlooking tropical gardens',
        image: roomDeluxe,
        price: 12000,
        maxGuests: 2,
        extraBedPrice: 1800,
        beds: 1,
        baths: 1,
        size: 480,
        bedType: 'Queen Bed',
        amenities: ['Garden View', 'Breakfast', 'Balcony'],
      },
      {
        id: '2-2',
        name: 'Oceanfront Suite',
        description: 'Luxurious suite with ocean views',
        image: roomSuite,
        price: 22000,
        maxGuests: 3,
        extraBedPrice: 2200,
        beds: 1,
        baths: 2,
        size: 700,
        bedType: 'King Bed',
        amenities: ['Ocean View', 'Lounge', 'Butler'],
      },
    ],
    featured: true,
    verified: true,
  },
  {
    id: '3',
    slug: 'the-tea-hotel-mumbai',
    name: 'The Tea Hotel',
    type: 'hotel',
    description:
      'A boutique hotel in the heart of Mumbai offering modern luxury with personalized service. Walking distance to major attractions, shopping, and dining.',
    shortDescription: 'Modern boutique hotel in downtown Mumbai',
    location: 'Colaba, South Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    image: propertyHotel,
    images: [propertyHotel, roomDeluxe, roomSuite],
    rating: 4.5,
    reviewCount: 832,
    priceFrom: 9500,
    amenities: ['Rooftop Bar', 'Restaurant', 'Free WiFi', 'Gym', 'Concierge', 'Valet Parking', 'Business Center'],
    highlights: ['Central Location', 'Award-Winning Restaurant', 'City Views'],
    rooms: [
      {
        id: '3-1',
        name: 'Classic Room',
        description: 'Stylish room with city views',
        image: roomDeluxe,
        price: 9500,
        maxGuests: 2,
        extraBedPrice: 1500,
        beds: 1,
        baths: 1,
        size: 350,
        bedType: 'Queen Bed',
        amenities: ['City View', 'WiFi', 'Minibar'],
      },
      {
        id: '3-2',
        name: 'Executive Suite',
        description: 'Spacious suite with living area',
        image: roomSuite,
        price: 18000,
        maxGuests: 2,
        extraBedPrice: 2000,
        beds: 1,
        baths: 1,
        size: 550,
        bedType: 'King Bed',
        amenities: ['Living Room', 'Work Desk', 'Butler'],
      },
    ],
    featured: false,
    verified: true,
  },
  {
    id: '4',
    slug: 'himalayan-lodge-manali',
    name: 'Himalayan Mountain Lodge',
    type: 'lodge',
    description:
      'Escape to the mountains at this stunning wooden lodge in Manali. Surrounded by pine forests with breathtaking Himalayan views, perfect for nature lovers and adventure seekers.',
    shortDescription: 'Cozy mountain lodge with stunning Himalayan views',
    location: 'Old Manali',
    city: 'Manali',
    state: 'Himachal Pradesh',
    image: propertyLodge,
    images: [propertyLodge, roomFamily, roomDeluxe],
    rating: 4.8,
    reviewCount: 423,
    priceFrom: 6500,
    amenities: ['Mountain Views', 'Fireplace', 'Free WiFi', 'Restaurant', 'Trekking Guides', 'Bonfire', 'Library'],
    highlights: ['Snow-Capped Views', 'Adventure Activities', 'Local Cuisine'],
    rooms: [
      {
        id: '4-1',
        name: 'Valley View Room',
        description: 'Cozy room with valley views',
        image: roomDeluxe,
        price: 6500,
        maxGuests: 2,
        extraBedPrice: 1200,
        beds: 1,
        baths: 1,
        size: 320,
        bedType: 'Double Bed',
        amenities: ['Mountain View', 'Heater', 'Balcony'],
      },
      {
        id: '4-2',
        name: 'Family Cottage',
        description: 'Spacious cottage for families',
        image: roomFamily,
        price: 14000,
        maxGuests: 6,
        extraBedPrice: 1800,
        beds: 3,
        baths: 2,
        size: 900,
        bedType: '3 Queen Beds',
        amenities: ['Private Garden', 'Fireplace', 'Kitchen'],
      },
    ],
    featured: true,
    verified: true,
  },
  {
    id: '5',
    slug: 'sunset-villa-kerala',
    name: 'Sunset Bay Villa',
    type: 'villa',
    description:
      'A luxurious private villa overlooking the Arabian Sea in Kerala. Features infinity pool, Ayurvedic spa, and authentic Kerala cuisine. The perfect wellness retreat.',
    shortDescription: 'Private villa with infinity pool overlooking the sea',
    location: 'Varkala Beach',
    city: 'Varkala',
    state: 'Kerala',
    image: propertyVilla2,
    images: [propertyVilla2, roomSuite, roomDeluxe],
    rating: 4.9,
    reviewCount: 167,
    priceFrom: 18000,
    amenities: ['Infinity Pool', 'Ayurvedic Spa', 'Private Beach', 'Chef', 'Yoga Classes', 'Airport Transfer'],
    highlights: ['Cliffside Location', 'Wellness Focus', 'Sunset Views'],
    rooms: [
      {
        id: '5-1',
        name: 'Ocean Suite',
        description: 'Suite with panoramic ocean views',
        image: roomSuite,
        price: 18000,
        maxGuests: 2,
        extraBedPrice: 2500,
        beds: 1,
        baths: 1,
        size: 600,
        bedType: 'King Bed',
        amenities: ['Ocean View', 'Private Balcony', 'Spa Bath'],
      },
    ],
    featured: true,
    verified: true,
  },
  {
    id: '6',
    slug: 'royal-heritage-palace-jaipur',
    name: 'Royal Heritage Palace',
    type: 'heritage',
    description:
      'Stay like royalty in this restored 19th-century palace hotel. Features original architecture, antique furnishings, and royal hospitality in the heart of the Pink City.',
    shortDescription: 'Historic palace hotel with royal heritage and modern luxury',
    location: 'Civil Lines, Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    image: propertyHeritage,
    images: [propertyHeritage, roomSuite, roomFamily],
    rating: 4.8,
    reviewCount: 589,
    priceFrom: 22000,
    amenities: [
      'Heritage Architecture',
      'Pool',
      'Spa',
      'Fine Dining',
      'Cultural Shows',
      'Palace Tour',
      'Vintage Car Rides',
    ],
    highlights: ['Royal Experience', 'Historic Palace', 'Award-Winning Restaurant'],
    rooms: [
      {
        id: '6-1',
        name: 'Heritage Suite',
        description: 'Royal suite with antique décor',
        image: roomSuite,
        price: 22000,
        maxGuests: 2,
        extraBedPrice: 3000,
        beds: 1,
        baths: 1,
        size: 700,
        bedType: 'King Bed',
        amenities: ['Palace View', 'Antique Furniture', 'Butler'],
      },
      {
        id: '6-2',
        name: 'Maharaja Suite',
        description: 'The grandest accommodation',
        image: roomFamily,
        price: 45000,
        maxGuests: 4,
        extraBedPrice: 4000,
        beds: 2,
        baths: 2,
        size: 1200,
        bedType: '2 King Beds',
        amenities: ['Private Terrace', 'Living Room', 'Royal Dining'],
      },
    ],
    featured: false,
    verified: true,
  },
  {
    id: '7',
    slug: 'urban-suites-bangalore',
    name: 'Urban Suites Bangalore',
    type: 'apartment',
    description:
      "Modern serviced apartments in the heart of Bangalore's tech hub. Perfect for business travelers and long stays with full kitchen and workspace.",
    shortDescription: 'Modern serviced apartments in tech hub location',
    location: 'Indiranagar',
    city: 'Bangalore',
    state: 'Karnataka',
    image: propertyApartment,
    images: [propertyApartment, roomDeluxe, roomSuite],
    rating: 4.4,
    reviewCount: 312,
    priceFrom: 5500,
    amenities: ['Full Kitchen', 'Workspace', 'Gym', 'High-Speed WiFi', 'Laundry', 'Parking', 'Security'],
    highlights: ['Long Stay Discounts', 'Self Check-in', 'Workspace'],
    rooms: [
      {
        id: '7-1',
        name: 'Studio Apartment',
        description: 'Compact studio with all essentials',
        image: roomDeluxe,
        price: 5500,
        maxGuests: 2,
        extraBedPrice: 1200,
        beds: 1,
        baths: 1,
        size: 400,
        bedType: 'Queen Bed',
        amenities: ['Kitchenette', 'WiFi', 'TV'],
      },
      {
        id: '7-2',
        name: '1BHK Apartment',
        description: 'Separate bedroom and living area',
        image: roomSuite,
        price: 8500,
        maxGuests: 3,
        extraBedPrice: 1500,
        beds: 1,
        baths: 1,
        size: 650,
        bedType: 'King Bed',
        amenities: ['Full Kitchen', 'Washer', 'Balcony'],
      },
    ],
    featured: false,
    verified: true,
  },
];

export const propertyTypes: { value: string; label: string }[] = [
  { value: 'all', label: 'All Stays' },
  { value: 'villa', label: 'Villas' },
  { value: 'resort', label: 'Resorts' },
  { value: 'hotel', label: 'Hotels' },
  { value: 'heritage', label: 'Heritage' },
  { value: 'lodge', label: 'Lodges' },
  { value: 'apartment', label: 'Apartments' },
];

export const popularDestinations = [
  { name: 'Goa', state: 'Goa', image: heroVilla, propertyCount: 245, avgRating: '4.8' },
  { name: 'Mumbai', state: 'Maharashtra', image: propertyHotel, propertyCount: 189, avgRating: '4.5' },
  { name: 'Jaipur', state: 'Rajasthan', image: propertyHeritage, propertyCount: 156, avgRating: '4.8' },
  { name: 'Manali', state: 'Himachal Pradesh', image: propertyLodge, propertyCount: 98, avgRating: '4.8' },
  { name: 'Kerala', state: 'Kerala', image: propertyVilla2, propertyCount: 134, avgRating: '4.9' },
  { name: 'Bangalore', state: 'Karnataka', image: propertyApartment, propertyCount: 201, avgRating: '4.4' },
];

export const curatedRooms = [
  {
    id: 'r-1',
    name: 'Deluxe Garden Room',
    category: 'room',
    propertySlug: 'bapus-villa-goa',
    description: 'Elegant comfort with tropical garden views and traditional Goan charm.',
    image: roomDeluxe,
    price: 8500,
    guests: 2,
    beds: 1,
    baths: 1,
    size: 450,
    amenities: ['Free WiFi', 'Breakfast Included', 'Garden View', 'Air Conditioning'],
  },
  {
    id: 'r-2',
    name: 'Private Pool Suite',
    category: 'suite',
    propertySlug: 'bapus-villa-goa',
    description: 'Spacious suite with private plunge pool and panoramic ocean views.',
    image: roomSuite,
    price: 15000,
    guests: 4,
    beds: 2,
    baths: 2,
    size: 800,
    amenities: ['Private Pool', 'Ocean View', 'Butler Service', 'King Bed'],
  },
  {
    id: 'r-3',
    name: 'Family Estate Villa',
    category: 'villa',
    propertySlug: 'bapus-villa-goa',
    description: 'Expansive multi-bedroom estate for families with private garden and pool.',
    image: roomFamily,
    price: 25000,
    guests: 8,
    beds: 4,
    baths: 3,
    size: 1500,
    amenities: ['Private Pool', 'Full Kitchen', 'Garden Lawn', 'Dining Pavilion'],
  },
  {
    id: 'r-4',
    name: 'Maharaja Heritage Suite',
    category: 'suite',
    propertySlug: 'royal-heritage-palace-jaipur',
    description: 'Grand restored 19th-century suite with antique furnishings and terrace.',
    image: propertyHeritage,
    price: 45000,
    guests: 4,
    beds: 2,
    baths: 2,
    size: 1200,
    amenities: ['Private Terrace', 'Living Room', 'Royal Dining', 'Butler'],
  },
];

export const galleryPhotos = [
  { id: 1, src: heroVilla, alt: 'Villa exterior with infinity pool', category: 'exterior' },
  { id: 2, src: roomDeluxe, alt: 'Deluxe room interior', category: 'rooms' },
  { id: 3, src: roomSuite, alt: 'Pool suite with ocean view', category: 'rooms' },
  { id: 4, src: roomFamily, alt: 'Family villa living pavilion', category: 'exterior' },
  { id: 5, src: propertyResort, alt: 'Palm Beach resort grounds', category: 'views' },
  { id: 6, src: propertyHeritage, alt: 'Royal Heritage Palace courtyard', category: 'exterior' },
  { id: 7, src: propertyVilla2, alt: 'Sunset Bay cliffside pool', category: 'amenities' },
  { id: 8, src: propertyLodge, alt: 'Himalayan pine forest lodge', category: 'views' },
];

export const guestTestimonials = [
  {
    name: 'Priya & Arjun Mehta',
    role: 'Family Stay',
    location: 'Mumbai',
    quote:
      'Every detail at BapusVilla Goa felt effortless — from the evening pool lighting to booking extra meals right inside the app.',
  },
  {
    name: 'Rohan Deshmukh',
    role: 'Weekend Escape',
    location: 'Pune',
    quote:
      'Our reservation stayed synced between my laptop and Android phone, and directions unlocked the moment payment cleared.',
  },
  {
    name: 'Ananya Nair',
    role: 'Property Partner',
    location: 'Varkala',
    quote:
      'Managing date-wise pricing and confirming bookings from my phone cut response time down to minutes.',
  },
];

export function getCuratedPropertyBySlug(slug: string): Property | undefined {
  return curatedProperties.find((p) => p.slug === slug || p.id === slug);
}

export { heroVilla, propertyResort, propertyHotel, propertyLodge, propertyVilla2, propertyHeritage, propertyApartment, roomDeluxe, roomSuite, roomFamily };
