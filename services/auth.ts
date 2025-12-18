
import { UserProfile } from "../types";

// Declare google as a global constant to fix compilation errors from Google Identity Services
declare const google: any;

/**
 * Frontend-Only Authentication Service
 * Implements Google Identity Services flow with client-side JWT decoding.
 */

const STORAGE_KEY = 'mss_user_session';

// Simulating encryption for local storage
const encrypt = (data: string) => btoa(data); 
const decrypt = (data: string) => atob(data);

/**
 * Decode JWT ID Token client-side
 * WARNING: This does not verify the signature. 
 * Real apps MUST verify tokens on a secure backend.
 */
const parseJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const getCurrentUser = (): UserProfile | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(decrypt(stored));
  } catch (e) {
    return null;
  }
};

export const loginAsGuest = async (): Promise<UserProfile> => {
  const guestUser: UserProfile = {
    id: `guest_${Date.now()}`,
    name: 'Guest User',
    isAnonymous: true,
    preferences: {
      emailNotifications: false
    }
  };
  return guestUser;
};

export const loginWithGoogleCredential = async (credential: string): Promise<UserProfile> => {
  const payload = parseJwt(credential);
  if (!payload) throw new Error("Invalid ID Token");

  const user: UserProfile = {
    id: `google_${payload.sub}`,
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
    isAnonymous: false,
    preferences: {
      emailNotifications: true
    }
  };

  localStorage.setItem(STORAGE_KEY, encrypt(JSON.stringify(user)));
  return user;
};

export const loginWithEmail = async (email: string, password: string, subscribeToEmails: boolean = false): Promise<UserProfile> => {
  // SIMULATED BACKEND CALL
  await new Promise(resolve => setTimeout(resolve, 1000));

  const user: UserProfile = {
    id: 'user_12345',
    email: email,
    name: email.split('@')[0],
    isAnonymous: false,
    isAdmin: email.includes('admin'),
    preferences: {
      emailNotifications: subscribeToEmails
    }
  };
  
  localStorage.setItem(STORAGE_KEY, encrypt(JSON.stringify(user)));
  return user;
};

export const loginWithProvider = async (provider: 'apple'): Promise<UserProfile> => {
    // MOCK FOR OTHER PROVIDERS
    await new Promise(resolve => setTimeout(resolve, 1500)); 
  
    const user: UserProfile = {
      id: `oauth_${provider}_98765`,
      email: `user@${provider}.com`,
      name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
      isAnonymous: false,
      preferences: {
        emailNotifications: true
      }
    };
    
    localStorage.setItem(STORAGE_KEY, encrypt(JSON.stringify(user)));
    return user;
};

export const updateUserPreferences = async (user: UserProfile, preferences: { emailNotifications: boolean }): Promise<UserProfile> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const updatedUser = {
        ...user,
        preferences: { ...user.preferences, ...preferences }
    };
    localStorage.setItem(STORAGE_KEY, encrypt(JSON.stringify(updatedUser)));
    return updatedUser;
};

export const logout = async () => {
  localStorage.removeItem(STORAGE_KEY);
  // Clear Google session if necessary
  if (typeof google !== 'undefined') {
    google.accounts.id.disableAutoSelect();
  }
};
