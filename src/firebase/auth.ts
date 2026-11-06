import { type User, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from './config';
import { getEnv } from '../utils/envUtils';

/**
 * Designated authorized administrator email for Tiruvannamalai Portal.
 */
export const AUTHORIZED_ADMIN_EMAIL = 'tvmyatri@gmail.com';

/**
 * Retrieves the designated administrator email(s) from environment configuration.
 * Default and primary fallback is 'tvmyatri@gmail.com'.
 */
export function getDesignatedAdminEmails(): string[] {
  const envAdmin = getEnv('VITE_ADMIN_EMAIL') || AUTHORIZED_ADMIN_EMAIL;
  return envAdmin
    .split(',')
    .map((e: string) => e.toLowerCase().trim())
    .filter(Boolean);
}

/**
 * Checks whether an authenticated user has verified administrative authorization.
 * 
 * Verifications performed:
 * 1. Confirms the user has an active authenticated session in Firebase Auth.
 * 2. Confirms the authenticated email matches the authorized admin: tvmyatri@gmail.com.
 * 3. Force-refreshes the ID token against Firebase Auth servers to obtain latest custom claims.
 * 4. Strictly validates that the custom claim `admin === true` is present on the token.
 * 
 * Note: Administrative authorization is enforced via Firebase Auth Custom Claims,
 * without creating unnecessary collections in Firestore.
 */
export async function verifyAdminAuthorization(
  user: User | null,
  forceRefresh = true
): Promise<{
  isAuthorized: boolean;
  userEmail?: string;
  hasAdminClaim?: boolean;
  errorMessage?: string;
}> {
  if (!user) {
    return {
      isAuthorized: false,
      errorMessage: 'No active authenticated session found. Please sign in.'
    };
  }

  const userEmail = (user.email || '').toLowerCase().trim();
  if (!userEmail) {
    return {
      isAuthorized: false,
      errorMessage: 'Authenticated user account has no associated email address.'
    };
  }

  // 1. Strict Email Verification: Only tvmyatri@gmail.com is permitted
  const isAuthorizedEmail = userEmail === AUTHORIZED_ADMIN_EMAIL.toLowerCase();

  // 2. Refresh & Fetch Custom Claims from Firebase Auth backend
  let hasAdminClaim = false;
  try {
    // forceRefresh: true forces Firebase to contact the backend for updated claims
    const tokenResult = await user.getIdTokenResult(forceRefresh);
    hasAdminClaim = tokenResult.claims.admin === true;
  } catch (err) {
    console.warn('Unable to refresh or verify custom claims on user token:', err);
    return {
      isAuthorized: false,
      userEmail,
      hasAdminClaim: false,
      errorMessage: 'Unable to verify administrator permissions with Firebase. Please check your network connection.'
    };
  }

  // 3. User is authorized ONLY if email is tvmyatri@gmail.com AND custom claim admin is true
  if (isAuthorizedEmail && hasAdminClaim) {
    return {
      isAuthorized: true,
      userEmail,
      hasAdminClaim: true
    };
  }

  // 4. Granular, helpful error messaging for unauthorized cases
  if (!isAuthorizedEmail) {
    return {
      isAuthorized: false,
      userEmail,
      hasAdminClaim,
      errorMessage: `Access Denied: Account "${user.email}" is not authorized. Access to the Admin Dashboard is strictly restricted to ${AUTHORIZED_ADMIN_EMAIL}.`
    };
  }

  if (!hasAdminClaim) {
    return {
      isAuthorized: false,
      userEmail,
      hasAdminClaim: false,
      errorMessage: `Access Denied: Account "${user.email}" does not have the custom claim 'admin: true'. Please run the server-side setup script (npm run set-admin) on your machine to grant admin privileges.`
    };
  }

  return {
    isAuthorized: false,
    userEmail,
    errorMessage: 'Access Denied: Account is not an authorized administrator.'
  };
}

/**
 * Cleanly signs out the authenticated user from Firebase Authentication
 * and clears any cached administrator tokens.
 */
export async function signOutAdmin(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    console.error('Error during Firebase signOut:', err);
    throw err;
  }
}
