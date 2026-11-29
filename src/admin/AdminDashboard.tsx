import React, { useState, useEffect } from 'react';
import './admin.css';
import { verifyAdminAuthorization } from '../firebase';
import { ThemeSettingsView } from './ThemeSettingsView';
import { 
  validateAndFormatIndianPhone, 
  validateAndFormatOptionalPhone,
  validateAndFormatOptionalWhatsApp, 
  buildTelLink, 
  buildWhatsAppLink, 
  formatPhoneDisplay 
} from '../utils/phoneUtils';
import { slugify, isValidSlug, generateUniqueSlug } from '../utils/slugUtils';
import { ALL_HUB_SLUGS } from '../data/hubConfig';
import { app } from '../firebase/config';
import { getAggregatedClickStats } from '../services/analyticsService';
import type { 
  StayItem, 
  CabRoute, 
  PournamiDate, 
  AshtaLingamItem, 
  ListingItem, 
  ListingCategory, 
  ListingStatus, 
  AdminLead, 
  ImageItem, 
  FaqItem,
  ListingClickStats
} from '../types';
import { usePortalContext } from '../context/PortalContext';

interface AdminDashboardProps {
  onExit: () => void;
  user?: any;
  onSignOut?: () => void;
}

export type AdminView = 
  | 'dashboard' 
  | 'listings' 
  | 'stays' 
  | 'cabs' 
  | 'girivalam' 
  | 'ashta-lingam' 
  | 'leads' 
  | 'analytics'
  | 'images' 
  | 'content' 
  | 'settings'
  | 'theme';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExit, user, onSignOut }) => {
  const {
    listings,
    addListing,
    updateListing,
    deleteListing,
    stays,
    addStay,
    updateStay,
    deleteStay,
    cabs,
    addCab,
    updateCab,
    deleteCab,
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    lingams,
    updateLingam,
    leads,
    updateLeadStatus,
    deleteLead,
    images,
    addImage,
    deleteImage,
    siteContent,
    updateSiteContent,
    settings,
    updateSettings,
    resetToDefaults,
    fetchAdminLeads
  } = usePortalContext();

  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch real-time private leads when authorized admin opens leads view or dashboard
  useEffect(() => {
    if (activeView === 'leads' || activeView === 'dashboard') {
      fetchAdminLeads?.();
    }
  }, [activeView]);

  // Click Tracking Analytics State
  const [clickStats, setClickStats] = useState<ListingClickStats[]>([]);
  const [isLoadingClicks, setIsLoadingClicks] = useState<boolean>(false);
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'today' | '7days' | '30days' | 'all'>('7days');
  const [analyticsSearch, setAnalyticsSearch] = useState<string>('');
  const [analyticsTypeFilter, setAnalyticsTypeFilter] = useState<'all' | 'stay' | 'cab'>('all');

  const refreshClickStats = async () => {
    setIsLoadingClicks(true);
    try {
      const stats = await getAggregatedClickStats();
      setClickStats(stats);
    } catch (err) {
      console.warn('Error loading click stats:', err);
    } finally {
      setIsLoadingClicks(false);
    }
  };

  useEffect(() => {
    if (activeView === 'analytics' || activeView === 'dashboard') {
      refreshClickStats();
    }
  }, [activeView]);

  // Search & Filter States
  const [listingSearch, setListingSearch] = useState('');
  const [listingCategoryFilter, setListingCategoryFilter] = useState('all');
  const [listingStatusFilter, setListingStatusFilter] = useState('all');

  const [staySearch, setStaySearch] = useState('');
  const [stayFilter, setStayFilter] = useState('all');

  const [cabSearch, setCabSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('all');

  const [imageCategoryFilter, setImageCategoryFilter] = useState('all');
  const [imageSearch, setImageSearch] = useState('');

  // Modals
  const [listingModal, setListingModal] = useState<{ open: boolean; item: ListingItem | null }>({ open: false, item: null });
  const [viewListingModal, setViewListingModal] = useState<ListingItem | null>(null);
  const [stayModal, setStayModal] = useState<{ open: boolean; item: StayItem | null }>({ open: false, item: null });
  const [cabModal, setCabModal] = useState<{ open: boolean; item: CabRoute | null }>({ open: false, item: null });
  const [eventModal, setEventModal] = useState<{ open: boolean; item: PournamiDate | null }>({ open: false, item: null });
  const [lingamModal, setLingamModal] = useState<{ open: boolean; item: AshtaLingamItem | null }>({ open: false, item: null });
  const [imageModal, setImageModal] = useState(false);
  const [faqModal, setFaqModal] = useState<{ open: boolean; item: FaqItem | null; index?: number }>({ open: false, item: null });

  // Notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Administrator user session state
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(true);
  const [unauthorizedError, setUnauthorizedError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      if (!user) {
        if (isMounted) {
          setIsAdminAuthorized(false);
          setIsVerifyingAuth(false);
          setUnauthorizedError('No active administrator session found. Please log in.');
        }
        return;
      }
      try {
        const result = await verifyAdminAuthorization(user, true);
        if (isMounted) {
          setIsAdminAuthorized(result.isAuthorized);
          setIsVerifyingAuth(false);
          if (!result.isAuthorized) {
            setUnauthorizedError(result.errorMessage || 'Access Denied: Account is not an authorized administrator.');
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setIsAdminAuthorized(false);
          setIsVerifyingAuth(false);
          setUnauthorizedError('Unable to verify administrator permissions with Firebase.');
        }
      }
    }
    checkAuth();
    return () => { isMounted = false; };
  }, [user]);

  // Delete Confirmation State
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    title: string;
    itemType: string;
    onConfirm: () => void | Promise<void>;
  }>({
    open: false,
    title: '',
    itemType: '',
    onConfirm: () => {}
  });

  const confirmDelete = (title: string, itemType: string, onConfirm: () => void | Promise<void>) => {
    setDeleteDialog({
      open: true,
      title,
      itemType,
      onConfirm: async () => {
        try {
          await onConfirm();
          setDeleteDialog({ open: false, title: '', itemType: '', onConfirm: () => {} });
          showNotification(`${itemType} deleted successfully.`);
        } catch (err: any) {
          console.error(`Error deleting ${itemType}:`, err);
          showNotification(`Database Error: Could not delete ${itemType}. ${err?.message || 'Permission denied or network failure.'}`);
        }
      }
    });
  };

  // Filtered Listings
  const filteredListings = listings.filter((item) => {
    const term = listingSearch.toLowerCase();
    const matchesSearch = 
      item.name.toLowerCase().includes(term) ||
      item.location.toLowerCase().includes(term) ||
      item.address.toLowerCase().includes(term);
    const matchesCategory = listingCategoryFilter === 'all' || item.category === listingCategoryFilter;
    const matchesStatus = listingStatusFilter === 'all' || item.status === listingStatusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Filtered Stays
  const filteredStays = stays.filter((stay) => {
    const matchesSearch = stay.name.toLowerCase().includes(staySearch.toLowerCase()) || stay.locality.toLowerCase().includes(staySearch.toLowerCase());
    const matchesFilter = stayFilter === 'all' || stay.categoryType === stayFilter;
    return matchesSearch && matchesFilter;
  });

  // Filtered Cabs
  const filteredCabs = cabs.filter((cab) => {
    return cab.title.toLowerCase().includes(cabSearch.toLowerCase()) || cab.pickup.toLowerCase().includes(cabSearch.toLowerCase());
  });

  // Filtered Leads
  const filteredLeads = leads.filter((lead) => {
    if (leadStatusFilter === 'all') return true;
    return lead.status === leadStatusFilter;
  });

  // Filtered Images
  const filteredImages = images.filter((img) => {
    const matchesCategory = imageCategoryFilter === 'all' || img.category === imageCategoryFilter;
    const matchesSearch = img.title.toLowerCase().includes(imageSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Form states for Content & Settings inline
  const [editableContent, setEditableContent] = useState(siteContent);
  const [editableSettings, setEditableSettings] = useState(settings);

  // Sync inline form states when context updates
  React.useEffect(() => {
    setEditableContent(siteContent);
  }, [siteContent]);

  // Loading state while verifying administrator custom claim
  if (isVerifyingAuth) {
    return (
      <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: '#fff' }}>
          <div className="login-spinner" style={{ width: '42px', height: '42px', margin: '0 auto 1.5rem', borderWidth: '3px' }}></div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Verifying Administrator Credentials...</h2>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Checking custom claim permissions for tvmyatri@gmail.com</p>
        </div>
      </div>
    );
  }

  // Access Denied screen if logged-in user is not authorized administrator
  if (!isAdminAuthorized) {
    return (
      <div className="admin-login-wrapper" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="admin-login-card" style={{ maxWidth: '480px', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#FEE2E2', color: '#DC2626', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.5rem' }}>Access Denied</h2>
          <p style={{ color: '#FCA5A5', fontSize: '0.92rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
            {unauthorizedError || 'Access to the Administrator Dashboard is restricted to tvmyatri@gmail.com with verified admin custom claims.'}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {onSignOut && (
              <button 
                onClick={onSignOut} 
                className="btn-admin-action"
                style={{ backgroundColor: '#EF4444', color: '#FFFFFF', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
              >
                Sign Out & Switch Account
              </button>
            )}
            <button 
              onClick={onExit} 
              className="btn-admin-action btn-admin-secondary"
              style={{ padding: '0.65rem 1.25rem', borderRadius: '8px', cursor: 'pointer' }}
            >
              Back to Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div 
          className="admin-sidebar-backdrop" 
          onClick={() => setMobileMenuOpen(false)} 
          aria-hidden="true" 
        />
      )}

      {/* ========================================================================
          SIDEBAR
          ======================================================================== */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <a href="/" className="admin-brand-link" aria-label="TVM Yatri home" style={{ display: 'flex', alignItems: 'center', background: '#ffffff', padding: '4px 8px', borderRadius: '6px', textDecoration: 'none' }}>
            <img 
              src="/tvm-yatri-logo.png" 
              alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk" 
              style={{ height: '40px', width: 'auto', objectFit: 'contain' }}
            />
          </a>
          <button 
            className="admin-sidebar-close" 
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close sidebar menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          <div className="nav-group-label">Core Directory</div>
          
          <button 
            className={`admin-nav-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveView('dashboard'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            <span>Dashboard</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'listings' ? 'active' : ''}`}
            onClick={() => { setActiveView('listings'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h11"></path><circle cx="19" cy="18" r="2"></circle></svg>
            <span>Listings</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'stays' ? 'active' : ''}`}
            onClick={() => { setActiveView('stays'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
            <span>Manage Stays</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'cabs' ? 'active' : ''}`}
            onClick={() => { setActiveView('cabs'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
            <span>Manage Cabs</span>
          </button>

          <div className="nav-group-label" style={{ marginTop: '0.75rem' }}>Pilgrimage Guides</div>

          <button 
            className={`admin-nav-item ${activeView === 'girivalam' ? 'active' : ''}`}
            onClick={() => { setActiveView('girivalam'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>Girivalam Calendar</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'ashta-lingam' ? 'active' : ''}`}
            onClick={() => { setActiveView('ashta-lingam'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <span>Ashta Lingam</span>
          </button>

          <div className="nav-group-label" style={{ marginTop: '0.75rem' }}>Operations & Media</div>

          <button 
            className={`admin-nav-item ${activeView === 'leads' ? 'active' : ''}`}
            onClick={() => { setActiveView('leads'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
            <span>Leads & Bookings</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'analytics' ? 'active' : ''}`}
            onClick={() => { setActiveView('analytics'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 20V10"></path>
              <path d="M12 20V4"></path>
              <path d="M6 20v-6"></path>
            </svg>
            <span>Click Analytics</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'images' ? 'active' : ''}`}
            onClick={() => { setActiveView('images'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
            <span>Image Management</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'content' ? 'active' : ''}`}
            onClick={() => { setActiveView('content'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            <span>Website Content</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveView('settings'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            <span>Settings</span>
          </button>

          <button 
            className={`admin-nav-item ${activeView === 'theme' ? 'active' : ''}`}
            onClick={() => { setActiveView('theme'); setMobileMenuOpen(false); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"></path></svg>
            <span>Theme Settings</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button className="btn-view-portal" onClick={onExit}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            <span>View Public Website</span>
          </button>

          <div className="admin-user-pill">
            <div className="admin-avatar">{user?.email ? user.email.charAt(0).toUpperCase() : 'A'}</div>
            <div className="admin-user-meta" style={{ flexGrow: 1, overflow: 'hidden' }}>
              <span className="admin-user-name" title={user?.email || 'Portal Admin'}>
                {user?.email || 'Portal Admin'}
              </span>
            </div>
            {onSignOut && (
              <button 
                onClick={onSignOut} 
                title="Sign Out of Firebase" 
                className="btn-sidebar-signout"
                aria-label="Sign out"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ========================================================================
          MAIN CONTENT
          ======================================================================== */}
      <main className="admin-main">
        {/* Top Navigation Bar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button 
              className="mobile-menu-btn" 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open sidebar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div className="topbar-breadcrumb">
              <span className="breadcrumb-brand">Portal Admin</span>
              <span className="breadcrumb-divider">/</span>
              <span className="breadcrumb-active">
                {activeView === 'dashboard' && 'Dashboard Overview'}
                {activeView === 'listings' && 'Listings Management'}
                {activeView === 'stays' && 'Manage Stays & Hotels'}
                {activeView === 'cabs' && 'Manage Cabs & Routes'}
                {activeView === 'girivalam' && 'Girivalam Calendar'}
                {activeView === 'ashta-lingam' && 'Ashta Lingam'}
                {activeView === 'leads' && 'Leads & Bookings'}
                {activeView === 'analytics' && 'Click Analytics & Conversion Tracking'}
                {activeView === 'images' && 'Image Management'}
                {activeView === 'content' && 'Website Content'}
                {activeView === 'settings' && 'Settings'}
                {activeView === 'theme' && 'Theme Settings & Appearance'}
              </span>
            </div>
          </div>

          <div className="topbar-right">
            <span className="live-status-pill">
              <span className="live-dot-pulse"></span>
              Live Sync Active
            </span>
            <button 
              className="btn-admin-action btn-admin-secondary"
              onClick={onExit}
            >
              Back to Site
            </button>
            {onSignOut && (
              <button 
                className="btn-admin-action btn-admin-danger-outline" 
                onClick={onSignOut}
              >
                Sign Out
              </button>
            )}
          </div>
        </header>

        {/* Content Body Container */}
        <div className="admin-content-area">
          
          {/* ====================================================================
              1. VIEW: DASHBOARD OVERVIEW
              ==================================================================== */}
          {activeView === 'dashboard' && (
            <div className="view-content-wrapper dashboard-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Dashboard Overview</h1>
                  <p className="page-header-subtitle">Real-time portal metrics, quick operations, and live devotee inquiries.</p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setListingModal({ open: true, item: null })}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    + Add New Listing
                  </button>
                </div>
              </div>

              {/* Welcome Banner */}
              <div className="welcome-banner">
                <div className="welcome-content">
                  <div className="sample-data-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
                    Live Shared Data Layer
                  </div>
                  <h2>Tiruvannamalai Directory Management</h2>
                  <p>
                    Manage directory listings, accommodations, airport taxi routes, auspicious Girivalam Pournami schedules, and pilgrim leads with instant live synchronization to the public website.
                  </p>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="metrics-grid">
                <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('listings')}>
                  <div className="metric-info">
                    <h4>Total Listings</h4>
                    <div className="metric-value">{listings.length}</div>
                    <div className="metric-subtext">{listings.filter(l => l.status === 'Active').length} active on site</div>
                  </div>
                  <div className="metric-icon-box saffron">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h11"></path><circle cx="19" cy="18" r="2"></circle></svg>
                  </div>
                </div>

                <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('stays')}>
                  <div className="metric-info">
                    <h4>Stays & Ashrams</h4>
                    <div className="metric-value">{stays.length}</div>
                    <div className="metric-subtext">Verified accommodations</div>
                  </div>
                  <div className="metric-icon-box blue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
                  </div>
                </div>

                <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('cabs')}>
                  <div className="metric-info">
                    <h4>Cab Routes</h4>
                    <div className="metric-value">{cabs.length}</div>
                    <div className="metric-subtext">Airport & outstation fares</div>
                  </div>
                  <div className="metric-icon-box purple">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 8"></polygon></svg>
                  </div>
                </div>

                <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('leads')}>
                  <div className="metric-info">
                    <h4>Active Leads</h4>
                    <div className="metric-value">{leads.length}</div>
                    <div className="metric-subtext">{leads.filter(l => l.status === 'pending').length} pending enquiries</div>
                  </div>
                  <div className="metric-icon-box emerald">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle></svg>
                  </div>
                </div>

                <div className="metric-card" style={{ cursor: 'pointer' }} onClick={() => setActiveView('analytics')}>
                  <div className="metric-info">
                    <h4>Devotee Clicks</h4>
                    <div className="metric-value">
                      {clickStats.reduce((sum, s) => sum + s.allTime.total, 0)}
                    </div>
                    <div className="metric-subtext">Calls, WhatsApp & bookings</div>
                  </div>
                  <div className="metric-icon-box" style={{ backgroundColor: '#FEF3C7', color: '#D97706' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10"></path><path d="M12 20V4"></path><path d="M6 20v-6"></path></svg>
                  </div>
                </div>
              </div>

              {/* Quick Actions Shortcuts */}
              <div className="quick-actions-bar">
                <button 
                  className="btn-admin-action btn-admin-primary"
                  onClick={() => setListingModal({ open: true, item: null })}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  + Add New Listing
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setStayModal({ open: true, item: null })}
                >
                  + Add Stay
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setCabModal({ open: true, item: null })}
                >
                  + Add Cab Route
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setEventModal({ open: true, item: null })}
                >
                  + Add Pournami Date
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setImageModal(true)}
                >
                  + Upload Image
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setActiveView('leads')}
                >
                  View Leads ({leads.length})
                </button>
                <button 
                  className="btn-admin-action btn-admin-secondary"
                  onClick={() => setActiveView('analytics')}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10"></path><path d="M12 20V4"></path><path d="M6 20v-6"></path></svg>
                  Click Analytics
                </button>
              </div>

              {/* Recent Leads Preview */}
              <div className="admin-table-card" style={{ marginTop: '2rem' }}>
                <div className="admin-table-toolbar">
                  <div>
                    <h3 className="admin-table-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--admin-text-main)' }}>
                      Recent Pilgrim Inquiries & Bookings
                    </h3>
                    <p className="admin-table-subtitle" style={{ margin: '0.2rem 0 0', fontSize: '0.8125rem', color: 'var(--admin-text-muted)' }}>
                      Live stream of leads received from the public website
                    </p>
                  </div>
                  <button className="btn-admin-action btn-admin-secondary" onClick={() => setActiveView('leads')}>
                    View All Leads →
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th>Lead ID</th>
                        <th>Devotee Name</th>
                        <th>Phone / WhatsApp</th>
                        <th>Service Requested</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Quick Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leads.slice(0, 5).map((lead) => (
                        <tr key={lead.id}>
                          <td><strong>{lead.id}</strong></td>
                          <td>{lead.guestName}</td>
                          <td><a href={`tel:${lead.phone}`} style={{ color: 'var(--admin-navy-900)', fontWeight: 600 }}>{lead.phone}</a></td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{lead.serviceType}</div>
                            <small style={{ color: 'var(--admin-text-muted)' }}>{lead.details}</small>
                          </td>
                          <td>{lead.date}</td>
                          <td>
                            <span className={`status-pill ${lead.status}`}>{lead.status}</span>
                          </td>
                          <td>
                            <select 
                              className="admin-form-select" 
                              style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.75rem', height: '32px' }}
                              value={lead.status}
                              onChange={async (e) => {
                                const newStatus = e.target.value as AdminLead['status'];
                                try {
                                  await updateLeadStatus(lead.id, newStatus);
                                  showNotification(`Lead ${lead.id} status updated to ${newStatus}`);
                                } catch (err: any) {
                                  showNotification(`Database Error: Could not update lead. ${err?.message || 'Access denied.'}`);
                                }
                              }}
                            >
                              <option value="pending">Pending</option>
                              <option value="contacted">Contacted</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              2. VIEW: LISTINGS MANAGEMENT
              ==================================================================== */}
          {activeView === 'listings' && (
            <div className="view-content-wrapper listings-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Directory Listings</h1>
                  <p className="page-header-subtitle">
                    Manage all business and pilgrimage listings. Inactive listings are immediately hidden from the public portal.
                  </p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setListingModal({ open: true, item: null })}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    + Add New Listing
                  </button>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="admin-filters-bar">
                  <div className="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input 
                      type="text" 
                      placeholder="Search listings by name, address, or location..."
                      value={listingSearch}
                      onChange={(e) => setListingSearch(e.target.value)}
                    />
                  </div>

                  <select 
                    className="admin-form-select"
                    value={listingCategoryFilter}
                    onChange={(e) => setListingCategoryFilter(e.target.value)}
                    style={{ width: '180px' }}
                  >
                    <option value="all">All Categories</option>
                    <option value="Hotels">Hotels</option>
                    <option value="Lodges">Lodges</option>
                    <option value="Homestays">Homestays</option>
                    <option value="Restaurants">Restaurants</option>
                    <option value="Tourist Places">Tourist Places</option>
                    <option value="Taxi / Cab Services">Taxi / Cab Services</option>
                  </select>

                  <select 
                    className="admin-form-select"
                    value={listingStatusFilter}
                    onChange={(e) => setListingStatusFilter(e.target.value)}
                    style={{ width: '140px' }}
                  >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Pending">Pending</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                  <div className="table-item-count" style={{ marginLeft: 'auto' }}>
                    {filteredListings.length} {filteredListings.length === 1 ? 'Listing' : 'Listings'}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '64px' }}>Image</th>
                        <th>Listing Name</th>
                        <th>Category</th>
                        <th>Location</th>
                        <th>Price / Tariff</th>
                        <th>Contact Number</th>
                        <th>Status</th>
                        <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredListings.length === 0 ? (
                        <tr>
                          <td colSpan={8} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                            No listings match the current filters.
                          </td>
                        </tr>
                      ) : (
                        filteredListings.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <img 
                                src={item.image} 
                                alt={item.name} 
                                style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--admin-border)' }} 
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 700, color: 'var(--admin-navy-900)' }}>{item.name}</div>
                              <small style={{ color: 'var(--admin-text-muted)' }}>ID: {item.id}</small>
                            </td>
                            <td>
                              <span style={{ fontSize: '0.8rem', fontWeight: 600, padding: '0.2rem 0.55rem', background: '#F3F4F6', border: '1px solid #E5E7EB', borderRadius: '6px', color: '#334155' }}>
                                {item.category}
                              </span>
                            </td>
                            <td>
                              <div style={{ fontWeight: 500 }}>{item.location}</div>
                              <small style={{ color: 'var(--admin-text-muted)' }}>{item.address}</small>
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--admin-navy-900)' }}>{item.price}</td>
                            <td>{item.contactNumber}</td>
                            <td>
                              <span 
                                style={{
                                  display: 'inline-block',
                                  padding: '0.25rem 0.65rem',
                                  borderRadius: '9999px',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  backgroundColor: item.status === 'Active' ? '#DCFCE7' : item.status === 'Pending' ? '#FEF3C7' : '#FEE2E2',
                                  color: item.status === 'Active' ? '#166534' : item.status === 'Pending' ? '#92400E' : '#991B1B'
                                }}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td>
                              <div className="table-actions">
                                <button 
                                  className="btn-icon-action" 
                                  title="View Details"
                                  aria-label="View Details"
                                  onClick={() => setViewListingModal(item)}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                    <circle cx="12" cy="12" r="3"></circle>
                                  </svg>
                                </button>
                                <button 
                                  className="btn-icon-action" 
                                  title="Edit Listing"
                                  aria-label="Edit Listing"
                                  onClick={() => setListingModal({ open: true, item })}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                  </svg>
                                </button>
                                <button 
                                  className="btn-icon-action delete" 
                                  title="Delete Listing"
                                  aria-label="Delete Listing"
                                  onClick={() => confirmDelete(item.name, 'Listing', () => deleteListing(item.id))}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              3. VIEW: MANAGE HOTELS & HOMESTAYS
              ==================================================================== */}
          {activeView === 'stays' && (
            <div className="view-content-wrapper stays-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Manage Stays & Hotels</h1>
                  <p className="page-header-subtitle">
                    Pilgrim accommodations, guest houses, and ashrams displayed on the public Accommodations section.
                  </p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setStayModal({ open: true, item: null })}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    + Add New Stay
                  </button>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="admin-filters-bar">
                  <div className="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input 
                      type="text" 
                      placeholder="Search stays by property name or locality..."
                      value={staySearch}
                      onChange={(e) => setStaySearch(e.target.value)}
                    />
                  </div>
                  <select 
                    className="admin-form-select"
                    value={stayFilter}
                    onChange={(e) => setStayFilter(e.target.value)}
                    style={{ width: '180px' }}
                  >
                    <option value="all">All Stay Types</option>
                    <option value="temple">Near Temple</option>
                    <option value="resort">Eco-Resorts</option>
                    <option value="ashram">Spiritual Ashrams</option>
                    <option value="girivalam">Girivalam Path</option>
                  </select>
                  <div className="table-item-count" style={{ marginLeft: 'auto' }}>
                    {filteredStays.length} {filteredStays.length === 1 ? 'Property' : 'Properties'}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '64px' }}>Photo</th>
                        <th>Stay Name</th>
                        <th>Category</th>
                        <th>Locality & Proximity</th>
                        <th>Tariff From</th>
                        <th>Status</th>
                        <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStays.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                            No stays found matching the selected filters.
                          </td>
                        </tr>
                      ) : (
                        filteredStays.map((stay) => (
                          <tr key={stay.id}>
                            <td>
                              <img src={stay.image} alt={stay.name} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--admin-border)' }} />
                            </td>
                            <td>
                              <strong style={{ color: 'var(--admin-navy-900)' }}>{stay.name}</strong>
                            </td>
                            <td><span className="stay-category-badge" style={{ fontSize: '0.75rem' }}>{stay.category}</span></td>
                            <td>
                              <div style={{ fontWeight: 500 }}>{stay.locality}</div>
                              <small style={{ color: 'var(--admin-text-muted)' }}>{stay.distance}</small>
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--admin-navy-900)' }}>{stay.price}</td>
                            <td>
                              <span 
                                style={{
                                  display: 'inline-block',
                                  padding: '0.2rem 0.6rem',
                                  borderRadius: '9999px',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  backgroundColor: stay.status === 'Inactive' ? '#FEE2E2' : '#DCFCE7',
                                  color: stay.status === 'Inactive' ? '#991B1B' : '#166534'
                                }}
                              >
                                {stay.status || 'Active'}
                              </span>
                            </td>
                            <td>
                              <div className="table-actions">
                                <button 
                                  className="btn-icon-action" 
                                  title="Edit Stay"
                                  aria-label="Edit Stay"
                                  onClick={() => setStayModal({ open: true, item: stay })}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                  </svg>
                                </button>
                                <button 
                                  className="btn-icon-action delete" 
                                  title="Delete Stay"
                                  aria-label="Delete Stay"
                                  onClick={() => confirmDelete(stay.name, 'Stay', () => deleteStay(stay.id))}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              4. VIEW: MANAGE CABS & ROUTES
              ==================================================================== */}
          {activeView === 'cabs' && (
            <div className="view-content-wrapper cabs-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Manage Cabs & Routes</h1>
                  <p className="page-header-subtitle">Airport taxi, outstation routes, fares, and available vehicles.</p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setCabModal({ open: true, item: null })}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    + Add New Cab Route
                  </button>
                </div>
              </div>

              {/* Route Data Table Card */}
              <div className="admin-table-card">
                <div className="admin-table-toolbar">
                  <div className="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input 
                      type="text" 
                      placeholder="Search routes by destination or pickup point..."
                      value={cabSearch}
                      onChange={(e) => setCabSearch(e.target.value)}
                    />
                  </div>
                  <div className="table-item-count">
                    {filteredCabs.length} {filteredCabs.length === 1 ? 'Route Active' : 'Routes Active'}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th style={{ minWidth: '220px' }}>Route</th>
                        <th style={{ minWidth: '140px' }}>Distance & Duration</th>
                        <th style={{ minWidth: '220px' }}>Highway / Route Details</th>
                        <th style={{ minWidth: '130px' }}>Estimated Fare</th>
                        <th style={{ minWidth: '200px' }}>Vehicles</th>
                        <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCabs.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                            No cab routes found matching "{cabSearch}".
                          </td>
                        </tr>
                      ) : (
                        filteredCabs.map((cab) => (
                          <tr key={cab.id}>
                            <td>
                              <div className="cab-route-name">{cab.title}</div>
                              <div className="cab-pickup-meta">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                                  <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                                <span>Pickup: {cab.pickup}</span>
                              </div>
                            </td>
                            <td>
                              <div className="cab-metric-cell">
                                <span className="cab-distance-badge">{cab.distance}</span>
                                <span className="cab-duration-text">⏱️ {cab.duration}</span>
                              </div>
                            </td>
                            <td>
                              <div className="cab-highway-name">{cab.highway}</div>
                              {cab.highlight && <div className="cab-highlight-text">{cab.highlight}</div>}
                            </td>
                            <td>
                              <div className="cab-fare-highlight">{cab.fareEst}</div>
                              <span className="cab-fare-sub">Estimated one-way</span>
                            </td>
                            <td>
                              <div className="vehicle-chips-wrap">
                                {cab.vehicleTypes && cab.vehicleTypes.length > 0 ? (
                                  cab.vehicleTypes.map((v, i) => (
                                    <span key={i} className="vehicle-chip">
                                      {v}
                                    </span>
                                  ))
                                ) : (
                                  <span className="vehicle-chip">Sedan, Ertiga, Innova</span>
                                )}
                              </div>
                            </td>
                            <td>
                              <div className="table-actions">
                                <button 
                                  className="btn-icon-action" 
                                  title="Edit Cab Route"
                                  aria-label="Edit Cab Route"
                                  onClick={() => setCabModal({ open: true, item: cab })}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                  </svg>
                                </button>
                                <button 
                                  className="btn-icon-action delete" 
                                  title="Delete Cab Route"
                                  aria-label="Delete Cab Route"
                                  onClick={() => confirmDelete(cab.title, 'Cab Route', () => deleteCab(cab.id))}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              5. VIEW: GIRIVALAM CALENDAR MANAGEMENT
              ==================================================================== */}
          {activeView === 'girivalam' && (
            <div className="view-content-wrapper girivalam-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Girivalam Calendar</h1>
                  <p className="page-header-subtitle">
                    Official full-moon pradakshina schedules, Mahadeepam, and festival auspicious timings.
                  </p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setEventModal({ open: true, item: null })}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    + Add Pournami Date
                  </button>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th>Date & Month</th>
                        <th>Pournami Occasion</th>
                        <th>Tamil Month</th>
                        <th>Tithi Start Timing</th>
                        <th>Tithi End Timing</th>
                        <th>Featured</th>
                        <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map((evt) => (
                        <tr key={evt.id}>
                          <td>
                            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--admin-navy-900)' }}>
                              {evt.day} {evt.month}
                            </div>
                          </td>
                          <td><strong style={{ color: 'var(--admin-text-main)' }}>{evt.name}</strong></td>
                          <td>{evt.tamilMonth}</td>
                          <td>{evt.tithiStart}</td>
                          <td>{evt.tithiEnd}</td>
                          <td>
                            {evt.isFeatured ? (
                              <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', background: '#FEF3C7', color: '#B45309', borderRadius: '9999px' }}>
                                ★ Featured Festival
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>Regular</span>
                            )}
                          </td>
                          <td>
                            <div className="table-actions">
                              <button 
                                className="btn-icon-action" 
                                title="Edit Event"
                                aria-label="Edit Event"
                                onClick={() => setEventModal({ open: true, item: evt })}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                              </button>
                              <button 
                                className="btn-icon-action delete" 
                                title="Delete Event"
                                aria-label="Delete Event"
                                onClick={() => confirmDelete(evt.name, 'Calendar Date', () => deleteEvent(evt.id))}
                              >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              6. VIEW: ASHTA LINGAM MANAGEMENT
              ==================================================================== */}
          {activeView === 'ashta-lingam' && (
            <div className="view-content-wrapper lingam-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Sacred Ashta Lingam Shrines</h1>
                  <p className="page-header-subtitle">
                    The 8 cardinal Lingams consecrated along the 14-km sacred Girivalam pradakshina path.
                  </p>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '60px' }}>Order</th>
                        <th>Lingam Name</th>
                        <th>Cardinal Direction</th>
                        <th>Distance on Path</th>
                        <th>Governing Zodiac (Rasis)</th>
                        <th style={{ width: '120px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lingams.map((l) => (
                        <tr key={l.id}>
                          <td><strong>#{l.order}</strong></td>
                          <td>
                            <strong style={{ fontSize: '1.02rem', color: 'var(--admin-navy-900)' }}>{l.name}</strong>
                          </td>
                          <td>{l.direction} ({l.tamilDirection})</td>
                          <td>{l.distance}</td>
                          <td>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--admin-saffron-600)', background: 'rgba(234, 88, 12, 0.08)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                              {l.governingText}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button 
                              className="btn-admin-action btn-admin-secondary"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: '32px' }}
                              onClick={() => setLingamModal({ open: true, item: l })}
                            >
                              Edit Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              7. VIEW: LEADS & BOOKINGS
              ==================================================================== */}
          {activeView === 'leads' && (
            <div className="view-content-wrapper leads-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Leads & Bookings</h1>
                  <p className="page-header-subtitle">
                    Devotee booking inquiries and assistance requests submitted from the public portal.
                  </p>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="admin-filters-bar">
                  <select 
                    className="admin-form-select"
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value)}
                    style={{ width: '220px' }}
                  >
                    <option value="all">All Inquiries ({leads.length})</option>
                    <option value="pending">Pending ({leads.filter(l => l.status === 'pending').length})</option>
                    <option value="contacted">Contacted ({leads.filter(l => l.status === 'contacted').length})</option>
                    <option value="confirmed">Confirmed ({leads.filter(l => l.status === 'confirmed').length})</option>
                    <option value="cancelled">Cancelled ({leads.filter(l => l.status === 'cancelled').length})</option>
                  </select>

                  <div className="table-item-count" style={{ marginLeft: 'auto' }}>
                    {filteredLeads.length} {filteredLeads.length === 1 ? 'Inquiry' : 'Inquiries'} Shown
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="admin-data-table">
                    <thead>
                      <tr>
                        <th>Lead ID</th>
                        <th>Devotee Name</th>
                        <th>Phone / WhatsApp</th>
                        <th>Service Requested</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                            No lead inquiries found in the selected status.
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => (
                          <tr key={lead.id}>
                            <td><strong>{lead.id}</strong></td>
                            <td>{lead.guestName}</td>
                            <td>
                              <a href={`tel:${lead.phone}`} style={{ color: 'var(--admin-navy-900)', fontWeight: 600 }}>
                                {lead.phone}
                              </a>
                            </td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{lead.serviceType}</div>
                              <small style={{ color: 'var(--admin-text-muted)' }}>{lead.details}</small>
                            </td>
                            <td>{lead.date}</td>
                            <td>
                              <select 
                                className="admin-form-select" 
                                style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.75rem', height: '32px' }}
                                value={lead.status}
                                onChange={async (e) => {
                                  const newStatus = e.target.value as AdminLead['status'];
                                  try {
                                    await updateLeadStatus(lead.id, newStatus);
                                    showNotification(`Lead ${lead.id} status changed to ${newStatus}`);
                                  } catch (err: any) {
                                    showNotification(`Database Error: Could not update lead. ${err?.message || 'Access denied.'}`);
                                  }
                                }}
                              >
                                <option value="pending">Pending</option>
                                <option value="contacted">Contacted</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td>
                              <div className="table-actions">
                                <button 
                                  className="btn-icon-action delete" 
                                  title="Delete Lead"
                                  aria-label="Delete Lead"
                                  onClick={() => confirmDelete(lead.guestName, 'Lead Record', () => deleteLead(lead.id))}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              8. VIEW: IMAGE MANAGEMENT & MEDIA LIBRARY
              ==================================================================== */}
          {activeView === 'images' && (
            <div className="view-content-wrapper images-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Image Management & Media Library</h1>
                  <p className="page-header-subtitle">
                    Central asset repository for property photos, vehicle models, shrines, and festivals.
                  </p>
                </div>
                <div className="page-header-actions">
                  <button 
                    className="btn-admin-action btn-admin-primary"
                    onClick={() => setImageModal(true)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    + Add New Image
                  </button>
                </div>
              </div>

              <div className="admin-table-card">
                <div className="admin-filters-bar">
                  <div className="search-input-wrap">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    <input 
                      type="text" 
                      placeholder="Search images by title..."
                      value={imageSearch}
                      onChange={(e) => setImageSearch(e.target.value)}
                    />
                  </div>

                  <select 
                    className="admin-form-select"
                    value={imageCategoryFilter}
                    onChange={(e) => setImageCategoryFilter(e.target.value)}
                    style={{ width: '210px' }}
                  >
                    <option value="all">All Image Folders</option>
                    <option value="Stays">Stays & Hotels</option>
                    <option value="Cabs">Cabs & Taxis</option>
                    <option value="Girivalam">Girivalam</option>
                    <option value="Lingams">Ashta Lingams</option>
                    <option value="Festivals">Festivals</option>
                    <option value="General">General</option>
                  </select>

                  <div className="table-item-count" style={{ marginLeft: 'auto' }}>
                    {filteredImages.length} {filteredImages.length === 1 ? 'Asset' : 'Assets'}
                  </div>
                </div>

                <div className="media-gallery-grid" style={{ padding: '1.5rem' }}>
                  {filteredImages.map((img) => (
                    <div key={img.id} className="media-card">
                      <div className="media-card-thumb-wrap">
                        <img src={img.url} alt={img.title} className="media-card-img" />
                        <span className="media-category-chip">{img.category}</span>
                      </div>
                      <div className="media-card-body">
                        <div className="media-card-title" title={img.title}>{img.title}</div>
                        <div className="media-card-meta">
                          <span>{img.size || 'WebP/JPEG'}</span>
                          <span>{img.uploadedAt}</span>
                        </div>
                        <div className="media-card-actions">
                          <button 
                            className="btn-media-action"
                            onClick={() => {
                              navigator.clipboard.writeText(img.url);
                              showNotification('Image URL copied to clipboard!');
                            }}
                          >
                            📋 Copy URL
                          </button>
                          <button 
                            className="btn-media-action delete"
                            onClick={() => confirmDelete(img.title, 'Media Asset', () => deleteImage(img.id))}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              9. VIEW: WEBSITE CONTENT MANAGEMENT
              ==================================================================== */}
          {activeView === 'content' && (
            <div className="view-content-wrapper content-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Website Content</h1>
                  <p className="page-header-subtitle">
                    Update the main website titles, festival alert banners, emergency advisories, and pilgrim FAQs.
                  </p>
                </div>
              </div>

              {/* Hero & Banner Copy */}
              <div className="content-section-card">
                <h3>Homepage Hero & Festival Broadcast</h3>
                <p className="subtitle">Update the main website titles, festival alert banners, and emergency advisories</p>

                <div className="admin-form-group">
                  <label>Hero Heading</label>
                  <input 
                    type="text" 
                    className="admin-form-input"
                    value={editableContent.heroTitle}
                    onChange={(e) => setEditableContent({ ...editableContent, heroTitle: e.target.value })}
                  />
                </div>

                <div className="admin-form-group">
                  <label>Hero Subtitle</label>
                  <textarea 
                    className="admin-form-textarea"
                    rows={2}
                    value={editableContent.heroSubtitle}
                    onChange={(e) => setEditableContent({ ...editableContent, heroSubtitle: e.target.value })}
                  />
                </div>

                <div className="admin-form-grid">
                  <div className="admin-form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={editableContent.festivalBannerActive}
                        onChange={(e) => setEditableContent({ ...editableContent, festivalBannerActive: e.target.checked })}
                      />
                      Enable High-Priority Festival Banner
                    </label>
                    <input 
                      type="text" 
                      className="admin-form-input"
                      style={{ marginTop: '0.4rem' }}
                      value={editableContent.festivalBannerText}
                      onChange={(e) => setEditableContent({ ...editableContent, festivalBannerText: e.target.value })}
                    />
                  </div>

                  <div className="admin-form-group">
                    <label>Emergency Notice Text</label>
                    <textarea 
                      className="admin-form-textarea"
                      rows={2}
                      value={editableContent.emergencyNotice}
                      onChange={(e) => setEditableContent({ ...editableContent, emergencyNotice: e.target.value })}
                    />
                  </div>
                </div>

                <div className="admin-form-grid" style={{ marginTop: '0.5rem' }}>
                  <div className="admin-form-group">
                    <label>Annual Pournami Pass Tariff Display</label>
                    <input 
                      type="text" 
                      className="admin-form-input"
                      value={editableContent.pournamiPassPrice}
                      onChange={(e) => setEditableContent({ ...editableContent, pournamiPassPrice: e.target.value })}
                    />
                  </div>
                  <div className="admin-form-group">
                    <label>Annual Pass Program Description</label>
                    <input 
                      type="text" 
                      className="admin-form-input"
                      value={editableContent.pournamiPassDescription}
                      onChange={(e) => setEditableContent({ ...editableContent, pournamiPassDescription: e.target.value })}
                    />
                  </div>
                </div>

                <button 
                  className="btn-admin-action btn-admin-primary"
                  style={{ marginTop: '1rem' }}
                  onClick={async () => {
                    try {
                      await updateSiteContent(editableContent);
                      showNotification('Website copy and festival banner updated successfully!');
                    } catch (err: any) {
                      showNotification(`Database Error: Could not save website content. ${err?.message || 'Permission denied.'}`);
                    }
                  }}
                >
                  Save Website Content
                </button>
              </div>

              {/* FAQ Management */}
              <div className="content-section-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h3>Frequently Asked Questions (FAQ)</h3>
                    <p className="subtitle" style={{ marginBottom: 0 }}>Questions displayed on the public travel guide section</p>
                  </div>
                  <button 
                    className="btn-admin-action btn-admin-secondary"
                    onClick={() => setFaqModal({ open: true, item: null })}
                  >
                    + Add New FAQ
                  </button>
                </div>

                <div className="faq-admin-list">
                  {editableContent.faqs.map((faq, index) => (
                    <div key={index} className="faq-admin-item">
                      <div style={{ flexGrow: 1 }}>
                        <h4>Q: {faq.question}</h4>
                        <p>{faq.answer}</p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button 
                          className="btn-icon-action" 
                          title="Edit FAQ"
                          aria-label="Edit FAQ"
                          onClick={() => setFaqModal({ open: true, item: faq, index })}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button 
                          className="btn-icon-action delete" 
                          title="Delete FAQ"
                          aria-label="Delete FAQ"
                          onClick={async () => {
                            const updatedFaqs = editableContent.faqs.filter((_, i) => i !== index);
                            try {
                              await updateSiteContent({ faqs: updatedFaqs });
                              setEditableContent(prev => ({ ...prev, faqs: updatedFaqs }));
                              showNotification('FAQ removed successfully.');
                            } catch (err: any) {
                              showNotification(`Database Error: Could not remove FAQ. ${err?.message || 'Permission denied.'}`);
                            }
                          }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ====================================================================
              10. VIEW: SETTINGS
              ==================================================================== */}
          {activeView === 'settings' && (
            <div className="view-content-wrapper settings-view-content">
              {/* Standardized Page Heading */}
              <div className="admin-page-header">
                <div className="page-header-text">
                  <h1 className="page-header-title">Admin Settings</h1>
                  <p className="page-header-subtitle">
                    Publicly displayed contact numbers, address, and administrator preferences.
                  </p>
                </div>
              </div>

              <div className="settings-section-card">
                <h3>Directory Contact & Identity Settings</h3>
                <p>Publicly displayed contact numbers, address, and administrator preferences</p>
                <div className="admin-form-group">
                  <label>Directory Portal Name</label>
                  <input 
                    type="text" 
                    className="admin-form-input" 
                    value={editableSettings.portalName} 
                    onChange={(e) => setEditableSettings({ ...editableSettings, portalName: e.target.value })}
                  />
                </div>
                <div className="admin-form-grid">
                  <div className="admin-form-group">
                    <label>24/7 Helpline Phone</label>
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      value={editableSettings.supportPhone} 
                      onChange={(e) => setEditableSettings({ ...editableSettings, supportPhone: e.target.value })}
                    />
                  </div>
                  <div className="admin-form-group">
                    <label>Emergency Contact</label>
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      value={editableSettings.emergencyHelpline} 
                      onChange={(e) => setEditableSettings({ ...editableSettings, emergencyHelpline: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-form-grid">
                  <div className="admin-form-group">
                    <label>Contact Email</label>
                    <input 
                      type="email" 
                      className="admin-form-input" 
                      value={editableSettings.email} 
                      onChange={(e) => setEditableSettings({ ...editableSettings, email: e.target.value })}
                    />
                  </div>
                  <div className="admin-form-group">
                    <label>Helpdesk Office Address</label>
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      value={editableSettings.address} 
                      onChange={(e) => setEditableSettings({ ...editableSettings, address: e.target.value })}
                    />
                  </div>
                </div>
                <button 
                  className="btn-admin-action btn-admin-primary"
                  onClick={async () => {
                    try {
                      await updateSettings(editableSettings);
                      showNotification('Settings saved successfully!');
                    } catch (err: any) {
                      showNotification(`Database Error: Could not save settings. ${err?.message || 'Permission denied.'}`);
                    }
                  }}
                >
                  Save Settings
                </button>
              </div>

              <div className="settings-section-card" style={{ marginTop: '1.5rem', borderColor: '#FECACA' }}>
                <h3 style={{ color: '#DC2626' }}>Data State Management</h3>
                <p>Reset the live directory, listings, stays, cabs, and leads back to default initial values</p>
                <button 
                  className="btn-admin-action"
                  style={{ backgroundColor: '#EF4444', color: '#fff', border: 'none' }}
                  onClick={() => {
                    if (window.confirm('Reset all portal data back to factory defaults? Any custom additions will be cleared.')) {
                      resetToDefaults();
                      showNotification('All portal collections reset to defaults.');
                    }
                  }}
                >
                  Reset Portal Data to Factory Defaults
                </button>
              </div>
            </div>
          )}

          {/* ====================================================================
              11. VIEW: THEME SETTINGS & APPEARANCE
              ==================================================================== */}
          {activeView === 'theme' && (
            <ThemeSettingsView 
              onNotify={showNotification}
              userEmail={user?.email}
            />
          )}

          {/* ====================================================================
              12. VIEW: CLICK ANALYTICS (Today / 7 Days / 30 Days)
              ==================================================================== */}
          {activeView === 'analytics' && (() => {
            // Aggregate all listings & cabs with clickStats
            const combinedStats: ListingClickStats[] = [];
            const seenIds = new Set<string>();

            // First include all click stats
            clickStats.forEach(stat => {
              combinedStats.push(stat);
              seenIds.add(stat.listing_id);
            });

            // Also include any listings without clicks yet so admin can see entire directory
            listings.forEach(l => {
              if (!seenIds.has(l.id)) {
                seenIds.add(l.id);
                combinedStats.push({
                  listing_id: l.id,
                  listing_name: l.name,
                  listing_type: l.category === 'Taxi / Cab Services' ? 'cab' : 'stay',
                  today: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  last7Days: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  last30Days: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  allTime: { call: 0, whatsapp: 0, book: 0, total: 0 }
                });
              }
            });

            // Also include cab routes
            cabs.forEach(c => {
              if (!seenIds.has(c.id)) {
                seenIds.add(c.id);
                combinedStats.push({
                  listing_id: c.id,
                  listing_name: c.title,
                  listing_type: 'cab',
                  today: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  last7Days: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  last30Days: { call: 0, whatsapp: 0, book: 0, total: 0 },
                  allTime: { call: 0, whatsapp: 0, book: 0, total: 0 }
                });
              }
            });

            // Filter by search and type
            const filteredStats = combinedStats.filter(stat => {
              const matchesSearch = analyticsSearch === '' || 
                stat.listing_name.toLowerCase().includes(analyticsSearch.toLowerCase()) ||
                stat.listing_id.toLowerCase().includes(analyticsSearch.toLowerCase());
              const matchesType = analyticsTypeFilter === 'all' || stat.listing_type === analyticsTypeFilter;
              return matchesSearch && matchesType;
            });

            // Sort by active timeframe total descending
            filteredStats.sort((a, b) => {
              const countA = analyticsTimeframe === 'today' ? a.today.total :
                             analyticsTimeframe === '7days' ? a.last7Days.total :
                             analyticsTimeframe === '30days' ? a.last30Days.total : a.allTime.total;
              const countB = analyticsTimeframe === 'today' ? b.today.total :
                             analyticsTimeframe === '7days' ? b.last7Days.total :
                             analyticsTimeframe === '30days' ? b.last30Days.total : b.allTime.total;
              return countB - countA;
            });

            // Overall totals for selected timeframe
            const sumMetrics = filteredStats.reduce((acc, s) => {
              const m = analyticsTimeframe === 'today' ? s.today :
                        analyticsTimeframe === '7days' ? s.last7Days :
                        analyticsTimeframe === '30days' ? s.last30Days : s.allTime;
              acc.call += m.call;
              acc.whatsapp += m.whatsapp;
              acc.book += m.book;
              acc.total += m.total;
              return acc;
            }, { call: 0, whatsapp: 0, book: 0, total: 0 });

            const timeframeLabel = analyticsTimeframe === 'today' ? 'Today (Last 24h)' :
                                   analyticsTimeframe === '7days' ? 'Last 7 Days' :
                                   analyticsTimeframe === '30days' ? 'Last 30 Days' : 'All Time';

            return (
              <div className="view-content-wrapper analytics-view-content">
                {/* Standardized Page Heading */}
                <div className="admin-page-header">
                  <div className="page-header-text">
                    <h1 className="page-header-title">Click Analytics & Button Tracking</h1>
                    <p className="page-header-subtitle">
                      Devotee engagement tracking across Call, WhatsApp, and Booking buttons per listing (Today, 7 Days, 30 Days).
                    </p>
                  </div>
                  <div className="page-header-actions">
                    <button 
                      className="btn-admin-action btn-admin-secondary"
                      onClick={refreshClickStats}
                      disabled={isLoadingClicks}
                      title="Refresh Click Data"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <polyline points="1 20 1 14 7 14"></polyline>
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                      </svg>
                      {isLoadingClicks ? 'Refreshing...' : 'Refresh Counts'}
                    </button>
                  </div>
                </div>

                {/* KPI Metrics Summary Cards */}
                <div className="metrics-grid" style={{ marginBottom: '1.5rem' }}>
                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Total Calls</h4>
                      <div className="metric-value">{sumMetrics.call}</div>
                      <div className="metric-subtext">Direct calls ({timeframeLabel})</div>
                    </div>
                    <div className="metric-icon-box blue">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Total WhatsApp</h4>
                      <div className="metric-value">{sumMetrics.whatsapp}</div>
                      <div className="metric-subtext">Chat clicks ({timeframeLabel})</div>
                    </div>
                    <div className="metric-icon-box emerald">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Book / Enquiries</h4>
                      <div className="metric-value">{sumMetrics.book}</div>
                      <div className="metric-subtext">Booking clicks ({timeframeLabel})</div>
                    </div>
                    <div className="metric-icon-box saffron">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    </div>
                  </div>

                  <div className="metric-card">
                    <div className="metric-info">
                      <h4>Overall Clicks</h4>
                      <div className="metric-value">{sumMetrics.total}</div>
                      <div className="metric-subtext">Combined ({timeframeLabel})</div>
                    </div>
                    <div className="metric-icon-box purple">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10"></path><path d="M12 20V4"></path><path d="M6 20v-6"></path></svg>
                    </div>
                  </div>
                </div>

                {/* Filter and Table Card */}
                <div className="admin-table-card">
                  <div className="admin-filters-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                    {/* Timeframe Selector */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--admin-text-muted)' }}>Timeframe:</span>
                      <select 
                        className="admin-form-select"
                        value={analyticsTimeframe}
                        onChange={(e) => setAnalyticsTimeframe(e.target.value as any)}
                        style={{ width: '180px', fontWeight: 600 }}
                      >
                        <option value="today">Today (Last 24h)</option>
                        <option value="7days">Last 7 Days</option>
                        <option value="30days">Last 30 Days</option>
                        <option value="all">All Time</option>
                      </select>
                    </div>

                    {/* Type Filter */}
                    <select 
                      className="admin-form-select"
                      value={analyticsTypeFilter}
                      onChange={(e) => setAnalyticsTypeFilter(e.target.value as any)}
                      style={{ width: '160px' }}
                    >
                      <option value="all">All Types</option>
                      <option value="stay">Stays / Hotels</option>
                      <option value="cab">Taxi / Cabs</option>
                    </select>

                    {/* Search Field */}
                    <input 
                      type="text" 
                      className="admin-form-input" 
                      placeholder="Search listing by name or ID..."
                      value={analyticsSearch}
                      onChange={(e) => setAnalyticsSearch(e.target.value)}
                      style={{ width: '260px' }}
                    />

                    <div className="table-item-count" style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--admin-text-muted)' }}>
                      Showing {filteredStats.length} Listings
                    </div>
                  </div>

                  <div className="table-responsive">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Listing / Property</th>
                          <th>Type</th>
                          <th style={{ textAlign: 'center' }}>📞 Calls ({timeframeLabel})</th>
                          <th style={{ textAlign: 'center' }}>💬 WhatsApp ({timeframeLabel})</th>
                          <th style={{ textAlign: 'center' }}>📅 Book ({timeframeLabel})</th>
                          <th style={{ textAlign: 'center' }}>📊 Total ({timeframeLabel})</th>
                          <th style={{ textAlign: 'center' }}>Breakdown (Today / 7D / 30D)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStats.length === 0 ? (
                          <tr>
                            <td colSpan={7} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--admin-text-muted)' }}>
                              No listings found matching your search.
                            </td>
                          </tr>
                        ) : (
                          filteredStats.map(stat => {
                            const cur = analyticsTimeframe === 'today' ? stat.today :
                                        analyticsTimeframe === '7days' ? stat.last7Days :
                                        analyticsTimeframe === '30days' ? stat.last30Days : stat.allTime;
                            return (
                              <tr key={stat.listing_id}>
                                <td>
                                  <div style={{ fontWeight: 700, color: 'var(--admin-navy-900)' }}>
                                    {stat.listing_name}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                                    ID: {stat.listing_id}
                                  </div>
                                </td>
                                <td>
                                  <span style={{
                                    padding: '0.2rem 0.55rem',
                                    borderRadius: '9999px',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    backgroundColor: stat.listing_type === 'cab' ? '#EDE9FE' : '#E0F2FE',
                                    color: stat.listing_type === 'cab' ? '#6D28D9' : '#0369A1',
                                    textTransform: 'uppercase'
                                  }}>
                                    {stat.listing_type === 'cab' ? 'Cab Route' : 'Stay / Property'}
                                  </span>
                                </td>
                                <td style={{ textAlign: 'center', fontWeight: cur.call > 0 ? 800 : 500, color: cur.call > 0 ? '#1D4ED8' : 'var(--admin-text-muted)' }}>
                                  {cur.call}
                                </td>
                                <td style={{ textAlign: 'center', fontWeight: cur.whatsapp > 0 ? 800 : 500, color: cur.whatsapp > 0 ? '#15803D' : 'var(--admin-text-muted)' }}>
                                  {cur.whatsapp}
                                </td>
                                <td style={{ textAlign: 'center', fontWeight: cur.book > 0 ? 800 : 500, color: cur.book > 0 ? '#C2410C' : 'var(--admin-text-muted)' }}>
                                  {cur.book}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <span style={{
                                    display: 'inline-block',
                                    padding: '0.25rem 0.65rem',
                                    borderRadius: '6px',
                                    fontWeight: 800,
                                    fontSize: '0.9rem',
                                    backgroundColor: cur.total > 0 ? '#FEF3C7' : '#F3F4F6',
                                    color: cur.total > 0 ? '#B45309' : '#64748B'
                                  }}>
                                    {cur.total}
                                  </span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <div style={{ display: 'inline-flex', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 600 }}>
                                    <span style={{ background: '#FFFFFF', padding: '0.15rem 0.45rem', borderRadius: '4px', border: '1px solid #E5E7EB' }} title="Today">
                                      T: <strong>{stat.today.total}</strong>
                                    </span>
                                    <span style={{ background: '#FFFFFF', padding: '0.15rem 0.45rem', borderRadius: '4px', border: '1px solid #E5E7EB' }} title="Last 7 Days">
                                      7D: <strong>{stat.last7Days.total}</strong>
                                    </span>
                                    <span style={{ background: '#FFFFFF', padding: '0.15rem 0.45rem', borderRadius: '4px', border: '1px solid #E5E7EB' }} title="Last 30 Days">
                                      30D: <strong>{stat.last30Days.total}</strong>
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

        </div>
      </main>

      {/* ========================================================================
          DELETE CONFIRMATION MODAL
          ======================================================================== */}
      {deleteDialog.open && (
        <div className="admin-modal-overlay" onClick={() => setDeleteDialog({ open: false, title: '', itemType: '', onConfirm: () => {} })}>
          <div className="admin-modal" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Confirm Deletion</h3>
              <button className="admin-modal-close" onClick={() => setDeleteDialog({ open: false, title: '', itemType: '', onConfirm: () => {} })}>✕</button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: '0.925rem', lineHeight: '1.5' }}>
                Are you sure you want to delete <strong>{deleteDialog.title}</strong>? This will remove the {deleteDialog.itemType} from the portal data layer.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button 
                className="btn-admin-action btn-admin-secondary" 
                onClick={() => setDeleteDialog({ open: false, title: '', itemType: '', onConfirm: () => {} })}
              >
                Cancel
              </button>
              <button 
                className="btn-admin-action" 
                style={{ backgroundColor: 'var(--admin-danger)', color: '#fff' }}
                onClick={deleteDialog.onConfirm}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================
          ADD / EDIT LISTING MODAL
          ======================================================================== */}
      {listingModal.open && (
        <ListingFormModal 
          item={listingModal.item}
          onClose={() => setListingModal({ open: false, item: null })}
          onSave={async (savedListing) => {
            try {
              if (listingModal.item) {
                await updateListing(listingModal.item.id, savedListing);
              } else {
                await addListing(savedListing);
              }
              const pagePath = savedListing.category === 'Taxi / Cab Services' 
                ? `/travels/${savedListing.slug}/` 
                : `/hotels/${savedListing.slug}/`;
              showNotification(`Saved. The public page ${pagePath} goes live after the next build and deploy.`);
              setListingModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving listing:', err);
              showNotification(`Database Error: Could not save listing. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* ========================================================================
          VIEW LISTING DETAILS MODAL
          ======================================================================== */}
      {viewListingModal && (
        <ViewListingModal 
          item={viewListingModal}
          onClose={() => setViewListingModal(null)}
          onEdit={(item) => {
            setViewListingModal(null);
            setListingModal({ open: true, item });
          }}
        />
      )}

      {/* ========================================================================
          ADD / EDIT STAY MODAL
          ======================================================================== */}
      {stayModal.open && (
        <StayFormModal 
          item={stayModal.item}
          onClose={() => setStayModal({ open: false, item: null })}
          onSave={async (savedStay) => {
            try {
              if (stayModal.item) {
                await updateStay(stayModal.item.id, savedStay);
                showNotification('Stay updated successfully.');
              } else {
                await addStay(savedStay);
                showNotification('New stay added successfully.');
              }
              setStayModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving stay:', err);
              showNotification(`Database Error: Could not save stay. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* ========================================================================
          ADD / EDIT CAB ROUTE MODAL
          ======================================================================== */}
      {cabModal.open && (
        <CabFormModal 
          item={cabModal.item}
          onClose={() => setCabModal({ open: false, item: null })}
          onSave={async (savedCab) => {
            try {
              if (cabModal.item) {
                await updateCab(cabModal.item.id, savedCab);
                showNotification('Cab route updated successfully.');
              } else {
                await addCab(savedCab);
                showNotification('New cab route added.');
              }
              setCabModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving cab route:', err);
              showNotification(`Database Error: Could not save cab route. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* ========================================================================
          ADD / EDIT POURNAMI EVENT MODAL
          ======================================================================== */}
      {eventModal.open && (
        <EventFormModal 
          item={eventModal.item}
          onClose={() => setEventModal({ open: false, item: null })}
          onSave={async (savedEvent) => {
            try {
              if (eventModal.item) {
                await updateEvent(eventModal.item.id, savedEvent);
                showNotification('Pournami schedule updated.');
              } else {
                await addEvent(savedEvent);
                showNotification('New Pournami schedule added.');
              }
              setEventModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving event:', err);
              showNotification(`Database Error: Could not save event. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* ========================================================================
          EDIT ASHTA LINGAM MODAL
          ======================================================================== */}
      {lingamModal.open && (
        <LingamFormModal 
          item={lingamModal.item}
          onClose={() => setLingamModal({ open: false, item: null })}
          onSave={async (savedLingam) => {
            try {
              if (lingamModal.item) {
                await updateLingam(lingamModal.item.id, savedLingam);
                showNotification('Lingam entry updated.');
              }
              setLingamModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving lingam:', err);
              showNotification(`Database Error: Could not save lingam. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* ========================================================================
          ADD IMAGE MODAL
          ======================================================================== */}
      {imageModal && (
        <ImageFormModal 
          onClose={() => setImageModal(false)}
          onSave={(newImg) => {
            addImage(newImg);
            setImageModal(false);
            showNotification('Image added to Media Library.');
          }}
        />
      )}

      {/* ========================================================================
          ADD / EDIT FAQ MODAL
          ======================================================================== */}
      {faqModal.open && (
        <FaqFormModal 
          item={faqModal.item}
          onClose={() => setFaqModal({ open: false, item: null })}
          onSave={async (savedFaq) => {
            try {
              if (faqModal.index !== undefined && faqModal.index >= 0) {
                const updated = [...editableContent.faqs];
                updated[faqModal.index] = savedFaq;
                await updateSiteContent({ faqs: updated });
                setEditableContent(prev => ({ ...prev, faqs: updated }));
                showNotification('FAQ updated successfully.');
              } else {
                const updated = [...editableContent.faqs, savedFaq];
                await updateSiteContent({ faqs: updated });
                setEditableContent(prev => ({ ...prev, faqs: updated }));
                showNotification('New FAQ added.');
              }
              setFaqModal({ open: false, item: null });
            } catch (err: any) {
              console.error('Error saving FAQ:', err);
              showNotification(`Database Error: Could not save FAQ. ${err?.message || 'Access denied or network error.'}`);
            }
          }}
        />
      )}

      {/* Toast Notice */}
      {toastMessage && (
        <div className="toast-notice show" style={{ bottom: '2rem', right: '2rem', zIndex: 9999 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   SUB-MODAL FORMS
   ========================================================================== */

const ALL_AVAILABLE_ZONES = [
  { id: 'near-ramanasramam', label: 'Near Sri Ramanasramam' },
  { id: 'near-arunachaleswarar-temple', label: 'Near Arunachaleswarar Temple' },
  { id: 'girivalam-road', label: 'Girivalam Road' },
  { id: 'budget-lodges', label: 'Budget Lodges & Ashrams' },
  { id: 'homestays', label: 'Homestays & Guest Houses' },
  { id: 'resorts', label: 'Resorts & Spiritual Retreats' },
  { id: 'near-railway-station-bus-stand', label: 'Railway Station / Bus Stand' },
  { id: 'chennai-airport-taxi', label: 'Chennai Airport Cabs' },
  { id: 'bangalore-to-tiruvannamalai', label: 'Bangalore Outstation' },
  { id: 'local-auto', label: 'Local Auto / Sightseeing' },
  { id: 'girivalam-auto-tour', label: 'Girivalam Auto Tour' }
];

function ListingFormModal({ 
  item, 
  onClose, 
  onSave 
}: { 
  item: ListingItem | null; 
  onClose: () => void; 
  onSave: (listing: any) => void;
}) {
  const { listings } = usePortalContext();
  const [name, setName] = useState(item?.name || '');
  const [slug, setSlug] = useState(item?.slug || (item?.name ? slugify(item.name) : ''));
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(Boolean(item));
  const [slugError, setSlugError] = useState<string | null>(null);

  const [category, setCategory] = useState<ListingCategory>(item?.category || 'Hotels');
  const [location, setLocation] = useState(item?.location || '');
  const [price, setPrice] = useState(item?.price || '');
  const [status, setStatus] = useState<ListingStatus>(item?.status || 'Active');

  // Phone numbers: Primary accepts mobile or landline with STD code; secondary optional; whatsapp optional mobile
  const [phone, setPhone] = useState(
    item?.phone ? item.phone.replace(/^\+91/, '') : (item?.contactNumber ? item.contactNumber.replace(/^\+91\s*/, '').replace(/\D/g, '') : '')
  );
  const [secondaryPhone, setSecondaryPhone] = useState(
    item?.secondaryPhone ? item.secondaryPhone.replace(/^\+91/, '') : ''
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    item?.whatsappNumber ? item.whatsappNumber.replace(/^\+91/, '') : ''
  );

  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [secondaryPhoneError, setSecondaryPhoneError] = useState<string | null>(null);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);

  // Duplicate phone warning
  const [phoneWarning, setPhoneWarning] = useState<string | null>(null);
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);

  // Business address & descriptive details
  const [address, setAddress] = useState(item?.address || '');
  const [shortDescription, setShortDescription] = useState(item?.shortDescription || '');
  const [description, setDescription] = useState(item?.description || '');
  const [selectedZones, setSelectedZones] = useState<string[]>(item?.zones || []);
  const [googleMapsUrl, setGoogleMapsUrl] = useState(item?.googleMapsUrl || '');
  const [amenitiesInput, setAmenitiesInput] = useState(
    item?.amenities ? (Array.isArray(item.amenities) ? item.amenities.join(', ') : item.amenities) : ''
  );
  const [verified, setVerified] = useState<boolean>(item?.verified ?? false);

  // Image & upload
  const [image, setImage] = useState(item?.image || '/assets/images/stay-resort.webp');
  const [uploadingImage, setUploadingImage] = useState(false);

  const sampleImages = [
    '/assets/images/stay-resort.webp',
    '/assets/images/stay-ashram.webp',
    '/assets/images/stay-temple-view.webp',
    '/assets/images/stay-cottage.webp',
    '/assets/images/cab-travel.webp',
    '/assets/images/hero-arunachala.webp'
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image file size must be less than 5 MB.');
      return;
    }

    setUploadingImage(true);
    try {
      const { getStorage, ref, uploadBytes, getDownloadURL } = await import('firebase/storage');
      const storage = getStorage(app);
      const safeFileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const storageRef = ref(storage, `listings/${safeFileName}`);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      setImage(downloadUrl);
    } catch {
      // Fallback to FileReader Data URL
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    setSecondaryPhoneError(null);
    setWhatsappError(null);
    setSlugError(null);

    // Slug validation (auto-fill from name while typing, editable until first save, then locked)
    const finalSlug = item ? item.slug : slugify(slug || name);
    if (!item) {
      if (!finalSlug || !isValidSlug(finalSlug)) {
        setSlugError('Please enter a valid URL slug (lowercase letters, numbers, hyphens only).');
        return;
      }

      if (ALL_HUB_SLUGS.has(finalSlug)) {
        setSlugError(`"${finalSlug}" is a reserved hub category URL. Please choose a different slug.`);
        return;
      }

      const isDuplicate = listings.some(l => l.slug === finalSlug);
      if (isDuplicate) {
        setSlugError('This URL slug is already taken by another listing.');
        return;
      }
    }

    // Phone validation: 10-digit Indian mobile (starts with 6-9, stored +91XXXXXXXXXX) or landline with STD code (e.g. 04175-228300, stored +914175228300)
    const phoneValidation = validateAndFormatIndianPhone(phone);
    if (!phoneValidation.isValid) {
      setPhoneError(phoneValidation.error || 'Please enter a valid 10-digit mobile or landline with STD code.');
      return;
    }

    // Secondary phone validation (optional)
    const secValidation = validateAndFormatOptionalPhone(secondaryPhone);
    if (!secValidation.isValid) {
      setSecondaryPhoneError(secValidation.error || 'Please enter a valid secondary phone number.');
      return;
    }

    // WhatsApp validation (optional, must be mobile)
    const waValidation = validateAndFormatOptionalWhatsApp(whatsappNumber);
    if (!waValidation.isValid) {
      setWhatsappError(waValidation.error || 'WhatsApp number must be an Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    // Duplicate Phone Check: on save, if same phone already exists on another listing, show warning naming that listing
    const conflictListing = listings.find(l => 
      l.id !== item?.id && (
        l.phone === phoneValidation.formatted || 
        l.contactNumber === phoneValidation.formatted ||
        (l.secondaryPhone && l.secondaryPhone === phoneValidation.formatted)
      )
    );

    if (conflictListing && !duplicateConfirmed) {
      setPhoneWarning(`The phone number ${phoneValidation.formatted} already exists on listing "${conflictListing.name}".`);
      return;
    }

    // Parse comma-separated amenities
    const parsedAmenities = amenitiesInput
      .split(',')
      .map(a => a.trim())
      .filter(Boolean);

    onSave({
      slug: finalSlug,
      name: name.trim(),
      category,
      location: location.trim(),
      price: price.trim(),
      status,
      phone: phoneValidation.formatted,
      secondaryPhone: secValidation.formatted || undefined,
      whatsappNumber: waValidation.formatted || undefined,
      contactNumber: phoneValidation.formatted,
      address: address.trim(),
      shortDescription: shortDescription.trim() || undefined,
      description: description.trim(),
      zones: selectedZones,
      googleMapsUrl: googleMapsUrl.trim() || undefined,
      amenities: parsedAmenities,
      verified,
      image
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">{item ? 'Edit Listing' : 'Add New Listing'}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            
            {/* Property / Business Name */}
            <div className="admin-form-group">
              <label>Property / Business Name *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={name} 
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!item && !isSlugManuallyEdited) {
                    setSlug(slugify(val));
                  }
                }} 
                placeholder="e.g. Annamalaiyar Heritage Hotel"
              />
            </div>

            {/* URL Slug (Locked on edit) */}
            <div className="admin-form-group">
              <label>
                URL Slug (Direct page URL: /hotels/{slug || '...'} or /travels/{slug || '...'}) *
              </label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={slug} 
                readOnly={Boolean(item)}
                disabled={Boolean(item)}
                onChange={(e) => {
                  if (!item) {
                    setIsSlugManuallyEdited(true);
                    setSlug(slugify(e.target.value));
                    if (slugError) setSlugError(null);
                  }
                }} 
                placeholder="e.g. annamalaiyar-heritage-hotel"
                style={{
                  ...(slugError ? { borderColor: '#DC2626' } : {}),
                  ...(item ? { backgroundColor: '#F1F5F9', cursor: 'not-allowed', color: '#64748B' } : {})
                }}
              />
              <small style={{ fontSize: '0.75rem', color: slugError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                {slugError || (item 
                  ? '🔒 URL slug is locked after first save to maintain permanent URLs and SEO.' 
                  : 'Auto-filled from name while typing (editable until first save, lowercase letters & hyphens only).')}
              </small>
            </div>

            {/* Category & Status */}
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Category *</label>
                <select 
                  className="admin-form-select" 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value as ListingCategory)}
                >
                  <option value="Hotels">Hotels</option>
                  <option value="Lodges">Lodges</option>
                  <option value="Homestays">Homestays</option>
                  <option value="Restaurants">Restaurants</option>
                  <option value="Tourist Places">Tourist Places</option>
                  <option value="Taxi / Cab Services">Taxi / Cab Services</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label>Status *</label>
                <select 
                  className="admin-form-select" 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value as ListingStatus)}
                >
                  <option value="Active">Active (Visible on public portal)</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Inactive">Inactive (Hidden from public)</option>
                </select>
              </div>
            </div>

            {/* Location & Indicative tariff / night */}
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Location / Area *</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  required 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  placeholder="e.g. Near Ramanasramam, Chengam Road"
                />
              </div>

              <div className="admin-form-group">
                <label>Indicative tariff / night *</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  required 
                  value={price} 
                  onChange={(e) => setPrice(e.target.value)} 
                  placeholder="e.g. ₹2,200 - ₹4,000"
                />
                <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                  Accepts single price or range (e.g. ₹2,200 - ₹4,000).
                </small>
              </div>
            </div>

            {/* Primary Phone (Mobile or Landline with STD code) */}
            <div className="admin-form-group">
              <label>Primary Phone (Mobile or Landline with STD code) *</label>
              <input 
                type="tel" 
                className="admin-form-input" 
                required 
                value={phone} 
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError(null);
                  if (phoneWarning) {
                    setPhoneWarning(null);
                    setDuplicateConfirmed(false);
                  }
                }} 
                placeholder="e.g. 9443311223 or 04175-228300"
                style={phoneError ? { borderColor: '#DC2626' } : {}}
              />
              <small style={{ fontSize: '0.75rem', color: phoneError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                {phoneError || 'Required: 10-digit mobile (stored +91XXXXXXXXXX) or landline with STD code (e.g. 04175-228300, stored +914175228300)'}
              </small>
            </div>

            {/* Secondary Phone & WhatsApp Number */}
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Secondary Phone (Optional)</label>
                <input 
                  type="tel" 
                  className="admin-form-input" 
                  value={secondaryPhone} 
                  onChange={(e) => {
                    setSecondaryPhone(e.target.value);
                    if (secondaryPhoneError) setSecondaryPhoneError(null);
                  }} 
                  placeholder="e.g. 04175-228300 or 9840155678"
                  style={secondaryPhoneError ? { borderColor: '#DC2626' } : {}}
                />
                <small style={{ fontSize: '0.75rem', color: secondaryPhoneError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                  {secondaryPhoneError || 'Optional: Additional mobile or landline with STD code'}
                </small>
              </div>

              <div className="admin-form-group">
                <label>WhatsApp Number (Optional - Mobile only)</label>
                <input 
                  type="tel" 
                  className="admin-form-input" 
                  value={whatsappNumber} 
                  onChange={(e) => {
                    setWhatsappNumber(e.target.value);
                    if (whatsappError) setWhatsappError(null);
                  }} 
                  placeholder="e.g. 9443311223 (leave empty if none)"
                  style={whatsappError ? { borderColor: '#DC2626' } : {}}
                />
                <small style={{ fontSize: '0.75rem', color: whatsappError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                  {whatsappError || 'Optional: 10-digit mobile starting with 6-9. Hidden if none.'}
                </small>
              </div>
            </div>

            {/* Duplicate Phone Warning Box */}
            {phoneWarning && (
              <div style={{
                backgroundColor: '#FFFBEB',
                border: '1px solid #FCD34D',
                borderRadius: '8px',
                padding: '0.85rem 1rem',
                marginTop: '0.5rem',
                marginBottom: '1rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#92400E', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    <line x1="12" y1="9" x2="12" y2="13"></line>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                  <span>Duplicate Phone Warning</span>
                </div>
                <p style={{ margin: '0 0 0.6rem 0', fontSize: '0.8125rem', color: '#78350F', lineHeight: 1.5 }}>
                  {phoneWarning}
                </p>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: '#92400E' }}>
                  <input 
                    type="checkbox" 
                    checked={duplicateConfirmed} 
                    onChange={(e) => setDuplicateConfirmed(e.target.checked)} 
                    style={{ width: '16px', height: '16px', accentColor: '#D97706' }}
                  />
                  <span>I confirmed this number is correct</span>
                </label>
              </div>
            )}

            {/* Public Business Address (Privacy safe) */}
            <div className="admin-form-group">
              <label>Public Business Address / Landmark *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={address} 
                onChange={(e) => setAddress(e.target.value)} 
                placeholder="e.g. Near East Gopuram Entrance, Big Street, Tiruvannamalai 606601"
              />
              <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                Public business address or street landmark only. Do NOT enter private home addresses.
              </small>
            </div>

            {/* Short Description */}
            <div className="admin-form-group">
              <label>Short Description (Card Highlight)</label>
              <input 
                type="text" 
                className="admin-form-input" 
                value={shortDescription} 
                onChange={(e) => setShortDescription(e.target.value)} 
                placeholder="e.g. Serene ashram-style stay 200m from Ramanasramam with courtyard meditation garden."
              />
              <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                Brief 1-2 sentence overview shown in directory cards and search snippets.
              </small>
            </div>

            {/* Detailed Description */}
            <div className="admin-form-group">
              <label>Detailed Description *</label>
              <textarea 
                className="admin-form-textarea" 
                rows={3} 
                required 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Key highlights, pilgrim amenities, sattvic food options, distance to temple..."
              />
            </div>

            {/* Target Hub Zones (Multi-select) */}
            <div className="admin-form-group">
              <label>Target Hub Zones (Multi-select)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.35rem' }}>
                {ALL_AVAILABLE_ZONES.map(z => {
                  const isSelected = selectedZones.includes(z.id);
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setSelectedZones(selectedZones.filter(id => id !== z.id));
                        } else {
                          setSelectedZones([...selectedZones, z.id]);
                        }
                      }}
                      style={{
                        padding: '0.35rem 0.65rem',
                        borderRadius: '16px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        border: isSelected ? '1px solid var(--saffron-500, #F97316)' : '1px solid #CBD5E1',
                        backgroundColor: isSelected ? 'rgba(249, 115, 22, 0.1)' : '#FFFFFF',
                        color: isSelected ? 'var(--saffron-700, #C2410C)' : '#475569',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {isSelected && <span>✓</span>}
                      <span>{z.label}</span>
                    </button>
                  );
                })}
              </div>
              <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                Select matching landing hub pages where this listing should appear.
              </small>
            </div>

            {/* Google Maps link & Amenities */}
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Google Maps Link (Optional)</label>
                <input 
                  type="url" 
                  className="admin-form-input" 
                  value={googleMapsUrl} 
                  onChange={(e) => setGoogleMapsUrl(e.target.value)} 
                  placeholder="https://maps.google.com/?q=..."
                />
                <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                  Direct Google Maps profile or pin URL
                </small>
              </div>

              <div className="admin-form-group">
                <label>Amenities (comma separated)</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  value={amenitiesInput} 
                  onChange={(e) => setAmenitiesInput(e.target.value)} 
                  placeholder="e.g. AC, Free Wi-Fi, Sattvic Dining, Hot Water, Parking"
                />
                <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                  Comma-separated list of amenities
                </small>
              </div>
            </div>

            {/* Verified by TVM Yatri toggle (default off) */}
            <div className="admin-form-group" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1.25rem', padding: '0.75rem 1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              <input 
                type="checkbox" 
                id="listing-verified-toggle"
                checked={verified} 
                onChange={(e) => setVerified(e.target.checked)} 
                style={{ width: '18px', height: '18px', accentColor: 'var(--saffron-500, #F97316)', cursor: 'pointer' }}
              />
              <label htmlFor="listing-verified-toggle" style={{ margin: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--admin-navy-900)' }}>
                  Verified by TVM Yatri
                </span>
                <span style={{ fontSize: '0.75rem', color: verified ? '#16A34A' : 'var(--admin-text-muted)' }}>
                  {verified ? '✓ Badged as verified partner property' : 'Toggle on to grant verified partner trust badge (default: off)'}
                </span>
              </label>
            </div>

            {/* Photo URL, Upload & Sample Picker */}
            <div className="admin-form-group">
              <label>Listing Photo (Upload file, paste URL, or pick sample)</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  value={image} 
                  onChange={(e) => setImage(e.target.value)} 
                  placeholder="/assets/images/stay-resort.webp or https://..."
                  style={{ flex: 1 }}
                />
                <label 
                  className="btn-admin-action btn-admin-secondary" 
                  style={{ 
                    cursor: 'pointer', 
                    margin: 0, 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '0.35rem',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="17 8 12 3 7 8"></polyline>
                    <line x1="12" y1="3" x2="12" y2="15"></line>
                  </svg>
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>

              {/* Preview image */}
              {image && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <img 
                    src={image} 
                    alt="Listing preview" 
                    style={{ width: '80px', height: '54px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #CBD5E1' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/assets/images/stay-resort.webp';
                    }}
                  />
                  <small style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                    Current image preview. Accepts WebP, JPG, PNG under 5MB.
                  </small>
                </div>
              )}

              <div className="sample-image-picker">
                {sampleImages.map((imgSrc, idx) => (
                  <img 
                    key={idx} 
                    src={imgSrc} 
                    alt="sample" 
                    className={`sample-image-thumb ${image === imgSrc ? 'selected' : ''}`}
                    onClick={() => setImage(imgSrc)}
                  />
                ))}
              </div>
            </div>

          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-admin-action btn-admin-primary">
              {item ? 'Save Changes' : 'Create Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ViewListingModal({ 
  item, 
  onClose, 
  onEdit 
}: { 
  item: ListingItem; 
  onClose: () => void; 
  onEdit: (item: ListingItem) => void;
}) {
  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: '620px' }} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">Listing Details</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="admin-modal-body">
          <div style={{ height: '220px', borderRadius: '8px', overflow: 'hidden', marginBottom: '1.25rem' }}>
            <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--admin-navy-900)', margin: 0 }}>
                {item.name}
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
                <span className="stay-category-badge">{item.category}</span>
                <span style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: item.status === 'Active' ? '#DCFCE7' : item.status === 'Pending' ? '#FEF3C7' : '#FEE2E2',
                  color: item.status === 'Active' ? '#166534' : item.status === 'Pending' ? '#92400E' : '#991B1B'
                }}>
                  {item.status}
                </span>
                {item.verified && (
                  <span style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    ✓ Verified by TVM Yatri
                  </span>
                )}
              </div>
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--admin-navy-900)' }}>
              {item.price}
            </div>
          </div>

          <div className="view-listing-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '1rem 0' }}>
            <div className="view-listing-info-item">
              <label>Location Area</label>
              <span>📍 {item.location}</span>
            </div>
            <div className="view-listing-info-item">
              <label>Primary Phone</label>
              <a 
                href={buildTelLink(item.phone || item.contactNumber)} 
                style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'none' }}
                title={`Call ${item.name}`}
              >
                📞 {formatPhoneDisplay(item.phone || item.contactNumber)}
              </a>
            </div>
            {item.secondaryPhone && (
              <div className="view-listing-info-item">
                <label>Secondary Phone</label>
                <a 
                  href={buildTelLink(item.secondaryPhone)} 
                  style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'none' }}
                  title={`Call secondary phone`}
                >
                  📞 {formatPhoneDisplay(item.secondaryPhone)}
                </a>
              </div>
            )}
            {item.whatsappNumber && (
              <div className="view-listing-info-item">
                <label>WhatsApp Number</label>
                <a 
                  href={buildWhatsAppLink(item.whatsappNumber, item.name)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: '#15803D', fontWeight: 700, textDecoration: 'none' }}
                  title={`WhatsApp message for ${item.name}`}
                >
                  💬 {formatPhoneDisplay(item.whatsappNumber)}
                </a>
              </div>
            )}
            <div className="view-listing-info-item">
              <label>Indicative Tariff / night</label>
              <span style={{ fontWeight: 700 }}>{item.price}</span>
            </div>
            {item.googleMapsUrl && (
              <div className="view-listing-info-item">
                <label>Google Maps</label>
                <a 
                  href={item.googleMapsUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  style={{ color: '#0284C7', fontWeight: 600, textDecoration: 'none' }}
                >
                  🗺️ View on Maps
                </a>
              </div>
            )}
            <div className="view-listing-info-item" style={{ gridColumn: 'span 2' }}>
              <label>Public Business Address</label>
              <span>{item.address}</span>
            </div>
            {item.shortDescription && (
              <div className="view-listing-info-item" style={{ gridColumn: 'span 2' }}>
                <label>Short Description</label>
                <span style={{ color: '#475569' }}>{item.shortDescription}</span>
              </div>
            )}
            {item.amenities && item.amenities.length > 0 && (
              <div className="view-listing-info-item" style={{ gridColumn: 'span 2' }}>
                <label>Amenities</label>
                <span>{item.amenities.join(', ')}</span>
              </div>
            )}
            {item.zones && item.zones.length > 0 && (
              <div className="view-listing-info-item" style={{ gridColumn: 'span 2' }}>
                <label>Assigned Zones</label>
                <span>{item.zones.join(', ')}</span>
              </div>
            )}
          </div>

          <div style={{ marginTop: '0.75rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--admin-text-muted)' }}>
              Detailed Description:
            </label>
            <p style={{ fontSize: '0.875rem', color: 'var(--admin-text-main)', lineHeight: '1.6', marginTop: '0.25rem' }}>
              {item.description}
            </p>
          </div>
        </div>
        <div className="admin-modal-footer">
          <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-admin-action btn-admin-primary" onClick={() => onEdit(item)}>
            Edit Listing
          </button>
        </div>
      </div>
    </div>
  );
}

function StayFormModal({ item, onClose, onSave }: { item: StayItem | null; onClose: () => void; onSave: (stay: any) => void }) {
  const { stays } = usePortalContext();
  const [name, setName] = useState(item?.name || '');
  const [slug, setSlug] = useState(item?.slug || (item?.name ? slugify(item.name) : ''));
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(Boolean(item));
  const [slugError, setSlugError] = useState<string | null>(null);

  const [category, setCategory] = useState(item?.category || 'Boutique Hotel');
  const [categoryType, setCategoryType] = useState<StayItem['categoryType']>(item?.categoryType || 'temple');
  const [locality, setLocality] = useState(item?.locality || 'Tiruvannamalai Town');
  const [distance, setDistance] = useState(item?.distance || '1.0 km to Temple');
  const [price, setPrice] = useState(item?.price || '₹2,500');
  const [verified, setVerified] = useState(item ? item.verified : true);
  const [amenities, setAmenities] = useState(item?.amenities.join(', ') || 'Wi-Fi, AC, Hot Water, Veg Dining');
  const [description, setDescription] = useState(item?.description || 'Comfortable stay with spiritual ambiance in Tiruvannamalai.');
  const [status, setStatus] = useState<StayItem['status']>(item?.status || 'Active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSlugError(null);

    const finalSlug = slugify(slug || name);
    if (!finalSlug || !isValidSlug(finalSlug)) {
      setSlugError('Please enter a valid URL slug (lowercase letters, numbers, hyphens only).');
      return;
    }

    const isDuplicate = stays.some(s => s.id !== item?.id && s.slug === finalSlug);
    if (isDuplicate) {
      setSlugError('This URL slug is already taken by another stay.');
      return;
    }

    onSave({
      slug: finalSlug,
      name: name.trim(),
      category: category.trim(),
      categoryType,
      locality: locality.trim(),
      distance: distance.trim(),
      price: price.trim(),
      image: item?.image || '/assets/images/stay-resort.webp',
      verified,
      amenities: amenities.split(',').map(a => a.trim()).filter(Boolean),
      description: description.trim(),
      status
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">{item ? 'Edit Stay' : 'Add New Stay'}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-group">
              <label>Property Name</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={name} 
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!item && !isSlugManuallyEdited) {
                    setSlug(slugify(val));
                  }
                }} 
              />
            </div>
            <div className="admin-form-group">
              <label>URL Slug (Permanent page URL: /hotels/{slug || '...'}) *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={slug} 
                onChange={(e) => {
                  setIsSlugManuallyEdited(true);
                  setSlug(slugify(e.target.value));
                  if (slugError) setSlugError(null);
                }} 
                style={slugError ? { borderColor: '#DC2626' } : {}}
              />
              <small style={{ fontSize: '0.75rem', color: slugError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                {slugError || 'Lowercase letters, numbers, hyphens only. Generated once.'}
              </small>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Category Label</label>
                <input type="text" className="admin-form-input" required value={category} onChange={(e) => setCategory(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Filter Group</label>
                <select className="admin-form-select" value={categoryType} onChange={(e) => setCategoryType(e.target.value as StayItem['categoryType'])}>
                  <option value="temple">Near Temple</option>
                  <option value="resort">Eco-Resort</option>
                  <option value="ashram">Spiritual Ashram</option>
                  <option value="girivalam">On Girivalam Path</option>
                </select>
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Locality</label>
                <input type="text" className="admin-form-input" required value={locality} onChange={(e) => setLocality(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Tariff From</label>
                <input type="text" className="admin-form-input" required value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Distance to Temple / Girivalam</label>
                <input type="text" className="admin-form-input" required value={distance} onChange={(e) => setDistance(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Status</label>
                <select className="admin-form-select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                  <option value="Active">Active (Shown Publicly)</option>
                  <option value="Inactive">Inactive (Hidden Publicly)</option>
                </select>
              </div>
            </div>
            <div className="admin-form-group">
              <label>Amenities (comma separated)</label>
              <input type="text" className="admin-form-input" value={amenities} onChange={(e) => setAmenities(e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginTop: '0.25rem' }}>
                <input 
                  type="checkbox" 
                  checked={verified} 
                  onChange={(e) => setVerified(e.target.checked)} 
                />
                Verified Stay (Displays trusted badge on public website)
              </label>
            </div>
            <div className="admin-form-group">
              <label>Description</label>
              <textarea className="admin-form-textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">{item ? 'Save' : 'Add'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CabFormModal({ item, onClose, onSave }: { item: CabRoute | null; onClose: () => void; onSave: (cab: any) => void }) {
  const { cabs } = usePortalContext();
  const [title, setTitle] = useState(item?.title || '');
  const [slug, setSlug] = useState(item?.slug || (item?.title ? slugify(item.title) : ''));
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(Boolean(item));
  const [slugError, setSlugError] = useState<string | null>(null);

  const [pickup, setPickup] = useState(item?.pickup || '');
  const [distance, setDistance] = useState(item?.distance || '180 km');
  const [duration, setDuration] = useState(item?.duration || '3.5 Hours');
  const [highway, setHighway] = useState(item?.highway || 'via NH 38 & NH 77');
  const [highlight, setHighlight] = useState(item?.highlight || 'Door-to-door direct terminal pickup with name-board');
  const [fareEst, setFareEst] = useState(item?.fareEst || 'From ₹3,500');
  const [badge, setBadge] = useState(item?.badge || 'Popular Route');
  const [vehicles, setVehicles] = useState(item?.vehicleTypes ? item.vehicleTypes.join(', ') : 'Sedan (Dzire), Ertiga, Innova Crysta');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSlugError(null);

    const finalSlug = slugify(slug || title);
    if (!finalSlug || !isValidSlug(finalSlug)) {
      setSlugError('Please enter a valid URL slug (lowercase letters, numbers, hyphens only).');
      return;
    }

    const isDuplicate = cabs.some(c => c.id !== item?.id && c.slug === finalSlug);
    if (isDuplicate) {
      setSlugError('This URL slug is already taken by another cab route.');
      return;
    }

    onSave({
      slug: finalSlug,
      title: title.trim(),
      pickup: pickup.trim(),
      distance: distance.trim(),
      duration: duration.trim(),
      highway: highway.trim(),
      highlight: highlight.trim(),
      badge: badge.trim(),
      fareEst: fareEst.trim(),
      image: item?.image || '/assets/images/cab-travel.webp',
      vehicleTypes: vehicles.split(',').map(v => v.trim()).filter(Boolean)
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: '580px' }} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">{item ? 'Edit Cab Route' : 'Add New Cab Route'}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-group">
              <label>Route Title</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                placeholder="e.g. Chennai Airport to Tiruvannamalai" 
                value={title} 
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  if (!item && !isSlugManuallyEdited) {
                    setSlug(slugify(val));
                  }
                }} 
              />
            </div>
            <div className="admin-form-group">
              <label>URL Slug (Permanent page URL: /travels/{slug || '...'}) *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                value={slug} 
                onChange={(e) => {
                  setIsSlugManuallyEdited(true);
                  setSlug(slugify(e.target.value));
                  if (slugError) setSlugError(null);
                }} 
                style={slugError ? { borderColor: '#DC2626' } : {}}
              />
              <small style={{ fontSize: '0.75rem', color: slugError ? '#DC2626' : 'var(--admin-text-muted)' }}>
                {slugError || 'Lowercase letters, numbers, hyphens only. Generated once.'}
              </small>
            </div>
            <div className="admin-form-group">
              <label>Pickup Location</label>
              <input type="text" className="admin-form-input" required placeholder="e.g. Chennai Airport (MAA) Terminals" value={pickup} onChange={(e) => setPickup(e.target.value)} />
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Distance</label>
                <input type="text" className="admin-form-input" required placeholder="e.g. 185 km" value={distance} onChange={(e) => setDistance(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Estimated Duration</label>
                <input type="text" className="admin-form-input" required placeholder="e.g. 3.5 - 4 Hours" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Highway / Route Details</label>
                <input type="text" className="admin-form-input" required placeholder="e.g. via NH 38 & NH 77" value={highway} onChange={(e) => setHighway(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Estimated One-Way Fare</label>
                <input type="text" className="admin-form-input" required placeholder="e.g. From ₹3,500" value={fareEst} onChange={(e) => setFareEst(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-group">
              <label>Available Vehicles (comma separated)</label>
              <input type="text" className="admin-form-input" placeholder="e.g. Sedan (Dzire), Ertiga, Innova Crysta" value={vehicles} onChange={(e) => setVehicles(e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Route Highlights & Perks</label>
              <input type="text" className="admin-form-input" placeholder="e.g. Door-to-door direct terminal pickup with name-board" value={highlight} onChange={(e) => setHighlight(e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Badge / Tag</label>
              <input type="text" className="admin-form-input" placeholder="e.g. Popular Route" value={badge} onChange={(e) => setBadge(e.target.value)} />
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">{item ? 'Save Route Changes' : 'Create Cab Route'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EventFormModal({ item, onClose, onSave }: { item: PournamiDate | null; onClose: () => void; onSave: (event: any) => void }) {
  const [name, setName] = useState(item?.name || '');
  const [month, setMonth] = useState(item?.month || 'Nov');
  const [day, setDay] = useState(item?.day || '23');
  const [tamilMonth, setTamilMonth] = useState(item?.tamilMonth || '');
  const [tithiStart, setTithiStart] = useState(item?.tithiStart || '');
  const [tithiEnd, setTithiEnd] = useState(item?.tithiEnd || '');
  const [isFeatured, setIsFeatured] = useState(item?.isFeatured || false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      month: month.trim(),
      day: day.trim(),
      tamilMonth: tamilMonth.trim(),
      tithiStart: tithiStart.trim(),
      tithiEnd: tithiEnd.trim(),
      isFeatured
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">{item ? 'Edit Pournami Date' : 'Add Pournami Date'}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-group">
              <label>Occasion Name</label>
              <input type="text" className="admin-form-input" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Month (e.g. Nov)</label>
                <input type="text" className="admin-form-input" required value={month} onChange={(e) => setMonth(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Day (e.g. 23)</label>
                <input type="text" className="admin-form-input" required value={day} onChange={(e) => setDay(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-group">
              <label>Tamil Month / Festival Note</label>
              <input type="text" className="admin-form-input" value={tamilMonth} onChange={(e) => setTamilMonth(e.target.value)} />
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Tithi Start</label>
                <input type="text" className="admin-form-input" required value={tithiStart} onChange={(e) => setTithiStart(e.target.value)} />
              </div>
              <div className="admin-form-group">
                <label>Tithi End</label>
                <input type="text" className="admin-form-input" required value={tithiEnd} onChange={(e) => setTithiEnd(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
                Feature as Grand Festival (e.g. Karthigai Deepam)
              </label>
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">{item ? 'Save' : 'Add'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function LingamFormModal({ item, onClose, onSave }: { item: AshtaLingamItem | null; onClose: () => void; onSave: (lingam: any) => void }) {
  const [description, setDescription] = useState(item?.description || '');
  const [distance, setDistance] = useState(item?.distance || '');
  const [governingText, setGoverningText] = useState(item?.governingText || '');

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      description: description.trim(),
      distance: distance.trim(),
      governingText: governingText.trim()
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">Edit Shrine: {item.name}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Cardinal Direction</label>
                <input type="text" className="admin-form-input" disabled value={`${item.direction} (${item.tamilDirection})`} />
              </div>
              <div className="admin-form-group">
                <label>Distance along Path</label>
                <input type="text" className="admin-form-input" required value={distance} onChange={(e) => setDistance(e.target.value)} />
              </div>
            </div>
            <div className="admin-form-group">
              <label>Governing Zodiac Signs</label>
              <input type="text" className="admin-form-input" required value={governingText} onChange={(e) => setGoverningText(e.target.value)} />
            </div>
            <div className="admin-form-group">
              <label>Spiritual Description & Significance</label>
              <textarea className="admin-form-textarea" rows={4} required value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ImageFormModal({ onClose, onSave }: { onClose: () => void; onSave: (img: any) => void }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('/assets/images/');
  const [category, setCategory] = useState<ImageItem['category']>('Stays');
  const [size, setSize] = useState('850 KB');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    onSave({
      title: title.trim(),
      url: url.trim(),
      category,
      size: size.trim()
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">Add Image to Media Library</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-group">
              <label>Image Caption / Title *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                placeholder="e.g. Temple View Room at Sunset"
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Category Folder *</label>
                <select 
                  className="admin-form-select" 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value as any)}
                >
                  <option value="Stays">Stays & Hotels</option>
                  <option value="Cabs">Cabs & Taxis</option>
                  <option value="Girivalam">Girivalam</option>
                  <option value="Lingams">Lingams</option>
                  <option value="Festivals">Festivals</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label>Estimated Size</label>
                <input 
                  type="text" 
                  className="admin-form-input" 
                  value={size} 
                  onChange={(e) => setSize(e.target.value)} 
                />
              </div>
            </div>
            <div className="admin-form-group">
              <label>Asset URL / Path *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                placeholder="/assets/images/..."
                value={url} 
                onChange={(e) => setUrl(e.target.value)} 
              />
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">Add Image</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FaqFormModal({ 
  item, 
  onClose, 
  onSave 
}: { 
  item: FaqItem | null; 
  onClose: () => void; 
  onSave: (faq: FaqItem) => void;
}) {
  const [question, setQuestion] = useState(item?.question || '');
  const [answer, setAnswer] = useState(item?.answer || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    onSave({
      question: question.trim(),
      answer: answer.trim()
    });
  };

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 className="admin-modal-title">{item ? 'Edit FAQ Item' : 'Add New FAQ Item'}</h3>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="admin-modal-body">
            <div className="admin-form-group">
              <label>Question *</label>
              <input 
                type="text" 
                className="admin-form-input" 
                required 
                placeholder="e.g. How can pilgrims reach Tiruvannamalai from Chennai Airport?"
                value={question} 
                onChange={(e) => setQuestion(e.target.value)} 
              />
            </div>
            <div className="admin-form-group">
              <label>Answer *</label>
              <textarea 
                className="admin-form-textarea" 
                rows={4}
                required 
                placeholder="Provide clear guidance for devotees..."
                value={answer} 
                onChange={(e) => setAnswer(e.target.value)} 
              />
            </div>
          </div>
          <div className="admin-modal-footer">
            <button type="button" className="btn-admin-action btn-admin-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-admin-action btn-admin-primary">{item ? 'Save' : 'Add FAQ'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
