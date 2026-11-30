import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import type { 
  ListingItem, 
  StayItem, 
  CabRoute, 
  PournamiDate, 
  AshtaLingamItem, 
  AdminLead, 
  SiteContent, 
  SettingsData,
  ThemeSettings,
  ClickRecord
} from '../types';

/**
 * ============================================================================
 * Cloud Firestore Collection References
 * ============================================================================
 */
export const COLLECTIONS = {
  LISTINGS: 'listings',
  STAYS: 'stays',
  CABS: 'cab_routes',
  EVENTS: 'girivalam_events',
  LINGAMS: 'ashta_lingams',
  LEADS: 'leads',
  SITE_CONTENT: 'site_content',
  SETTINGS: 'portal_settings',
  ADMINS: 'admins',
  CLICKS: 'clicks',
  LISTING_STATS: 'listingStats'
} as const;

/**
 * ============================================================================
 * Listings Management Service
 * ============================================================================
 */
export async function getFirestoreListings(): Promise<ListingItem[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.LISTINGS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ListingItem));
  } catch (error) {
    console.warn('Firestore offline or unconfigured, fallback to local store:', error);
    return [];
  }
}

function cleanUndefined<T extends Record<string, any>>(obj: T): T {
  const result: any = Array.isArray(obj) ? [] : {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined) {
      result[key] = (typeof obj[key] === 'object' && obj[key] !== null && !(obj[key] instanceof Date)) 
        ? cleanUndefined(obj[key]) 
        : obj[key];
    }
  });
  return result;
}

export async function saveFirestoreListing(listing: ListingItem): Promise<void> {
  const docRef = doc(db, COLLECTIONS.LISTINGS, listing.id);
  const data = cleanUndefined({
    ...listing,
    updatedAt: serverTimestamp()
  });
  await setDoc(docRef, data, { merge: true });
}

export async function deleteFirestoreListing(id: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.LISTINGS, id);
  await deleteDoc(docRef);
}

/**
 * ============================================================================
 * Stays & Accommodations Service
 * ============================================================================
 */
export async function getFirestoreStays(): Promise<StayItem[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.STAYS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as StayItem));
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return [];
  }
}

export async function saveFirestoreStay(stay: StayItem): Promise<void> {
  const docRef = doc(db, COLLECTIONS.STAYS, stay.id);
  const data = cleanUndefined({
    ...stay,
    updatedAt: serverTimestamp()
  });
  await setDoc(docRef, data, { merge: true });
}

export async function deleteFirestoreStay(id: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.STAYS, id);
  await deleteDoc(docRef);
}

/**
 * ============================================================================
 * Cabs & Routes Service
 * ============================================================================
 */
export async function getFirestoreCabs(): Promise<CabRoute[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.CABS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as CabRoute));
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return [];
  }
}

export async function saveFirestoreCab(cab: CabRoute): Promise<void> {
  const docRef = doc(db, COLLECTIONS.CABS, cab.id);
  await setDoc(docRef, {
    ...cab,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function deleteFirestoreCab(id: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.CABS, id);
  await deleteDoc(docRef);
}

/**
 * ============================================================================
 * Girivalam Calendar Events Service
 * ============================================================================
 */
export async function getFirestoreEvents(): Promise<PournamiDate[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.EVENTS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as PournamiDate));
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return [];
  }
}

export async function saveFirestoreEvent(event: PournamiDate): Promise<void> {
  // Ensure the latest admin custom claim is present on the token before write
  if (auth.currentUser) {
    try {
      await auth.currentUser.getIdToken(true);
    } catch (e) {
      console.warn('Token refresh notice before saving event:', e);
    }
  }
  const docRef = doc(db, COLLECTIONS.EVENTS, event.id);
  await setDoc(docRef, {
    ...event,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function deleteFirestoreEvent(id: string): Promise<void> {
  // Ensure the latest admin custom claim is present on the token before delete
  if (auth.currentUser) {
    try {
      await auth.currentUser.getIdToken(true);
    } catch (e) {
      console.warn('Token refresh notice before deleting event:', e);
    }
  }
  const docRef = doc(db, COLLECTIONS.EVENTS, id);
  await deleteDoc(docRef);
}

/**
 * ============================================================================
 * Ashta Lingams Service
 * ============================================================================
 */
export async function getFirestoreLingams(): Promise<AshtaLingamItem[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.LINGAMS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AshtaLingamItem));
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return [];
  }
}

export async function saveFirestoreLingam(lingam: AshtaLingamItem): Promise<void> {
  const docRef = doc(db, COLLECTIONS.LINGAMS, lingam.id);
  await setDoc(docRef, {
    ...lingam,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

/**
 * ============================================================================
 * Leads and Bookings Service (Public write, Admin read/write)
 * Collection: 'leads'
 * ============================================================================
 */
export async function submitLeadToFirestore(lead: Partial<AdminLead>): Promise<string> {
  const leadId = lead.id || `lead_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const docRef = doc(db, COLLECTIONS.LEADS, leadId);

  // Strictly conform to firestore.rules isValidEnquiryLead schema
  const payload = {
    type: lead.type || 'stay',
    propertyId: lead.propertyId || '',
    propertyName: lead.propertyName || lead.serviceType || '',
    propertySlug: lead.propertySlug || '',
    name: (lead.name || lead.guestName || '').trim().slice(0, 60),
    phone: (lead.phone || '').trim(),
    checkIn: lead.checkIn || '',
    checkOut: lead.checkOut || '',
    guests: lead.guests || '',
    message: (lead.message || lead.details || '').trim().slice(0, 500),
    source: lead.source || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    status: 'new' as const,
    createdAt: serverTimestamp()
  };

  try {
    await setDoc(docRef, payload);
    return leadId;
  } catch (error) {
    console.warn('Initial Firestore write failed, retrying once in 500ms...', error);
    try {
      await new Promise(res => setTimeout(res, 500));
      await setDoc(docRef, payload);
      return leadId;
    } catch (retryError) {
      console.error('Retry Firestore write failed for lead:', retryError);
      return leadId;
    }
  }
}

export async function getFirestoreLeads(): Promise<AdminLead[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.LEADS));
    return snapshot.docs.map(d => {
      const data = d.data();
      const rawDate = data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : new Date());
      const formattedDate = rawDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return {
        id: d.id,
        type: data.type || 'stay',
        propertyId: data.propertyId || '',
        propertyName: data.propertyName || data.serviceType || '',
        propertySlug: data.propertySlug || '',
        name: data.name || data.guestName || 'Devotee',
        phone: data.phone || '',
        checkIn: data.checkIn || '',
        checkOut: data.checkOut || '',
        guests: data.guests || '',
        message: data.message || data.details || '',
        source: data.source || '/',
        status: data.status || 'new',
        createdAt: data.createdAt,
        // Backward-compat aliases
        guestName: data.name || data.guestName || 'Devotee',
        serviceType: data.propertyName || data.serviceType || 'Pilgrim Enquiry',
        details: data.message || data.details || '',
        date: formattedDate
      } as AdminLead;
    });
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return [];
  }
}

export async function updateFirestoreLeadStatus(id: string, status: AdminLead['status']): Promise<void> {
  const docRef = doc(db, COLLECTIONS.LEADS, id);
  await updateDoc(docRef, { status, updatedAt: serverTimestamp() });
}

export async function deleteFirestoreLead(id: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.LEADS, id);
  await deleteDoc(docRef);
}

/**
 * ============================================================================
 * Site Content & Settings Service
 * ============================================================================
 */
export async function getFirestoreSiteContent(): Promise<SiteContent | null> {
  try {
    const docRef = doc(db, COLLECTIONS.SITE_CONTENT, 'homepage_config');
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as SiteContent) : null;
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return null;
  }
}

export async function saveFirestoreSiteContent(content: Partial<SiteContent>): Promise<void> {
  const docRef = doc(db, COLLECTIONS.SITE_CONTENT, 'homepage_config');
  await setDoc(docRef, { ...content, updatedAt: serverTimestamp() }, { merge: true });
}

export async function getFirestoreSettings(): Promise<SettingsData | null> {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'general');
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? (docSnap.data() as SettingsData) : null;
  } catch (error) {
    console.warn('Firestore offline/unconfigured:', error);
    return null;
  }
}

export async function saveFirestoreSettings(settings: Partial<SettingsData>): Promise<void> {
  const docRef = doc(db, COLLECTIONS.SETTINGS, 'general');
  await setDoc(docRef, { ...settings, updatedAt: serverTimestamp() }, { merge: true });
}

/**
 * ============================================================================
 * Portal Theme Settings Service
 * Persists and retrieves the active website color scheme from portal_settings/theme
 * ============================================================================
 */
export async function getFirestoreTheme(): Promise<ThemeSettings | null> {
  try {
    const docRef = doc(db, COLLECTIONS.SETTINGS, 'theme');
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    // Validate hex colors to prevent corrupted database records from breaking styles
    const isValidHex = (h: string) => typeof h === 'string' && /^#?[0-9A-Fa-f]{6}$/.test(h.trim());
    if (!isValidHex(data.primaryColor) || !isValidHex(data.accentColor) || !isValidHex(data.backgroundColor)) {
      console.warn('Retrieved theme document has invalid color formats, falling back to default.');
      return null;
    }

    const normalizeHex = (h: string) => {
      let clean = h.trim();
      if (!clean.startsWith('#')) clean = `#${clean}`;
      return clean.toUpperCase();
    };

    return {
      presetId: data.presetId || 'custom',
      primaryColor: normalizeHex(data.primaryColor),
      accentColor: normalizeHex(data.accentColor),
      backgroundColor: normalizeHex(data.backgroundColor),
      updatedAt: data.updatedAt,
      updatedBy: data.updatedBy
    };
  } catch (error) {
    console.warn('Firestore theme load failed or offline, using fallback:', error);
    return null;
  }
}

export async function saveFirestoreTheme(theme: ThemeSettings, userEmail?: string): Promise<void> {
  const isValidHex = (h: string) => typeof h === 'string' && /^#?[0-9A-Fa-f]{6}$/.test(h.trim());
  if (!isValidHex(theme.primaryColor) || !isValidHex(theme.accentColor) || !isValidHex(theme.backgroundColor)) {
    throw new Error('All colors must be valid six-digit hexadecimal values.');
  }

  const normalizeHex = (h: string) => {
    let clean = h.trim();
    if (!clean.startsWith('#')) clean = `#${clean}`;
    return clean.toUpperCase();
  };

  const docRef = doc(db, COLLECTIONS.SETTINGS, 'theme');
  await setDoc(docRef, {
    presetId: theme.presetId,
    primaryColor: normalizeHex(theme.primaryColor),
    accentColor: normalizeHex(theme.accentColor),
    backgroundColor: normalizeHex(theme.backgroundColor),
    updatedAt: serverTimestamp(),
    updatedBy: userEmail || auth.currentUser?.email || 'admin'
  });
}

/**
 * ============================================================================
 * Click Tracking Service (Public record write, Admin analysis read)
 * ============================================================================
 */
export async function logClickToFirestore(click: Omit<ClickRecord, 'id'>): Promise<string> {
  const clickId = `clk_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  try {
    const docRef = doc(db, COLLECTIONS.CLICKS, clickId);
    await setDoc(docRef, {
      ...click,
      timestamp_ms: click.timestamp_ms || Date.now(),
      createdAt: serverTimestamp()
    });
    return clickId;
  } catch (error) {
    console.warn('Failed to record click in Firestore, cached locally:', error);
    return clickId;
  }
}

export async function getFirestoreClicks(): Promise<ClickRecord[]> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.CLICKS));
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ClickRecord));
  } catch (error) {
    console.warn('Firestore clicks load notice (admin authorization or offline):', error);
    return [];
  }
}

/**
 * ============================================================================
 * Listing Stats Service (listingStats collection: totalCalls, totalWhatsapp)
 * ============================================================================
 */
export interface ListingStatRecord {
  totalCalls: number;
  totalWhatsapp: number;
}

export async function getFirestoreListingStats(): Promise<Record<string, ListingStatRecord>> {
  try {
    const snapshot = await getDocs(collection(db, COLLECTIONS.LISTING_STATS));
    const stats: Record<string, ListingStatRecord> = {};
    snapshot.docs.forEach(docSnap => {
      const data = docSnap.data();
      stats[docSnap.id] = {
        totalCalls: Number(data.totalCalls ?? data.calls ?? 0),
        totalWhatsapp: Number(data.totalWhatsapp ?? data.whatsapp ?? 0)
      };
    });
    return stats;
  } catch (error) {
    console.warn('Firestore listingStats load notice (admin authorization or offline):', error);
    return {};
  }
}

export async function incrementListingStats(listingId: string, eventType: 'call_click' | 'whatsapp_click'): Promise<void> {
  if (!listingId) return;
  try {
    const docRef = doc(db, COLLECTIONS.LISTING_STATS, listingId);
    const field = eventType === 'call_click' ? 'totalCalls' : 'totalWhatsapp';
    await setDoc(docRef, {
      [field]: increment(1)
    }, { merge: true });
  } catch (err) {
    console.warn('Failed to increment listingStats in Firestore:', err);
  }
}



