import React, { useState, useEffect, useMemo } from 'react';
import { 
  PREDEFINED_PRESETS, 
  DEFAULT_THEME, 
  isValidHex, 
  normalizeHex, 
  getContrastRatio, 
  deriveThemeTokens,
  type ThemeSettings, 
  type ThemePresetId 
} from '../utils/themeUtils';
import { useTheme } from '../context/ThemeContext';

interface ThemeSettingsViewProps {
  onNotify?: (msg: string) => void;
  userEmail?: string;
}

export const ThemeSettingsView: React.FC<ThemeSettingsViewProps> = ({ onNotify, userEmail }) => {
  const { theme: savedTheme, saveTheme, previewTheme, revertTheme } = useTheme();

  // Local draft state for editor
  const [draftPresetId, setDraftPresetId] = useState<ThemePresetId>(savedTheme.presetId || 'temple-green');
  const [draftPrimary, setDraftPrimary] = useState<string>(savedTheme.primaryColor || DEFAULT_THEME.primaryColor);
  const [draftAccent, setDraftAccent] = useState<string>(savedTheme.accentColor || DEFAULT_THEME.accentColor);
  const [draftBackground, setDraftBackground] = useState<string>(savedTheme.backgroundColor || DEFAULT_THEME.backgroundColor);

  // Status and feedback states
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);

  // Sync draft whenever savedTheme changes from outside
  useEffect(() => {
    setDraftPresetId(savedTheme.presetId);
    setDraftPrimary(savedTheme.primaryColor);
    setDraftAccent(savedTheme.accentColor);
    setDraftBackground(savedTheme.backgroundColor);
  }, [savedTheme]);

  // Validation
  const isPrimaryValid = useMemo(() => isValidHex(draftPrimary), [draftPrimary]);
  const isAccentValid = useMemo(() => isValidHex(draftAccent), [draftAccent]);
  const isBackgroundValid = useMemo(() => isValidHex(draftBackground), [draftBackground]);
  const isFormValid = isPrimaryValid && isAccentValid && isBackgroundValid;

  // Unsaved changes detection
  const hasUnsavedChanges = useMemo(() => {
    return (
      normalizeHex(draftPrimary) !== normalizeHex(savedTheme.primaryColor) ||
      normalizeHex(draftAccent) !== normalizeHex(savedTheme.accentColor) ||
      normalizeHex(draftBackground) !== normalizeHex(savedTheme.backgroundColor) ||
      draftPresetId !== savedTheme.presetId
    );
  }, [draftPrimary, draftAccent, draftBackground, draftPresetId, savedTheme]);

  // Live preview update
  useEffect(() => {
    if (isFormValid) {
      previewTheme({
        presetId: draftPresetId,
        primaryColor: normalizeHex(draftPrimary),
        accentColor: normalizeHex(draftAccent),
        backgroundColor: normalizeHex(draftBackground)
      });
    }
  }, [draftPrimary, draftAccent, draftBackground, draftPresetId, isFormValid, previewTheme]);

  // Handle Preset Selection
  const handleSelectPreset = (presetId: ThemePresetId) => {
    const preset = PREDEFINED_PRESETS.find(p => p.id === presetId);
    if (!preset) return;

    setDraftPresetId(preset.id);
    setDraftPrimary(preset.primaryColor);
    setDraftAccent(preset.accentColor);
    setDraftBackground(preset.backgroundColor);
    setSaveError(null);
  };

  // Handle Custom Color Input
  const handleColorChange = (role: 'primary' | 'accent' | 'background', rawValue: string) => {
    let val = rawValue.trim();
    if (val.length > 0 && !val.startsWith('#') && /^[0-9A-Fa-f]{1,6}$/.test(val)) {
      val = `#${val}`;
    }

    if (role === 'primary') setDraftPrimary(val);
    if (role === 'accent') setDraftAccent(val);
    if (role === 'background') setDraftBackground(val);

    // Check if new colors match any known preset; if not, mark as custom
    const nextPrimary = role === 'primary' ? val : draftPrimary;
    const nextAccent = role === 'accent' ? val : draftAccent;
    const nextBg = role === 'background' ? val : draftBackground;

    const matchedPreset = PREDEFINED_PRESETS.find(p => 
      p.primaryColor.toUpperCase() === normalizeHex(nextPrimary) &&
      p.accentColor.toUpperCase() === normalizeHex(nextAccent) &&
      p.backgroundColor.toUpperCase() === normalizeHex(nextBg)
    );

    setDraftPresetId(matchedPreset ? matchedPreset.id : 'custom');
    setSaveError(null);
  };

  // Contrast evaluations
  const previewTokens = useMemo(() => {
    const primary = isPrimaryValid ? normalizeHex(draftPrimary) : DEFAULT_THEME.primaryColor;
    const accent = isAccentValid ? normalizeHex(draftAccent) : DEFAULT_THEME.accentColor;
    const bg = isBackgroundValid ? normalizeHex(draftBackground) : DEFAULT_THEME.backgroundColor;
    return deriveThemeTokens({
      presetId: draftPresetId,
      primaryColor: primary,
      accentColor: accent,
      backgroundColor: bg
    });
  }, [draftPrimary, draftAccent, draftBackground, draftPresetId, isPrimaryValid, isAccentValid, isBackgroundValid]);

  const primaryOnBgContrast = useMemo(() => {
    return isPrimaryValid && isBackgroundValid 
      ? getContrastRatio(draftPrimary, draftBackground) 
      : 1;
  }, [draftPrimary, draftBackground, isPrimaryValid, isBackgroundValid]);

  const accentOnBgContrast = useMemo(() => {
    return isAccentValid && isBackgroundValid 
      ? getContrastRatio(draftAccent, draftBackground) 
      : 1;
  }, [draftAccent, draftBackground, isAccentValid, isBackgroundValid]);

  const textOnSurfaceContrast = useMemo(() => {
    return getContrastRatio(previewTokens.surfaceColor, previewTokens.textColor);
  }, [previewTokens]);

  // Save changes to Cloud Firestore
  const handleSaveChanges = async () => {
    if (!isFormValid) {
      setSaveError('Please correct invalid color formats before saving.');
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      const updatedTheme: ThemeSettings = {
        presetId: draftPresetId,
        primaryColor: normalizeHex(draftPrimary),
        accentColor: normalizeHex(draftAccent),
        backgroundColor: normalizeHex(draftBackground)
      };

      await saveTheme(updatedTheme, userEmail);
      setSaveSuccess(true);
      if (onNotify) {
        onNotify('Theme settings saved and applied to live portal!');
      }
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err: any) {
      console.error('Failed to save theme to Firestore:', err);
      setSaveError(err?.message || 'Could not save theme settings. Check admin permissions.');
      if (onNotify) {
        onNotify(`Error: ${err?.message || 'Permission denied.'}`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel unsaved edits
  const handleCancel = () => {
    setDraftPresetId(savedTheme.presetId);
    setDraftPrimary(savedTheme.primaryColor);
    setDraftAccent(savedTheme.accentColor);
    setDraftBackground(savedTheme.backgroundColor);
    revertTheme();
    setSaveError(null);
    if (onNotify) {
      onNotify('Unsaved theme edits discarded.');
    }
  };

  // Reset to default Temple Green
  const handleResetToDefault = () => {
    setDraftPresetId(DEFAULT_THEME.presetId);
    setDraftPrimary(DEFAULT_THEME.primaryColor);
    setDraftAccent(DEFAULT_THEME.accentColor);
    setDraftBackground(DEFAULT_THEME.backgroundColor);
    setConfirmResetOpen(false);
    setSaveError(null);
    if (onNotify) {
      onNotify('Restored default Temple Green palette. Click "Save Changes" to publish.');
    }
  };

  return (
    <div className="view-content-wrapper theme-settings-view">
      
      {/* Page Header */}
      <div className="admin-page-header">
        <div className="page-header-text">
          <h1 className="page-header-title">Theme Settings & Appearance</h1>
          <p className="page-header-subtitle">
            Customize the public website's color palette with sacred Tiruvannamalai presets or bespoke brand colors.
          </p>
        </div>

        {/* Global Save Actions in Header */}
        <div className="page-header-actions">
          <button 
            type="button" 
            className="btn-admin-action btn-admin-secondary"
            onClick={handleCancel}
            disabled={!hasUnsavedChanges || isSaving}
            title="Discard current unsaved color changes"
          >
            Cancel
          </button>
          
          <button 
            type="button" 
            className="btn-admin-action"
            style={{ backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #CBD5E1' }}
            onClick={() => setConfirmResetOpen(true)}
            disabled={isSaving}
            title="Restore default Temple Green palette"
          >
            Reset to Default
          </button>

          <button 
            type="button" 
            className="btn-admin-action btn-admin-primary"
            onClick={handleSaveChanges}
            disabled={!isFormValid || !hasUnsavedChanges || isSaving}
            style={{ minWidth: '150px' }}
          >
            {isSaving ? (
              <>
                <span className="admin-spinner-inline" style={{ width: '14px', height: '14px', marginRight: '6px' }}></span>
                Saving...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* Unsaved Changes Notice Banner */}
      {hasUnsavedChanges && (
        <div className="theme-unsaved-alert" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.875rem 1.25rem',
          backgroundColor: '#FFFBEB',
          border: '1.5px solid #FCD34D',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          color: '#92400E',
          fontSize: '0.875rem',
          boxShadow: '0 2px 6px rgba(245, 158, 11, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>
              <strong>Unsaved Appearance Edits:</strong> You have active color changes in preview. Click <strong>"Save Changes"</strong> to publish them to all public visitors.
            </span>
          </div>
          <span style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '0.2rem 0.65rem',
            backgroundColor: '#FDE68A',
            borderRadius: '9999px',
            color: '#78350F'
          }}>
            Draft Active
          </span>
        </div>
      )}

      {/* Error / Success Alerts */}
      {saveError && (
        <div style={{
          padding: '0.875rem 1.25rem',
          backgroundColor: '#FEF2F2',
          border: '1.5px solid #F87171',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          color: '#991B1B',
          fontSize: '0.875rem'
        }}>
          ⚠️ {saveError}
        </div>
      )}

      {saveSuccess && (
        <div style={{
          padding: '0.875rem 1.25rem',
          backgroundColor: '#ECFDF5',
          border: '1.5px solid #34D399',
          borderRadius: '10px',
          marginBottom: '1.5rem',
          color: '#065F46',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          ✓ Theme changes successfully saved to Cloud Firestore and applied to the public portal!
        </div>
      )}

      {/* 2-Column Responsive Layout: Controls on Left, Live Preview on Right */}
      <div className="theme-editor-grid" style={{
        display: 'grid',
        gridTemplateColumns: '1.15fr 1fr',
        gap: '2rem',
        alignItems: 'start'
      }}>

        {/* LEFT COLUMN: Controls & Presets */}
        <div className="theme-controls-column" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

          {/* Preset Cards Selection */}
          <div className="settings-section-card" style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--admin-navy-900)', margin: 0 }}>
                1. Predefined Color Palettes
              </h2>
              {draftPresetId === 'custom' && (
                <span style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--admin-saffron-600)',
                  backgroundColor: 'var(--admin-saffron-subtle)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  border: '1px solid rgba(234, 88, 12, 0.2)'
                }}>
                  Custom Color Blend
                </span>
              )}
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.25rem' }}>
              Select a curated temple heritage palette or use them as a starting point for custom branding.
            </p>

            <div className="presets-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              {PREDEFINED_PRESETS.map((preset) => {
                const isSelected = draftPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    style={{
                      textAlign: 'left',
                      padding: '1rem',
                      borderRadius: '10px',
                      border: isSelected ? '2px solid var(--admin-saffron-600)' : '1px solid #E2E8F0',
                      backgroundColor: isSelected ? '#FFF7ED' : '#FAFAFA',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    {/* Swatches Bar */}
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                      <span 
                        title={`Primary: ${preset.primaryColor}`}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          backgroundColor: preset.primaryColor,
                          border: '1px solid rgba(0,0,0,0.15)',
                          display: 'inline-block'
                        }} 
                      />
                      <span 
                        title={`Accent: ${preset.accentColor}`}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          backgroundColor: preset.accentColor,
                          border: '1px solid rgba(0,0,0,0.15)',
                          display: 'inline-block'
                        }} 
                      />
                      <span 
                        title={`Background: ${preset.backgroundColor}`}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '6px',
                          backgroundColor: preset.backgroundColor,
                          border: '1px solid rgba(0,0,0,0.15)',
                          display: 'inline-block'
                        }} 
                      />
                      {isSelected && (
                        <span style={{
                          marginLeft: 'auto',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--admin-saffron-600)',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 800
                        }}>
                          ✓
                        </span>
                      )}
                    </div>

                    <div style={{ marginTop: '0.2rem' }}>
                      <span style={{
                        display: 'block',
                        fontSize: '0.925rem',
                        fontWeight: 700,
                        color: isSelected ? 'var(--admin-saffron-700)' : 'var(--admin-navy-900)'
                      }}>
                        {preset.name}
                      </span>
                      <span style={{
                        display: 'block',
                        fontSize: '0.75rem',
                        color: '#64748B',
                        lineHeight: '1.4',
                        marginTop: '0.2rem'
                      }}>
                        {preset.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Color Controls */}
          <div className="settings-section-card" style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--admin-navy-900)', margin: '0 0 0.4rem 0' }}>
              2. Custom Color Roles (HEX)
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
              Fine-tune the three foundational colors. Enter 6-digit hex values or use the color swatch pickers.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Role 1: Primary Color */}
              <div style={{
                padding: '1rem',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
                    Primary Color (Header, Navigation, Headings & Footer)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: isPrimaryValid ? '#059669' : '#DC2626', fontWeight: 600 }}>
                    {isPrimaryValid ? 'Valid HEX' : 'Invalid HEX'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input 
                    type="color" 
                    value={isPrimaryValid ? normalizeHex(draftPrimary) : '#173D32'}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    style={{
                      width: '44px',
                      height: '40px',
                      padding: '2px',
                      borderRadius: '6px',
                      border: '1.5px solid #CBD5E1',
                      cursor: 'pointer'
                    }}
                    aria-label="Pick primary color"
                  />
                  <input 
                    type="text" 
                    className="admin-form-input"
                    value={draftPrimary}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    placeholder="#173D32"
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      maxWidth: '160px',
                      borderColor: isPrimaryValid ? '#CBD5E1' : '#EF4444'
                    }}
                    aria-label="Primary color hex value"
                  />
                  <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                    Used for brand identity, header bars & deep accents
                  </span>
                </div>
                {!isPrimaryValid && (
                  <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.35rem' }}>
                    Must be a 6-character hex color (e.g. #173D32 or 173D32).
                  </div>
                )}
              </div>

              {/* Role 2: Accent Color */}
              <div style={{
                padding: '1rem',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
                    Accent Color (Buttons, Active States, Icons & Highlights)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: isAccentValid ? '#059669' : '#DC2626', fontWeight: 600 }}>
                    {isAccentValid ? 'Valid HEX' : 'Invalid HEX'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input 
                    type="color" 
                    value={isAccentValid ? normalizeHex(draftAccent) : '#C59A42'}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    style={{
                      width: '44px',
                      height: '40px',
                      padding: '2px',
                      borderRadius: '6px',
                      border: '1.5px solid #CBD5E1',
                      cursor: 'pointer'
                    }}
                    aria-label="Pick accent color"
                  />
                  <input 
                    type="text" 
                    className="admin-form-input"
                    value={draftAccent}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    placeholder="#C59A42"
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      maxWidth: '160px',
                      borderColor: isAccentValid ? '#CBD5E1' : '#EF4444'
                    }}
                    aria-label="Accent color hex value"
                  />
                  <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                    Used for booking buttons, badges & active tabs
                  </span>
                </div>
                {!isAccentValid && (
                  <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.35rem' }}>
                    Must be a 6-character hex color (e.g. #C59A42).
                  </div>
                )}
              </div>

              {/* Role 3: Background Color */}
              <div style={{
                padding: '1rem',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--admin-navy-900)' }}>
                    Background Color (Page Canvas & Content Surfaces)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: isBackgroundValid ? '#059669' : '#DC2626', fontWeight: 600 }}>
                    {isBackgroundValid ? 'Valid HEX' : 'Invalid HEX'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <input 
                    type="color" 
                    value={isBackgroundValid ? normalizeHex(draftBackground) : '#FBF6E9'}
                    onChange={(e) => handleColorChange('background', e.target.value)}
                    style={{
                      width: '44px',
                      height: '40px',
                      padding: '2px',
                      borderRadius: '6px',
                      border: '1.5px solid #CBD5E1',
                      cursor: 'pointer'
                    }}
                    aria-label="Pick background color"
                  />
                  <input 
                    type="text" 
                    className="admin-form-input"
                    value={draftBackground}
                    onChange={(e) => handleColorChange('background', e.target.value)}
                    placeholder="#FBF6E9"
                    style={{
                      fontFamily: 'monospace',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      maxWidth: '160px',
                      borderColor: isBackgroundValid ? '#CBD5E1' : '#EF4444'
                    }}
                    aria-label="Background color hex value"
                  />
                  <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>
                    Base background tone for sections and wrapper
                  </span>
                </div>
                {!isBackgroundValid && (
                  <div style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.35rem' }}>
                    Must be a 6-character hex color (e.g. #FBF6E9).
                  </div>
                )}
              </div>

            </div>

            {/* Accessibility & Contrast Diagnostics Panel */}
            <div style={{
              marginTop: '1.5rem',
              padding: '1rem',
              backgroundColor: '#F1F5F9',
              borderRadius: '8px',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--admin-navy-900)', marginBottom: '0.5rem' }}>
                WCAG 2.1 Color Contrast Diagnostics:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                <div style={{ background: '#FFFFFF', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Primary vs Canvas</div>
                  <div style={{ fontSize: '0.925rem', fontWeight: 800, color: primaryOnBgContrast >= 4.5 ? '#059669' : '#D97706' }}>
                    {primaryOnBgContrast}:1 {primaryOnBgContrast >= 4.5 ? '✓ AA' : '⚠️ Low'}
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Accent vs Canvas</div>
                  <div style={{ fontSize: '0.925rem', fontWeight: 800, color: accentOnBgContrast >= 3.0 ? '#059669' : '#D97706' }}>
                    {accentOnBgContrast}:1 {accentOnBgContrast >= 3.0 ? '✓ AA' : '⚠️ Low'}
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Text vs Surface</div>
                  <div style={{ fontSize: '0.925rem', fontWeight: 800, color: textOnSurfaceContrast >= 4.5 ? '#059669' : '#D97706' }}>
                    {textOnSurfaceContrast}:1 {textOnSurfaceContrast >= 4.5 ? '✓ AA' : '⚠️ Low'}
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: Live Interactive Portal Preview */}
        <div className="theme-preview-column" style={{ position: 'sticky', top: '5.5rem' }}>
          
          <div style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '1.25rem',
            boxShadow: '0 4px 14px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--admin-navy-900)', margin: 0 }}>
                  Live Website Preview
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
                  Scaled replica updating live as you select presets or adjust hex codes
                </span>
              </div>
              <span style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#059669',
                backgroundColor: '#ECFDF5',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
                border: '1px solid #A7F3D0'
              }}>
                Interactive Mockup
              </span>
            </div>

            {/* Simulated Public Portal Window */}
            <div className="mini-portal-frame" style={{
              borderRadius: '8px',
              border: `1.5px solid ${previewTokens.borderColor}`,
              backgroundColor: previewTokens.bg,
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              fontSize: '12px',
              transition: 'background-color 0.25s ease'
            }}>
              
              {/* Mini Topbar */}
              <div style={{
                backgroundColor: previewTokens.primary,
                color: previewTokens.primaryContrast,
                padding: '0.4rem 0.85rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '10px',
                fontWeight: 600,
                transition: 'background-color 0.25s ease, color 0.25s ease'
              }}>
                <span>ॐ அருணாசலாய நம: • Sri Arunachaleswarar</span>
                <span>Helpline: 04175-252438</span>
              </div>

              {/* Mini Main Header */}
              <div style={{
                backgroundColor: previewTokens.surfaceColor,
                borderBottom: `1px solid ${previewTokens.borderColor}`,
                padding: '0.65rem 0.85rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background-color 0.25s ease, border-color 0.25s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <div style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '4px',
                    backgroundColor: previewTokens.accent,
                    color: previewTokens.accentContrast,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '11px'
                  }}>
                    ॐ
                  </div>
                  <span style={{
                    fontWeight: 800,
                    fontFamily: 'Cinzel, serif',
                    letterSpacing: '0.05em',
                    color: previewTokens.primary,
                    fontSize: '11px'
                  }}>
                    TIRUVANNAMALAI
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '0.65rem', fontWeight: 600, color: previewTokens.textColor, fontSize: '10px' }}>
                  <span style={{ color: previewTokens.accent, borderBottom: `2px solid ${previewTokens.accent}`, paddingBottom: '2px' }}>Stays</span>
                  <span>Cabs</span>
                  <span>Girivalam</span>
                  <span>Contact</span>
                </div>
              </div>

              {/* Mini Hero Section */}
              <div style={{
                padding: '1.25rem 0.85rem',
                textAlign: 'center',
                backgroundColor: previewTokens.bg,
                transition: 'background-color 0.25s ease'
              }}>
                <span style={{
                  display: 'inline-block',
                  fontSize: '9px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: previewTokens.accent,
                  backgroundColor: previewTokens.surfaceColor,
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  border: `1px solid ${previewTokens.borderColor}`,
                  marginBottom: '0.4rem'
                }}>
                  Holy Mount Arunachala • Girivalam 14 km
                </span>

                <h4 style={{
                  fontFamily: 'Cinzel, serif',
                  fontSize: '14px',
                  fontWeight: 800,
                  color: previewTokens.primary,
                  margin: '0.2rem 0 0.4rem 0',
                  lineHeight: '1.3'
                }}>
                  Spiritual Stays, Cabs & Temple Directory
                </h4>

                <p style={{
                  fontSize: '10px',
                  color: previewTokens.textMuted,
                  lineHeight: '1.4',
                  maxWidth: '320px',
                  margin: '0 auto 0.75rem auto'
                }}>
                  Verified ashrams, serene resorts, and honest local drivers for your peaceful pilgrimage.
                </p>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                  <button style={{
                    backgroundColor: previewTokens.accent,
                    color: previewTokens.accentContrast,
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.35rem 0.85rem',
                    fontWeight: 700,
                    fontSize: '10px',
                    cursor: 'default',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                  }}>
                    Explore Verified Stays
                  </button>

                  <button style={{
                    backgroundColor: previewTokens.surfaceColor,
                    color: previewTokens.primary,
                    border: `1px solid ${previewTokens.borderColor}`,
                    borderRadius: '6px',
                    padding: '0.35rem 0.75rem',
                    fontWeight: 700,
                    fontSize: '10px',
                    cursor: 'default'
                  }}>
                    Pournami Calendar
                  </button>
                </div>
              </div>

              {/* Mini Cards Grid */}
              <div style={{
                padding: '0.85rem',
                backgroundColor: previewTokens.surfaceColor,
                borderTop: `1px solid ${previewTokens.borderColor}`,
                borderBottom: `1px solid ${previewTokens.borderColor}`,
                transition: 'background-color 0.25s ease'
              }}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: previewTokens.primary,
                  marginBottom: '0.5rem',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span>Featured Pilgrim Accommodations</span>
                  <span style={{ color: previewTokens.accent }}>View All →</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  {/* Card 1 */}
                  <div style={{
                    backgroundColor: previewTokens.bg,
                    border: `1px solid ${previewTokens.borderColor}`,
                    borderRadius: '6px',
                    padding: '0.6rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                  }}>
                    <span style={{
                      alignSelf: 'flex-start',
                      fontSize: '8px',
                      fontWeight: 700,
                      backgroundColor: previewTokens.accent,
                      color: previewTokens.accentContrast,
                      padding: '0.1rem 0.35rem',
                      borderRadius: '3px'
                    }}>
                      Near Ramanasramam
                    </span>
                    <strong style={{ fontSize: '10.5px', color: previewTokens.primary, marginTop: '2px' }}>
                      Sparsa Eco-Resort
                    </strong>
                    <span style={{ fontSize: '9px', color: previewTokens.textMuted }}>
                      1.2 km to Ramanasramam
                    </span>
                    <div style={{
                      marginTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: `1px dashed ${previewTokens.borderColor}`,
                      paddingTop: '4px'
                    }}>
                      <span style={{ fontWeight: 800, color: previewTokens.primary, fontSize: '10px' }}>
                        ₹5,800
                      </span>
                      <span style={{ fontSize: '8.5px', color: previewTokens.accent, fontWeight: 700 }}>
                        Details &gt;
                      </span>
                    </div>
                  </div>

                  {/* Card 2 */}
                  <div style={{
                    backgroundColor: previewTokens.bg,
                    border: `1px solid ${previewTokens.borderColor}`,
                    borderRadius: '6px',
                    padding: '0.6rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.25rem'
                  }}>
                    <span style={{
                      alignSelf: 'flex-start',
                      fontSize: '8px',
                      fontWeight: 700,
                      backgroundColor: previewTokens.primary,
                      color: previewTokens.primaryContrast,
                      padding: '0.1rem 0.35rem',
                      borderRadius: '3px'
                    }}>
                      Near Temple
                    </span>
                    <strong style={{ fontSize: '10.5px', color: previewTokens.primary, marginTop: '2px' }}>
                      Annamalai Heights
                    </strong>
                    <span style={{ fontSize: '9px', color: previewTokens.textMuted }}>
                      350 m to East Gopuram
                    </span>
                    <div style={{
                      marginTop: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: `1px dashed ${previewTokens.borderColor}`,
                      paddingTop: '4px'
                    }}>
                      <span style={{ fontWeight: 800, color: previewTokens.primary, fontSize: '10px' }}>
                        ₹2,650
                      </span>
                      <span style={{ fontSize: '8.5px', color: previewTokens.accent, fontWeight: 700 }}>
                        Details &gt;
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mini Footer */}
              <div style={{
                backgroundColor: previewTokens.primary,
                color: previewTokens.primaryContrast,
                padding: '0.75rem 0.85rem',
                fontSize: '9.5px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background-color 0.25s ease'
              }}>
                <div>
                  © {new Date().getFullYear()} Tiruvannamalai Portal
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', opacity: 0.85 }}>
                  <span>Guidelines</span>
                  <span>•</span>
                  <span>Ashta Lingam</span>
                  <span>•</span>
                  <span>Helplines</span>
                </div>
              </div>

            </div>

            {/* Preview Status Footer */}
            <div style={{
              marginTop: '0.85rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.75rem',
              color: '#64748B'
            }}>
              <span>
                Active Selection: <strong>{draftPresetId === 'custom' ? 'Custom Color Palette' : PREDEFINED_PRESETS.find(p => p.id === draftPresetId)?.name}</strong>
              </span>
              <span>
                Primary: <code>{previewTokens.primary}</code>
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* Confirmation Modal for Reset to Default */}
      {confirmResetOpen && (
        <div className="admin-modal-overlay" onClick={() => setConfirmResetOpen(false)}>
          <div className="admin-modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Reset to Default Palette?</h3>
              <button className="admin-modal-close" onClick={() => setConfirmResetOpen(false)}>✕</button>
            </div>
            <div className="admin-modal-body">
              <p style={{ color: 'var(--admin-text-main)', fontSize: '0.925rem', lineHeight: '1.5' }}>
                Are you sure you want to discard your current theme customization and restore the default <strong>Temple Green</strong> palette?
              </p>
              <div style={{
                marginTop: '1rem',
                padding: '0.75rem',
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                fontSize: '0.8125rem',
                color: '#64748B'
              }}>
                • Primary: <code>#173D32</code><br />
                • Accent: <code>#C59A42</code><br />
                • Background: <code>#FBF6E9</code>
              </div>
              <p style={{ color: '#64748B', fontSize: '0.8125rem', marginTop: '0.75rem' }}>
                Note: This will update the editor and live preview. You will still need to click <strong>"Save Changes"</strong> to publish the reset to visitors.
              </p>
            </div>
            <div className="admin-modal-footer">
              <button 
                type="button" 
                className="btn-admin-action btn-admin-secondary" 
                onClick={() => setConfirmResetOpen(false)}
              >
                Keep Current
              </button>
              <button 
                type="button" 
                className="btn-admin-action btn-admin-primary" 
                onClick={handleResetToDefault}
              >
                Yes, Restore Default
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
