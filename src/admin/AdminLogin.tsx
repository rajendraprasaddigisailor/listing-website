import React, { useState, useEffect } from 'react';
import { Link } from '../components/Link';
import './login.css';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, verifyAdminAuthorization } from '../firebase';

interface AdminLoginProps {
  onBackToHome: () => void;
  onLoginSuccess?: (user: any) => void;
  initialError?: string;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBackToHome, onLoginSuccess, initialError }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Validation & Error States
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(initialError || null);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  useEffect(() => {
    if (initialError) {
      setAuthError(initialError);
    }
  }, [initialError]);

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    // Email validation
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = 'Please enter your admin email address.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = 'Please enter a valid email address (e.g. admin@domain.com).';
      }
    }

    // Password validation
    if (!password) {
      newErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setForgotPasswordMsg(false);

    if (!validateForm()) {
      return;
    }

    // Trigger authenticating state
    setIsLoading(true);

    try {
      // 1. Authenticate against Firebase Authentication Email/Password provider
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);

      // 2. Authorize ONLY the designated administrator account (must have admin: true custom claim)
      const authResult = await verifyAdminAuthorization(userCredential.user, true);

      if (!authResult.isAuthorized) {
        // User is authenticated in Firebase, but is NOT an authorized administrator.
        // Immediately revoke session and deny entry
        await signOut(auth);
        setAuthError(
          authResult.errorMessage || 
          `Access Denied: Account "${userCredential.user.email}" does not have administrator privileges. Only tvmyatri@gmail.com with verified admin custom claims can access the Admin Dashboard.`
        );
        return;
      }

      // 3. User is verified and authorized as Administrator
      if (onLoginSuccess) {
        onLoginSuccess(userCredential.user);
      }
    } catch (err: any) {
      console.warn('Firebase Auth error:', err);
      const errorCode = err?.code || '';
      if (
        errorCode === 'auth/invalid-credential' ||
        errorCode === 'auth/user-not-found' ||
        errorCode === 'auth/wrong-password' ||
        errorCode === 'auth/invalid-login-credentials'
      ) {
        setAuthError('Invalid administrator credentials. Please check your email and password, or verify that your administrator account is registered in Firebase Authentication.');
      } else if (errorCode === 'auth/operation-not-allowed') {
        setAuthError('Email/Password provider is not yet enabled in Firebase Console. Go to Authentication > Sign-in method > Enable Email/Password.');
      } else if (errorCode === 'auth/too-many-requests') {
        setAuthError('Access to this account has been temporarily disabled due to multiple failed login attempts. Please try again later.');
      } else if (errorCode === 'auth/network-request-failed') {
        setAuthError('Network error connecting to Firebase. Please check your internet connection.');
      } else {
        setAuthError(err?.message || 'Authentication error connecting with Firebase.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackNavigation = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (window.location.pathname.startsWith('/admin')) {
      window.history.pushState(null, '', '/');
    }
    onBackToHome();
  };

  return (
    <div className="admin-login-wrapper">
      {/* Ambient background glows */}
      <div className="admin-login-glow-1"></div>
      <div className="admin-login-glow-2"></div>

      {/* Main Login Card */}
      <div className="admin-login-card">
        {/* Brand Header */}
        <div className="login-brand-header">
          <Link href="/" aria-label="TVM Yatri home" style={{ display: 'inline-block', marginBottom: '0.75rem', textDecoration: 'none' }}>
            <img 
              src="/tvm-yatri-logo.png" 
              alt="TVM Yatri - Tiruvannamalai Stays & Travel Desk" 
              width={64}
              height={66}
              style={{ height: '64px', width: 'auto', margin: '0 auto', display: 'block', borderRadius: '8px' }}
            />
          </Link>
          <span className="login-brand-subtitle">Spiritual Directory • Admin Gateway</span>

          <div className="login-heading-area">
            <h1 className="login-heading">Admin Login</h1>
            <p className="login-subheading">
              Sign in with authorized administrator credentials (tvmyatri@gmail.com) to access and manage the portal.
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {/* Firebase Authentication Error Alert */}
          {authError && (
            <div className="login-auth-error-box" role="alert" style={{ background: '#FEF2F2', borderColor: '#FECACA', color: '#991B1B' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" style={{ flexShrink: 0, marginTop: '2px' }}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <div>
                <strong>Authentication Notice:</strong>
                <div style={{ marginTop: '0.2rem', lineHeight: '1.45' }}>{authError}</div>
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="login-form-group">
            <label htmlFor="admin-email" className="login-form-label">
              Admin Email Address
            </label>
            <div className="login-input-wrap">
              <svg className="login-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <input
                id="admin-email"
                type="email"
                className={`login-input ${errors.email ? 'error' : ''}`}
                placeholder="tvmyatri@gmail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                autoComplete="email"
                aria-invalid={errors.email ? 'true' : 'false'}
              />
            </div>
            {errors.email && (
              <div className="login-field-error">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>{errors.email}</span>
              </div>
            )}
          </div>

          {/* Password Field */}
          <div className="login-form-group">
            <label htmlFor="admin-password" className="login-form-label">
              Password
            </label>
            <div className="login-input-wrap">
              <svg className="login-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className={`login-input login-input-password ${errors.password ? 'error' : ''}`}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                autoComplete="current-password"
                aria-invalid={errors.password ? 'true' : 'false'}
              />
              <button
                type="button"
                className="login-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <div className="login-field-error">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>{errors.password}</span>
              </div>
            )}
          </div>

          {/* Remember me & Forgot Password */}
          <div className="login-row-options">
            <label className="login-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="login-checkbox"
              />
              <span>Remember this session</span>
            </label>

            <button
              type="button"
              className="login-forgot-link"
              onClick={() => setForgotPasswordMsg(true)}
            >
              Forgot Password?
            </button>
          </div>

          {forgotPasswordMsg && (
            <div className="login-forgot-notice">
              Password reset requests are managed securely in the Firebase Console under <strong>Authentication &gt; Users</strong>.
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-login-submit"
            disabled={isLoading}
            id="admin-login-submit-btn"
          >
            {isLoading ? (
              <>
                <span className="login-spinner"></span>
                <span>Verifying Admin Authorization...</span>
              </>
            ) : (
              <>
                <span>Sign In to Admin Dashboard</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Card Footer: Back to Public Home */}
        <div className="login-card-footer">
          <a
            href="/"
            className="login-back-home"
            onClick={handleBackNavigation}
            id="admin-back-to-home-link"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            <span>Back to Public Website</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
