export interface StayItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryType: 'resort' | 'ashram' | 'temple' | 'girivalam';
  locality: string;
  distance: string;
  price: string;
  image: string;
  verified: boolean;
  amenities: string[];
  description: string;
  status?: 'Active' | 'Inactive' | 'Pending';
  phone?: string;
  whatsappNumber?: string;
  zones?: string[];
}

export interface CabRoute {
  id: string;
  slug: string;
  title: string;
  pickup: string;
  distance: string;
  duration: string;
  highway: string;
  highlight: string;
  badge: string;
  fareEst: string;
  image: string;
  vehicleTypes: string[];
  status?: 'Active' | 'Inactive';
  phone?: string;
  whatsappNumber?: string;
  zones?: string[];
}

export interface HubListingCard {
  id: string;
  slug: string;
  name: string;
  category: string;
  type?: 'stay' | 'cab';
  locality?: string;
  distanceOrAddress: string;
  price: string;
  priceSubtitle?: string;
  image: string;
  verified: boolean;
  amenities?: string[];
  description: string;
  phone?: string;
  whatsappNumber?: string;
  zones?: string[];
  vehicleTypes?: string[];
}

export interface PournamiDate {
  id: string;
  month: string;
  day: string;
  name: string;
  tamilMonth: string;
  tithiStart: string;
  tithiEnd: string;
  isFeatured?: boolean;
}

export interface AshtaLingamItem {
  id: string;
  name: string;
  direction: string;
  tamilDirection: string;
  order: string;
  distance: string;
  description: string;
  rasis: string[];
  governingText: string;
}

export interface RasiSign {
  id: string;
  englishName: string;
  tamilName: string;
  rulingLingamId: string;
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

export type ListingCategory = 
  | 'Hotels' 
  | 'Lodges' 
  | 'Homestays' 
  | 'Restaurants' 
  | 'Tourist Places' 
  | 'Taxi / Cab Services';

export type ListingStatus = 'Active' | 'Inactive' | 'Pending';

export interface ListingItem {
  id: string;
  slug: string;
  name: string;
  category: ListingCategory;
  type?: string;
  description: string;
  shortDescription?: string;
  address: string;
  location: string;
  contactNumber: string;
  phone?: string;
  secondaryPhone?: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  price: string;
  image: string;
  status: ListingStatus;
  createdAt?: string;
  zones?: string[];
  googleMapsUrl?: string;
  amenities?: string[];
  verified?: boolean;
  needsReview?: boolean;
}

export type ClickEventType = 'call_click' | 'whatsapp_click' | 'book_click';
export type ListingType = 'stay' | 'cab';

export interface ClickRecord {
  id?: string;
  listing_id: string;
  listing_name: string;
  listing_type: ListingType;
  event_type: ClickEventType;
  timestamp: string;
  timestamp_ms?: number;
}

export interface ClickMetricCounts {
  call: number;
  whatsapp: number;
  book: number;
  total: number;
}

export interface ListingClickStats {
  listing_id: string;
  listing_name: string;
  listing_type: ListingType;
  today: ClickMetricCounts;
  last7Days: ClickMetricCounts;
  last30Days: ClickMetricCounts;
  allTime: ClickMetricCounts;
}

export type LeadType = 'stay' | 'cab' | 'contact' | 'pournami';
export type LeadStatus = 'new' | 'contacted' | 'confirmed' | 'closed' | 'pending' | 'cancelled';

export interface AdminLead {
  id: string;
  type: LeadType;
  propertyId: string;
  propertyName: string;
  propertySlug: string;
  name: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  message: string;
  source: string;
  status: LeadStatus;
  createdAt?: any;
  // Backward compatibility fields
  guestName?: string;
  serviceType?: string;
  details?: string;
  date?: string;
}

export interface ImageItem {
  id: string;
  title: string;
  url: string;
  category: 'Stays' | 'Cabs' | 'Girivalam' | 'Lingams' | 'Festivals' | 'General';
  uploadedAt: string;
  size?: string;
}

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  emergencyNotice: string;
  festivalBannerActive: boolean;
  festivalBannerText: string;
  helplinePhone: string;
  portalEmail: string;
  pournamiPassPrice: string;
  pournamiPassDescription: string;
  faqs: FaqItem[];
}

export interface SettingsData {
  portalName: string;
  supportPhone: string;
  emergencyHelpline: string;
  email: string;
  address: string;
  enablePublicBookings: boolean;
  maintenanceMode: boolean;
}

export type ThemePresetId = 
  | 'temple-green' 
  | 'royal-black-gold' 
  | 'premium-blue' 
  | 'terracotta-heritage' 
  | 'custom';

export interface ThemeSettings {
  presetId: ThemePresetId;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  updatedAt?: any;
  updatedBy?: string;
}

export interface ThemePreset {
  id: Exclude<ThemePresetId, 'custom'>;
  name: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
}

