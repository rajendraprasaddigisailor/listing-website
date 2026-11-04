import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ThemeSettings } from '../types';
import { 
  DEFAULT_THEME, 
  applyThemeToDocument, 
  isValidHex, 
  normalizeHex 
} from '../utils/themeUtils';
import { getFirestoreTheme, saveFirestoreTheme } from '../services/firebaseService';

interface ThemeContextType {
  theme: ThemeSettings;
  isLoading: boolean;
  saveTheme: (newTheme: ThemeSettings, userEmail?: string) => Promise<void>;
  previewTheme: (previewTheme: ThemeSettings) => void;
  revertTheme: () => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const LOCAL_STORAGE_THEME_KEY = 'tiruvannamalai_portal_theme_v1';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Initialize strictly from hardcoded DEFAULT_THEME for identical SSR/CSR initial render
  const [theme, setTheme] = useState<ThemeSettings>(DEFAULT_THEME);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Apply active theme to document root CSS variables immediately
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // 2. Read local cache and fetch authoritative theme from Firestore on client mount
  useEffect(() => {
    let isMounted = true;

    // Load cached theme from localStorage after mount
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_THEME_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (isValidHex(parsed.primaryColor) && isValidHex(parsed.accentColor) && isValidHex(parsed.backgroundColor)) {
          const cachedTheme: ThemeSettings = {
            presetId: parsed.presetId || 'custom',
            primaryColor: normalizeHex(parsed.primaryColor),
            accentColor: normalizeHex(parsed.accentColor),
            backgroundColor: normalizeHex(parsed.backgroundColor),
            updatedAt: parsed.updatedAt,
            updatedBy: parsed.updatedBy
          };
          if (isMounted) {
            setTheme(cachedTheme);
            applyThemeToDocument(cachedTheme);
          }
        }
      }
    } catch {
      // Ignore localStorage read errors
    }

    async function loadAuthoritativeTheme() {
      try {
        const firestoreTheme = await getFirestoreTheme();
        if (isMounted && firestoreTheme) {
          setTheme(firestoreTheme);
          applyThemeToDocument(firestoreTheme);
          try {
            localStorage.setItem(LOCAL_STORAGE_THEME_KEY, JSON.stringify(firestoreTheme));
          } catch {
            // ignore localStorage quota errors
          }
        }
      } catch (err) {
        console.warn('Could not load theme from Firestore; keeping current theme.', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAuthoritativeTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  // Save changes to Firestore and update global state
  const saveTheme = useCallback(async (newTheme: ThemeSettings, userEmail?: string) => {
    if (!isValidHex(newTheme.primaryColor) || !isValidHex(newTheme.accentColor) || !isValidHex(newTheme.backgroundColor)) {
      throw new Error('Please ensure all three theme colors are valid 6-digit hex values.');
    }

    const normalizedTheme: ThemeSettings = {
      presetId: newTheme.presetId,
      primaryColor: normalizeHex(newTheme.primaryColor),
      accentColor: normalizeHex(newTheme.accentColor),
      backgroundColor: normalizeHex(newTheme.backgroundColor),
      updatedBy: userEmail
    };

    // Persist to Cloud Firestore
    await saveFirestoreTheme(normalizedTheme, userEmail);

    // Update state and document
    setTheme(normalizedTheme);
    applyThemeToDocument(normalizedTheme);

    try {
      localStorage.setItem(LOCAL_STORAGE_THEME_KEY, JSON.stringify(normalizedTheme));
    } catch {
      // ignore
    }
  }, []);

  // Preview temporarily in document without saving to Firestore
  const previewTheme = useCallback((tempTheme: ThemeSettings) => {
    if (isValidHex(tempTheme.primaryColor) && isValidHex(tempTheme.accentColor) && isValidHex(tempTheme.backgroundColor)) {
      applyThemeToDocument(tempTheme);
    }
  }, []);

  // Revert preview back to saved theme
  const revertTheme = useCallback(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Reset local state to default preset
  const resetTheme = useCallback(() => {
    applyThemeToDocument(DEFAULT_THEME);
  }, []);

  return (
    <ThemeContext.Provider value={{
      theme,
      isLoading,
      saveTheme,
      previewTheme,
      revertTheme,
      resetTheme
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
