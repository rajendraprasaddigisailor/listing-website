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
import { DIRECTORY_STAYS } from '../data/directoryStays';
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
import { normalizeToPublicCategory } from '../utils/categoryUtils';

const STORAGE_KEY = 'tiruvannamalai_portal_state_v7';

const INITIAL_LEADS: AdminLead[] = [];

const INITIAL_IMAGES: ImageItem[] = [];

const INITIAL_SITE_CONTENT: SiteContent = {
  heroTitle: 'Spiritual Stays, Cabs & Girivalam Directory',
  heroSubtitle: 'Complete pilgrim companion for Arunachala devotees. Verified hotels, airport taxis, authentic Pournami panchangam timings, and sacred Ashta Lingam guidance.',
  emergencyNotice: 'Karthigai Maha Deepam 2026: Official darshan passes, special bus parking & round-the-clock pilgrim help desk active.',
  festivalBannerActive: true,
  festivalBannerText: 'Karthigai Deepam 2026: Book stays 3-4 weeks in advance. Direct verification and guaranteed booking assistance.',
  helplinePhone: '',
  portalEmail: siteConfig.email,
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

const getDeletedIds = (): Set<string> => {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(`${STORAGE_KEY}_deleted_ids`) : null;
    if (raw) return new Set(JSON.parse(raw));
  } catch {}
  return new Set();
};

const INITIAL_LISTINGS: ListingItem[] = DIRECTORY_STAYS.filter(item => {
  const deleted = getDeletedIds();
  return !deleted.has(item.id) && !deleted.has(item.slug);
});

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
  addLead: (lead: Partial<AdminLead>) => Promise<string>;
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
    // 1. Clean up legacy v1, v2, v3, v4 and v5 localStorage keys from earlier versions
    try {
      ['tiruvannamalai_portal_state_v1', 'tiruvannamalai_portal_state_v2', 'tiruvannamalai_portal_state_v3', 'tiruvannamalai_portal_state_v4', 'tiruvannamalai_portal_state_v5'].forEach(prefix => {
        ['listings', 'stays', 'cabs', 'events', 'lingams', 'leads', 'images', 'siteContent', 'settings', 'last_sync'].forEach(subKey => {
          localStorage.removeItem(`${prefix}_${subKey}`);
        });
      });
    } catch {
      // Ignore cleanup error
    }

    // 2. Read v6 cached data from localStorage if present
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

    // 3. Hydrate from Firestore on mount so fresh active listings appear immediately
    refreshData(true);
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
      if (Array.isArray(fLeads)) {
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

      if (fListings.status === 'fulfilled' && fListings.value) {
        const firestoreItems = fListings.value;
        const mergedMap = new Map<string, ListingItem>();
        const deleted = getDeletedIds();
        // 1. Seed with static directory stays
        DIRECTORY_STAYS.forEach(item => {
          if (!deleted.has(item.id) && !deleted.has(item.slug)) {
            mergedMap.set(item.id, item);
          }
        });
        // 2. Overlay Firestore items (Firestore takes precedence)
        firestoreItems.forEach(item => {
          if (!deleted.has(item.id) && !deleted.has(item.slug)) {
            mergedMap.set(item.id, item);
          }
        });
        setListings(normalizeListings(Array.from(mergedMap.values())));
      }
      if (fStays.status === 'fulfilled' && fStays.value) {
        setStays(normalizeStays(fStays.value));
      }
      if (fCabs.status === 'fulfilled' && fCabs.value) {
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
      category: normalizeToPublicCategory(item.category),
      phone: phoneVal,
      whatsappNumber: waVal || undefined,
      contactNumber: phoneVal || item.contactNumber,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    };

    // Save to Firestore first. Throws if rules reject or network fails
    await saveFirestoreListing(newListing);
    setListings(prev => [newListing, ...prev]);
    recordCacheUpdate();
    // Requirement 5: "Home: ON" (featured) defaults to OFF for new properties.
    // Properties are only added to stays when admin explicitly toggles them ON.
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
      category: updates.category ? normalizeToPublicCategory(updates.category) : existing?.category,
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
    try {
      await deleteFirestoreListing(id);
    } catch (err) {
      console.warn('Firestore delete notice:', err);
    }
    try {
      const deleted = getDeletedIds();
      deleted.add(id);
      const targetItem = listings.find(l => l.id === id);
      if (targetItem?.slug) deleted.add(targetItem.slug);
      localStorage.setItem(`${STORAGE_KEY}_deleted_ids`, JSON.stringify(Array.from(deleted)));
    } catch (err) {
      console.warn('Failed to record deleted listing id:', err);
    }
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
      contactNumber: item.phone || '',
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
  const addLead = async (leadData: Partial<AdminLead>): Promise<string> => {
    const phone = (leadData.phone || '').trim();
    const propertyId = leadData.propertyId || '';

    // Spam protection: check duplicate phone + property within 60 seconds
    const cacheKey = `tvm_lead_submit_${phone}_${propertyId}`;
    try {
      const lastSubmit = typeof window !== 'undefined' ? localStorage.getItem(cacheKey) : null;
      if (lastSubmit && (Date.now() - Number(lastSubmit) < 60000)) {
        console.warn('Duplicate lead submission ignored within 60 seconds:', phone, propertyId);
        return 'duplicate_ignored';
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem(cacheKey, Date.now().toString());
      }
    } catch {
      // Ignore localStorage errors
    }

    const newId = `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const newLead: AdminLead = {
      id: newId,
      type: leadData.type || 'stay',
      propertyId: propertyId,
      propertyName: leadData.propertyName || leadData.serviceType || '',
      propertySlug: leadData.propertySlug || '',
      name: (leadData.name || leadData.guestName || '').trim(),
      phone: phone,
      checkIn: leadData.checkIn || '',
      checkOut: leadData.checkOut || '',
      guests: leadData.guests || '',
      message: (leadData.message || leadData.details || '').trim(),
      source: leadData.source || (typeof window !== 'undefined' ? window.location.pathname : '/'),
      status: 'new',
      createdAt: now.toISOString(),
      date: formattedDate,
      guestName: (leadData.name || leadData.guestName || '').trim(),
      serviceType: leadData.propertyName || leadData.serviceType || 'Pilgrim Enquiry',
      details: (leadData.message || leadData.details || '').trim()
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
