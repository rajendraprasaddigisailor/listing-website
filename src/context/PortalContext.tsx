import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { 
  StayItem, 
  CabRoute, 
  PournamiDate, 
  AshtaLingamItem, 
  ListingItem, 
  AdminLead, 
  ImageItem, 
  SiteContent, 
  SettingsData 
} from '../types';
import { 
  STAYS_DATA, 
  CAB_ROUTES, 
  POURNAMI_DATES, 
  ASHTA_LINGAMS, 
  FAQS 
} from '../data/portalData';
import { siteConfig } from '../config/siteConfig';
import { 
  getFirestoreListings, 
  saveFirestoreListing, 
  deleteFirestoreListing,
  getFirestoreStays, 
  saveFirestoreStay, 
  deleteFirestoreStay,
  getFirestoreCabs, 
  saveFirestoreCab, 
  deleteFirestoreCab,
  getFirestoreEvents, 
  saveFirestoreEvent, 
  deleteFirestoreEvent,
  getFirestoreLingams, 
  saveFirestoreLingam,
  getFirestoreLeads, 
  submitLeadToFirestore, 
  updateFirestoreLeadStatus, 
  deleteFirestoreLead,
  getFirestoreSiteContent, 
  saveFirestoreSiteContent,
  getFirestoreSettings, 
  saveFirestoreSettings 
} from '../services/firebaseService';

import { 
  validateAndFormatIndianPhone, 
  validateAndFormatOptionalWhatsApp 
} from '../utils/phoneUtils';
import { slugify, generateUniqueSlug } from '../utils/slugUtils';

const INITIAL_LISTINGS: ListingItem[] = [
  {
    id: 'LIST-101',
    slug: 'arunachala-ramana-heritage-hotel',
    name: 'Arunachala Ramana Heritage Hotel',
    category: 'Hotels',
    description: 'Premier pilgrimage hotel located walking distance from Sri Ramanasramam with serene meditation courtyard, pure satvik dining, and 24-hr hot water.',
    address: 'Post Office Road, Opp. Sri Ramanasramam, Tiruvannamalai 606603',
    location: 'Ramanasramam Road',
    contactNumber: '+91 94433 11223',
    phone: '+919443311223',
    whatsappNumber: '+919443311223',
    price: '₹2,400 / night',
    image: '/assets/images/stay-resort.webp',
    status: 'Active',
    createdAt: 'Oct 12, 2026',
    zones: ['near-ramanasramam', 'homestay']
  },
  {
    id: 'LIST-102',
    slug: 'sri-murugan-pilgrim-lodge-dormitory',
    name: 'Sri Murugan Pilgrim Lodge & Dormitory',
    category: 'Lodges',
    description: 'Clean, budget-friendly lodge with 24-hr check-in, spacious AC/non-AC rooms, and luggage storage for devotees performing Girivalam.',
    address: 'Near East Gopuram Entrance, Big Street, Tiruvannamalai 606601',
    location: 'East Gopuram',
    contactNumber: '+91 98401 55678',
    phone: '+919840155678',
    whatsappNumber: '+919840155678',
    price: '₹850 / night',
    image: '/assets/images/stay-temple-view.webp',
    status: 'Active',
    createdAt: 'Oct 14, 2026',
    zones: ['near-temple', 'budget', 'near-transit']
  },
  {
    id: 'LIST-103',
    slug: 'annamalaiyar-homestay-organic-gardens',
    name: 'Annamalaiyar Homestay & Organic Gardens',
    category: 'Homestays',
    description: 'Traditional Tamil heritage home stay surrounded by coconut palms, unobstructed Arunachala hill view, homemade South Indian meals.',
    address: '42 Girivalam Outer Ring Road, Near Surya Lingam, Tiruvannamalai 606603',
    location: 'Girivalam Path',
    contactNumber: '+91 97890 33445',
    phone: '+919789033445',
    whatsappNumber: '+919789033445',
    price: '₹1,600 / night',
    image: '/assets/images/stay-cottage.webp',
    status: 'Active',
    createdAt: 'Oct 15, 2026',
    zones: ['girivalam-road', 'homestay']
  },
  {
    id: 'LIST-104',
    slug: 'shree-sai-anandha-bhavan',
    name: 'Shree Sai Anandha Bhavan (Pure Veg)',
    category: 'Restaurants',
    description: 'Renowned pure vegetarian satvik restaurant serving piping hot ghee roast dosas, authentic filter coffee, and thali meals for pilgrims.',
    address: 'Car Street, Opposite Raja Gopuram, Tiruvannamalai 606601',
    location: 'Car Street',
    contactNumber: '+91 94441 77889',
    phone: '+919444177889',
    whatsappNumber: '+919444177889',
    price: '₹150 - ₹250 / meal',
    image: '/assets/images/stay-ashram.webp',
    status: 'Active',
    createdAt: 'Oct 16, 2026'
  },
  {
    id: 'LIST-105',
    slug: 'skandashram-virupaksha-sacred-caves',
    name: 'Skandashram & Virupaksha Sacred Caves',
    category: 'Tourist Places',
    description: 'Revered spiritual caves on the eastern slopes of holy Arunachala where Bhagavan Ramana Maharshi meditated from 1899 to 1922.',
    address: 'Arunachala Hill Trekking Trail, via Ramanasramam Path, Tiruvannamalai 606603',
    location: 'Arunachala Hill Path',
    contactNumber: '+91 94433 23722',
    phone: '+919443323722',
    whatsappNumber: '+919443323722',
    price: 'Free Entry',
    image: '/assets/images/hero-arunachala.webp',
    status: 'Active',
    createdAt: 'Oct 10, 2026'
  },
  {
    id: 'LIST-106',
    slug: 'arunachala-24-7-pilgrim-taxi-transfers',
    name: 'Arunachala 24/7 Pilgrim Taxi & Airport Transfers',
    category: 'Taxi / Cab Services',
    description: 'Dedicated air-conditioned cabs (Dzire, Ertiga, Innova Crysta) for Chennai airport transfers, Bangalore outstation, and Girivalam circuit drops.',
    address: 'Bus Stand Road, Near Railway Station Junction, Tiruvannamalai 606601',
    location: 'Railway Station / Bus Stand',
    contactNumber: '+91 98842 99001',
    phone: '+919884299001',
    whatsappNumber: '+919884299001',
    price: '₹3,200 / trip',
    image: '/assets/images/cab-travel.webp',
    status: 'Active',
    createdAt: 'Oct 17, 2026',
    zones: ['chennai-airport-taxi', 'bangalore-to-tiruvannamalai', 'local-auto', 'girivalam-auto-tour']
  },
  {
    id: 'LIST-107',
    slug: 'sannidhi-heritage-eco-retreat',
    name: 'Sannidhi Heritage Eco Retreat',
    category: 'Homestays',
    description: 'Serene eco-cottages on Chengam road with solar power, yoga shala, organic cafe, and guided morning circumambulation walks.',
    address: 'Survey No. 89, Chengam Road, Tiruvannamalai 606603',
    location: 'Chengam Road',
    contactNumber: '+91 91760 44556',
    phone: '+919176044556',
    whatsappNumber: '+919176044556',
    price: '₹2,800 / night',
    image: '/assets/images/stay-resort.webp',
    status: 'Pending',
    createdAt: 'Oct 18, 2026',
    zones: ['near-ramanasramam', 'homestay']
  },
  {
    id: 'LIST-108',
    slug: 'karthikai-guest-lodge-old-town',
    name: 'Karthikai Guest Lodge (Old Town)',
    category: 'Lodges',
    description: 'Convenient traditional stay in old town, close to Pei Gopuram and temple tank, ideal for Karthigai Deepam festival pilgrims.',
    address: '14 Mathalangula Street, Tiruvannamalai 606601',
    location: 'Pei Gopuram / Old Town',
    contactNumber: '+91 93450 12345',
    phone: '+919345012345',
    whatsappNumber: '+919345012345',
    price: '₹900 / night',
    image: '/assets/images/stay-temple-view.webp',
    status: 'Inactive',
    createdAt: 'Sep 29, 2026',
    zones: ['near-temple', 'budget']
  }
];

const INITIAL_LEADS: AdminLead[] = [
  {
    id: 'LEAD-101',
    guestName: 'Suresh Kumar',
    phone: '+91 98401 23456',
    serviceType: 'Pournami Stay',
    details: 'Karthigai Deepam • 2 Nights (Double Bed)',
    date: 'Nov 23, 2026',
    status: 'confirmed'
  },
  {
    id: 'LEAD-102',
    guestName: 'Ananya Iyer',
    phone: '+91 97890 12345',
    serviceType: 'Airport Taxi',
    details: 'Chennai Airport to Tiruvannamalai • Sedan (Dzire)',
    date: 'Dec 22, 2026',
    status: 'pending'
  },
  {
    id: 'LEAD-103',
    guestName: 'Balaji Srinivasan',
    phone: '+91 94441 56789',
    serviceType: 'Resort Booking',
    details: 'Sparsa Eco-Resort • 4 Guests (Family Suite)',
    date: 'Jan 21, 2027',
    status: 'contacted'
  },
  {
    id: 'LEAD-104',
    guestName: 'Meenakshi Devi',
    phone: '+91 98842 33445',
    serviceType: 'Outstation Cab',
    details: 'Bangalore to Arunachala • Innova Crysta Roundtrip',
    date: 'Nov 22, 2026',
    status: 'confirmed'
  },
  {
    id: 'LEAD-105',
    guestName: 'Ravi Chandran',
    phone: '+91 91760 99887',
    serviceType: 'Annual Pournami Pass',
    details: 'Full 12-Month Girivalam Pass • Priority Ashram Stay & Circuit Transfer',
    date: 'Oct 18, 2026',
    status: 'pending'
  }
];

const INITIAL_IMAGES: ImageItem[] = [
  {
    id: 'IMG-1',
    title: 'Arunachala Holy Hill at Sunrise',
    url: '/assets/images/hero-arunachala.webp',
    category: 'General',
    uploadedAt: 'Oct 10, 2026',
    size: '154 KB'
  },
  {
    id: 'IMG-2',
    title: 'Eco-Resort Chengam Road Courtyard',
    url: '/assets/images/stay-resort.webp',
    category: 'Stays',
    uploadedAt: 'Oct 12, 2026',
    size: '263 KB'
  },
  {
    id: 'IMG-3',
    title: 'Ramana Ashram Heritage Guest House',
    url: '/assets/images/stay-ashram.webp',
    category: 'Stays',
    uploadedAt: 'Oct 12, 2026',
    size: '153 KB'
  },
  {
    id: 'IMG-4',
    title: 'Eastern Rajagopuram Rooftop View',
    url: '/assets/images/stay-temple-view.webp',
    category: 'Stays',
    uploadedAt: 'Oct 14, 2026',
    size: '112 KB'
  },
  {
    id: 'IMG-5',
    title: 'Shanti Niketan Girivalam Cottages',
    url: '/assets/images/stay-cottage.webp',
    category: 'Stays',
    uploadedAt: 'Oct 15, 2026',
    size: '292 KB'
  },
  {
    id: 'IMG-6',
    title: 'Air Conditioned Pilgrim Fleet',
    url: '/assets/images/cab-travel.webp',
    category: 'Cabs',
    uploadedAt: 'Oct 15, 2026',
    size: '92 KB'
  },
  {
    id: 'IMG-7',
    title: '14-km Outer Girivalam Pathway',
    url: '/assets/images/girivalam-path.webp',
    category: 'Girivalam',
    uploadedAt: 'Oct 16, 2026',
    size: '163 KB'
  },
  {
    id: 'IMG-8',
    title: 'Pondicherry Highway Route',
    url: '/assets/images/route-pondicherry.webp',
    category: 'Cabs',
    uploadedAt: 'Oct 16, 2026',
    size: '221 KB'
  },
  {
    id: 'IMG-9',
    title: 'Sacred Ashta Lingam Shrine Darshan',
    url: '/assets/images/ashta-lingam.webp',
    category: 'Lingams',
    uploadedAt: 'Oct 17, 2026',
    size: '254 KB'
  }
];

const INITIAL_SITE_CONTENT: SiteContent = {
  heroTitle: 'Spiritual Stays, Cabs & Girivalam Directory',
  heroSubtitle: 'Complete pilgrim companion for Arunachala devotees. Verified hotels, airport taxis, authentic Pournami panchangam timings, and sacred Ashta Lingam guidance.',
  emergencyNotice: 'Karthigai Maha Deepam 2026: Official darshan passes, special bus parking & round-the-clock pilgrim help desk active.',
  festivalBannerActive: true,
  festivalBannerText: 'Karthigai Deepam 2026: Book stays 3-4 weeks in advance. Direct verification and guaranteed booking assistance.',
  helplinePhone: '+91 98400 12345',
  portalEmail: 'support@tiruvannamalaiportal.in',
  pournamiPassPrice: '₹14,999 / year',
  pournamiPassDescription: 'Guaranteed AC room reservation for all 12 Pournami nights of the year, airport/railway pickup allowance, and dedicated Girivalam darshan escort support.',
  faqs: FAQS
};

const INITIAL_SETTINGS: SettingsData = {
  portalName: 'Tiruvannamalai Spiritual Directory Portal',
  supportPhone: siteConfig.supportPhone,
  emergencyHelpline: '108 (Medical) / 100 (Police)',
  email: siteConfig.email,
  address: siteConfig.officeAddress.full,
  enablePublicBookings: true,
  maintenanceMode: false
};

const STORAGE_KEY = 'tiruvannamalai_portal_state_v4';

const normalizeListings = (items: ListingItem[]): ListingItem[] => {
  return items.map(item => ({
    ...item,
    slug: item.slug || slugify(item.name)
  }));
};

const normalizeStays = (items: StayItem[]): StayItem[] => {
  return items.map(item => ({
    ...item,
    slug: item.slug || slugify(item.name)
  }));
};

const normalizeCabs = (items: CabRoute[]): CabRoute[] => {
  return items.map(item => ({
    ...item,
    slug: item.slug || slugify(item.title)
  }));
};

interface PortalContextType {
  listings: ListingItem[];
  stays: StayItem[];
  cabs: CabRoute[];
  events: PournamiDate[];
  lingams: AshtaLingamItem[];
  leads: AdminLead[];
  images: ImageItem[];
  siteContent: SiteContent;
  settings: SettingsData;

  // Listings CRUD
  addListing: (listing: Omit<ListingItem, 'id'>) => Promise<void>;
  updateListing: (id: string, updates: Partial<ListingItem>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;

  // Stays CRUD
  addStay: (stay: Omit<StayItem, 'id'>) => Promise<void>;
  updateStay: (id: string, updates: Partial<StayItem>) => Promise<void>;
  deleteStay: (id: string) => Promise<void>;

  // Cabs CRUD
  addCab: (cab: Omit<CabRoute, 'id'>) => Promise<void>;
  updateCab: (id: string, updates: Partial<CabRoute>) => Promise<void>;
  deleteCab: (id: string) => Promise<void>;

  // Events CRUD
  addEvent: (event: Omit<PournamiDate, 'id'>) => Promise<void>;
  updateEvent: (id: string, updates: Partial<PournamiDate>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Lingams CRUD
  updateLingam: (id: string, updates: Partial<AshtaLingamItem>) => Promise<void>;

  // Leads CRUD
  addLead: (lead: Omit<AdminLead, 'id' | 'date'>) => Promise<string>;
  updateLeadStatus: (id: string, status: AdminLead['status']) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;

  // Images CRUD
  addImage: (image: Omit<ImageItem, 'id' | 'uploadedAt'>) => void;
  deleteImage: (id: string) => void;

  // Site Content & Settings
  updateSiteContent: (updates: Partial<SiteContent>) => Promise<void>;
  updateSettings: (updates: Partial<SettingsData>) => Promise<void>;
  resetToDefaults: () => void;

  // Performance & Caching
  lastSyncTime: number | null;
  isSyncing: boolean;
  refreshData: (force?: boolean) => Promise<void>;
  fetchAdminLeads: () => Promise<void>;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Public Cache TTL: 15 minutes to guarantee Firestore reads stay within safe bounds for 100k+ visitors
  const CACHE_TTL_MS = 15 * 60 * 1000;
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Initialize state strictly from hardcoded defaults so server and client initial renders match 100%
  const [listings, setListings] = useState<ListingItem[]>(INITIAL_LISTINGS);
  const [stays, setStays] = useState<StayItem[]>(STAYS_DATA);
  const [cabs, setCabs] = useState<CabRoute[]>(CAB_ROUTES);
  const [events, setEvents] = useState<PournamiDate[]>(POURNAMI_DATES);
  const [lingams, setLingams] = useState<AshtaLingamItem[]>(ASHTA_LINGAMS);
  const [leads, setLeads] = useState<AdminLead[]>(INITIAL_LEADS);
  const [images, setImages] = useState<ImageItem[]>(INITIAL_IMAGES);
  const [siteContent, setSiteContent] = useState<SiteContent>(INITIAL_SITE_CONTENT);
  const [settings, setSettings] = useState<SettingsData>(INITIAL_SETTINGS);

  const isMountedRef = useRef<boolean>(false);

  const recordCacheUpdate = () => {
    const now = Date.now();
    setLastSyncTime(now);
    try {
      localStorage.setItem(`${STORAGE_KEY}_last_sync`, now.toString());
    } catch {
      // Ignore if localStorage unavailable
    }
  };

  // Read localStorage cache and trigger Firestore refresh inside useEffect AFTER mount
  useEffect(() => {
    // 1. Clean up legacy v1, v2 and v3 localStorage keys from earlier versions
    try {
      ['tiruvannamalai_portal_state_v1', 'tiruvannamalai_portal_state_v2', 'tiruvannamalai_portal_state_v3'].forEach(prefix => {
        ['listings', 'stays', 'cabs', 'events', 'lingams', 'leads', 'images', 'siteContent', 'settings', 'last_sync'].forEach(subKey => {
          localStorage.removeItem(`${prefix}_${subKey}`);
        });
      });
    } catch {
      // Ignore cleanup error
    }

    // 2. Read v4 cached data from localStorage if present
    let cachedLastSync: number | null = null;
    try {
      const savedSync = localStorage.getItem(`${STORAGE_KEY}_last_sync`);
      if (savedSync) {
        cachedLastSync = Number(savedSync);
        setLastSyncTime(cachedLastSync);
      }

      const savedListings = localStorage.getItem(`${STORAGE_KEY}_listings`);
      if (savedListings) setListings(normalizeListings(JSON.parse(savedListings)));

      const savedStays = localStorage.getItem(`${STORAGE_KEY}_stays`);
      if (savedStays) setStays(normalizeStays(JSON.parse(savedStays)));

      const savedCabs = localStorage.getItem(`${STORAGE_KEY}_cabs`);
      if (savedCabs) setCabs(normalizeCabs(JSON.parse(savedCabs)));

      const savedEvents = localStorage.getItem(`${STORAGE_KEY}_events`);
      if (savedEvents) setEvents(JSON.parse(savedEvents));

      const savedLingams = localStorage.getItem(`${STORAGE_KEY}_lingams`);
      if (savedLingams) setLingams(JSON.parse(savedLingams));

      const savedLeads = localStorage.getItem(`${STORAGE_KEY}_leads`);
      if (savedLeads) setLeads(JSON.parse(savedLeads));

      const savedImages = localStorage.getItem(`${STORAGE_KEY}_images`);
      if (savedImages) setImages(JSON.parse(savedImages));

      const savedContent = localStorage.getItem(`${STORAGE_KEY}_siteContent`);
      if (savedContent) setSiteContent(JSON.parse(savedContent));

      const savedSettings = localStorage.getItem(`${STORAGE_KEY}_settings`);
      if (savedSettings) setSettings(JSON.parse(savedSettings));
    } catch (e) {
      console.warn('Error reading cached state from localStorage:', e);
    } finally {
      isMountedRef.current = true;
    }

    // 3. Hydrate from Firestore if cache is stale or missing
    const now = Date.now();
    if (!cachedLastSync || (now - cachedLastSync >= CACHE_TTL_MS)) {
      refreshData(false);
    }
  }, []);

  // Sync to localStorage whenever states change (only after initial mount)
  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_listings`, JSON.stringify(listings));
    } catch (e) {
      console.warn('Error saving listings to localStorage', e);
    }
  }, [listings]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_stays`, JSON.stringify(stays));
    } catch (e) {
      console.warn('Error saving stays to localStorage', e);
    }
  }, [stays]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_cabs`, JSON.stringify(cabs));
    } catch (e) {
      console.warn('Error saving cabs to localStorage', e);
    }
  }, [cabs]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_events`, JSON.stringify(events));
    } catch (e) {
      console.warn('Error saving events to localStorage', e);
    }
  }, [events]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_lingams`, JSON.stringify(lingams));
    } catch (e) {
      console.warn('Error saving lingams to localStorage', e);
    }
  }, [lingams]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_leads`, JSON.stringify(leads));
    } catch (e) {
      console.warn('Error saving leads to localStorage', e);
    }
  }, [leads]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_images`, JSON.stringify(images));
    } catch (e) {
      console.warn('Error saving images to localStorage', e);
    }
  }, [images]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_siteContent`, JSON.stringify(siteContent));
    } catch (e) {
      console.warn('Error saving siteContent to localStorage', e);
    }
  }, [siteContent]);

  useEffect(() => {
    if (!isMountedRef.current) return;
    try {
      localStorage.setItem(`${STORAGE_KEY}_settings`, JSON.stringify(settings));
    } catch (e) {
      console.warn('Error saving settings to localStorage', e);
    }
  }, [settings]);

  // Admin-only lead hydration: Private leads are never fetched by public anonymous visitors
  const fetchAdminLeads = async (): Promise<void> => {
    try {
      const fLeads = await getFirestoreLeads();
      if (fLeads && fLeads.length > 0) {
        setLeads(fLeads);
      }
    } catch (err) {
      console.warn('Admin leads fetch notice:', err);
    }
  };

  // Cached Data Refresh: Prevents redundant reads when cache is still fresh (<15 mins)
  const refreshData = async (force = false): Promise<void> => {
    const now = Date.now();
    // Cache Guard: If cache is fresh and not forced, return immediately with zero Firestore reads
    if (!force && lastSyncTime && (now - lastSyncTime < CACHE_TTL_MS)) {
      return;
    }

    setIsSyncing(true);
    try {
      // Strictly public published collections. Leads are completely excluded from public traffic.
      const [fListings, fStays, fCabs, fEvents, fLingams, fContent, fSettings] = await Promise.allSettled([
        getFirestoreListings(),
        getFirestoreStays(),
        getFirestoreCabs(),
        getFirestoreEvents(),
        getFirestoreLingams(),
        getFirestoreSiteContent(),
        getFirestoreSettings()
      ]);

      if (fListings.status === 'fulfilled' && fListings.value && fListings.value.length > 0) {
        setListings(normalizeListings(fListings.value));
      }
      if (fStays.status === 'fulfilled' && fStays.value && fStays.value.length > 0) {
        setStays(normalizeStays(fStays.value));
      }
      if (fCabs.status === 'fulfilled' && fCabs.value && fCabs.value.length > 0) {
        setCabs(normalizeCabs(fCabs.value));
      }
      if (fEvents.status === 'fulfilled' && fEvents.value && fEvents.value.length > 0) {
        setEvents(fEvents.value);
      }
      if (fLingams.status === 'fulfilled' && fLingams.value && fLingams.value.length > 0) {
        setLingams(fLingams.value);
      }
      if (fContent.status === 'fulfilled' && fContent.value) {
        setSiteContent(fContent.value);
      }
      if (fSettings.status === 'fulfilled' && fSettings.value) {
        setSettings(fSettings.value);
      }

      setLastSyncTime(now);
      try {
        localStorage.setItem(`${STORAGE_KEY}_last_sync`, now.toString());
      } catch (e) {
        console.warn('Error saving sync timestamp to localStorage', e);
      }
    } catch (err) {
      console.warn('Firestore hydration notice:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Listings CRUD
  const addListing = async (item: Omit<ListingItem, 'id'>): Promise<void> => {
    const newId = `LIST-${Math.floor(100 + Math.random() * 900)}`;
    const phoneVal = item.phone || (item.contactNumber ? validateAndFormatIndianPhone(item.contactNumber).formatted : '');
    const waVal = item.whatsappNumber ? validateAndFormatOptionalWhatsApp(item.whatsappNumber).formatted : '';
    const existingSlugs = listings.map(l => l.slug).filter(Boolean);
    const initialSlug = item.slug ? slugify(item.slug) : slugify(item.name);
    const finalSlug = generateUniqueSlug(initialSlug, existingSlugs);

    const newListing: ListingItem = {
      ...item,
      id: newId,
      slug: finalSlug,
      phone: phoneVal,
      whatsappNumber: waVal || undefined,
      contactNumber: phoneVal || item.contactNumber,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    // Save to Firestore first. Throws if rules reject or network fails
    await saveFirestoreListing(newListing);
    setListings(prev => [newListing, ...prev]);
    recordCacheUpdate();

    // Also sync to stays if it is an accommodation
    if (['Hotels', 'Lodges', 'Homestays'].includes(item.category)) {
      const newStay: StayItem = {
        id: newId.toLowerCase(),
        slug: finalSlug,
        name: item.name,
        category: item.category,
        categoryType: item.category === 'Homestays' ? 'ashram' : 'temple',
        locality: item.location,
        distance: item.address,
        price: item.price,
        image: item.image,
        verified: true,
        amenities: ['24h Hot Water', 'Arunachala View', 'Power Backup'],
        description: item.description,
        status: item.status,
        phone: phoneVal || item.contactNumber,
        whatsappNumber: waVal || undefined
      };
      try {
        await saveFirestoreStay(newStay);
      } catch (e) {
        console.warn('Sync stay to firestore notice:', e);
      }
      setStays(prev => [newStay, ...prev]);
    }
  };

  const updateListing = async (id: string, updates: Partial<ListingItem>): Promise<void> => {
    const existing = listings.find(l => l.id === id);
    const phoneVal = updates.phone !== undefined 
      ? (updates.phone ? validateAndFormatIndianPhone(updates.phone).formatted : '')
      : existing?.phone;
    const waVal = updates.whatsappNumber !== undefined
      ? (updates.whatsappNumber ? validateAndFormatOptionalWhatsApp(updates.whatsappNumber).formatted : '')
      : existing?.whatsappNumber;

    // Never regenerate slug when name changes; keep existing unless explicitly updated
    const finalSlug = updates.slug ? slugify(updates.slug) : (existing?.slug || slugify(existing?.name || id));

    const updated = { 
      ...(existing || {}), 
      ...updates, 
      slug: finalSlug,
      phone: phoneVal,
      whatsappNumber: waVal,
      contactNumber: phoneVal || updates.contactNumber || existing?.contactNumber,
      id 
    } as ListingItem;

    await saveFirestoreListing(updated);
    setListings(prev => prev.map(item => item.id === id ? updated : item));
    recordCacheUpdate();

    // Also sync update to stays if matching stay exists
    const matchingStay = stays.find(s => s.id.toLowerCase() === id.toLowerCase() || s.name === updates.name || s.name === existing?.name);
    if (matchingStay) {
      const updatedStay: StayItem = {
        ...matchingStay,
        slug: finalSlug || matchingStay.slug,
        name: updates.name ?? matchingStay.name,
        locality: updates.location ?? matchingStay.locality,
        price: updates.price ?? matchingStay.price,
        image: updates.image ?? matchingStay.image,
        description: updates.description ?? matchingStay.description,
        status: updates.status ?? matchingStay.status,
        phone: phoneVal || matchingStay.phone,
        whatsappNumber: waVal || matchingStay.whatsappNumber
      };
      try {
        await saveFirestoreStay(updatedStay);
      } catch (e) {
        console.warn('Sync stay update notice:', e);
      }
      setStays(prev => prev.map(s => s.id === matchingStay.id ? updatedStay : s));
    }
  };

  const deleteListing = async (id: string): Promise<void> => {
    await deleteFirestoreListing(id);
    setListings(prev => prev.filter(item => item.id !== id));
    setStays(prev => prev.filter(s => s.id.toLowerCase() !== id.toLowerCase()));
    recordCacheUpdate();
  };

  // Stays CRUD
  const addStay = async (item: Omit<StayItem, 'id'>): Promise<void> => {
    const newId = `stay-${Date.now()}`;
    const existingSlugs = stays.map(s => s.slug).filter(Boolean);
    const initialSlug = item.slug ? slugify(item.slug) : slugify(item.name);
    const finalSlug = generateUniqueSlug(initialSlug, existingSlugs);

    const newStay: StayItem = { ...item, id: newId, slug: finalSlug, status: item.status || 'Active' };
    await saveFirestoreStay(newStay);
    setStays(prev => [newStay, ...prev]);

    // Also add to listings
    const newListing: ListingItem = {
      id: `LIST-${Math.floor(100 + Math.random() * 900)}`,
      slug: finalSlug,
      name: item.name,
      category: item.categoryType === 'ashram' ? 'Homestays' : 'Hotels',
      description: item.description,
      address: item.distance,
      location: item.locality,
      contactNumber: item.phone || '+91 94433 00000',
      price: item.price,
      image: item.image,
      status: item.status || 'Active',
      createdAt: 'Just now'
    };
    try {
      await saveFirestoreListing(newListing);
      setListings(prev => [newListing, ...prev]);
    } catch (e) {
      console.warn('Failed to sync stay to listing:', e);
    }
  };

  const updateStay = async (id: string, updates: Partial<StayItem>): Promise<void> => {
    const existing = stays.find(s => s.id === id);
    const finalSlug = updates.slug ? slugify(updates.slug) : (existing?.slug || slugify(existing?.name || id));
    const updated = { ...(existing || {}), ...updates, slug: finalSlug, id } as StayItem;
    await saveFirestoreStay(updated);
    setStays(prev => prev.map(s => s.id === id ? { ...s, ...updates, slug: finalSlug } : s));
    recordCacheUpdate();
  };

  const deleteStay = async (id: string): Promise<void> => {
    await deleteFirestoreStay(id);
    setStays(prev => prev.filter(s => s.id !== id));
    recordCacheUpdate();
  };

  // Cabs CRUD
  const addCab = async (item: Omit<CabRoute, 'id'>): Promise<void> => {
    const newId = `cab-${Date.now()}`;
    const existingSlugs = cabs.map(c => c.slug).filter(Boolean);
    const initialSlug = item.slug ? slugify(item.slug) : slugify(item.title);
    const finalSlug = generateUniqueSlug(initialSlug, existingSlugs);

    const newCab: CabRoute = { ...item, id: newId, slug: finalSlug };
    await saveFirestoreCab(newCab);
    setCabs(prev => [newCab, ...prev]);
    recordCacheUpdate();
  };

  const updateCab = async (id: string, updates: Partial<CabRoute>): Promise<void> => {
    const existing = cabs.find(c => c.id === id);
    const finalSlug = updates.slug ? slugify(updates.slug) : (existing?.slug || slugify(existing?.title || id));
    const updated = { ...(existing || {}), ...updates, slug: finalSlug, id } as CabRoute;
    await saveFirestoreCab(updated);
    setCabs(prev => prev.map(c => c.id === id ? { ...c, ...updates, slug: finalSlug } : c));
    recordCacheUpdate();
  };

  const deleteCab = async (id: string): Promise<void> => {
    await deleteFirestoreCab(id);
    setCabs(prev => prev.filter(c => c.id !== id));
    recordCacheUpdate();
  };

  // Events CRUD
  const addEvent = async (item: Omit<PournamiDate, 'id'>): Promise<void> => {
    const newEvent: PournamiDate = { ...item, id: `event-${Date.now()}` };
    await saveFirestoreEvent(newEvent);
    setEvents(prev => [...prev, newEvent]);
    recordCacheUpdate();
  };

  const updateEvent = async (id: string, updates: Partial<PournamiDate>): Promise<void> => {
    const existing = events.find(e => e.id === id);
    const updated = { ...(existing || {}), ...updates, id } as PournamiDate;
    await saveFirestoreEvent(updated);
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    recordCacheUpdate();
  };

  const deleteEvent = async (id: string): Promise<void> => {
    await deleteFirestoreEvent(id);
    setEvents(prev => prev.filter(e => e.id !== id));
    recordCacheUpdate();
  };

  // Lingams CRUD
  const updateLingam = async (id: string, updates: Partial<AshtaLingamItem>): Promise<void> => {
    const existing = lingams.find(l => l.id === id);
    const updated = { ...(existing || {}), ...updates, id } as AshtaLingamItem;
    await saveFirestoreLingam(updated);
    setLingams(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    recordCacheUpdate();
  };

  // Leads CRUD
  const addLead = async (lead: Omit<AdminLead, 'id' | 'date'>): Promise<string> => {
    const newId = `LEAD-${Math.floor(100 + Math.random() * 900)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const newLead: AdminLead = {
      ...lead,
      id: newId,
      date: formattedDate,
      status: 'pending',
      createdAt: now.toISOString()
    };
    try {
      await submitLeadToFirestore(newLead);
    } catch (err) {
      console.warn('Failed to submit lead to firestore, saved locally:', err);
    }
    setLeads(prev => [newLead, ...prev]);
    return newId;
  };

  const updateLeadStatus = async (id: string, status: AdminLead['status']): Promise<void> => {
    await updateFirestoreLeadStatus(id, status);
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const deleteLead = async (id: string): Promise<void> => {
    await deleteFirestoreLead(id);
    setLeads(prev => prev.filter(l => l.id !== id));
  };

  // Images CRUD
  const addImage = (img: Omit<ImageItem, 'id' | 'uploadedAt'>) => {
    const newImg: ImageItem = {
      ...img,
      id: `IMG-${Date.now()}`,
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };
    setImages(prev => [newImg, ...prev]);
  };

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(i => i.id !== id));
  };

  // Site Content & Settings
  const updateSiteContent = async (updates: Partial<SiteContent>): Promise<void> => {
    await saveFirestoreSiteContent(updates);
    setSiteContent(prev => ({ ...prev, ...updates }));
    recordCacheUpdate();
  };

  const updateSettings = async (updates: Partial<SettingsData>): Promise<void> => {
    await saveFirestoreSettings(updates);
    setSettings(prev => ({ ...prev, ...updates }));
    recordCacheUpdate();
  };

  const resetToDefaults = () => {
    setListings(INITIAL_LISTINGS);
    setStays(STAYS_DATA);
    setCabs(CAB_ROUTES);
    setEvents(POURNAMI_DATES);
    setLingams(ASHTA_LINGAMS);
    setLeads(INITIAL_LEADS);
    setImages(INITIAL_IMAGES);
    setSiteContent(INITIAL_SITE_CONTENT);
    setSettings(INITIAL_SETTINGS);
    localStorage.removeItem(`${STORAGE_KEY}_listings`);
    localStorage.removeItem(`${STORAGE_KEY}_stays`);
    localStorage.removeItem(`${STORAGE_KEY}_cabs`);
    localStorage.removeItem(`${STORAGE_KEY}_events`);
    localStorage.removeItem(`${STORAGE_KEY}_lingams`);
    localStorage.removeItem(`${STORAGE_KEY}_leads`);
    localStorage.removeItem(`${STORAGE_KEY}_images`);
    localStorage.removeItem(`${STORAGE_KEY}_siteContent`);
    localStorage.removeItem(`${STORAGE_KEY}_settings`);
    localStorage.removeItem(`${STORAGE_KEY}_last_sync`);
    setLastSyncTime(null);
  };

  return (
    <PortalContext.Provider
      value={{
        listings,
        stays,
        cabs,
        events,
        lingams,
        leads,
        images,
        siteContent,
        settings,
        addListing,
        updateListing,
        deleteListing,
        addStay,
        updateStay,
        deleteStay,
        addCab,
        updateCab,
        deleteCab,
        addEvent,
        updateEvent,
        deleteEvent,
        updateLingam,
        addLead,
        updateLeadStatus,
        deleteLead,
        addImage,
        deleteImage,
        updateSiteContent,
        updateSettings,
        resetToDefaults,
        lastSyncTime,
        isSyncing,
        refreshData,
        fetchAdminLeads
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export const usePortalContext = () => {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error('usePortalContext must be used within a PortalProvider');
  }
  return context;
};
