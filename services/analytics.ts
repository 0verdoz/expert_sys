/**
 * Privacy-First Analytics Service
 * Wraps GA4 logic and enforces consent checks for GDPR/HIPAA compliance.
 */

// Mock window.gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}

let isInitialized = false;
let consentGiven = false;

export const initAnalytics = () => {
  if (isInitialized) return;
  // In a real app, you would inject the GA4 script tag here dynamically
  console.log("[Analytics] Initialized (Mock GA4)");
  isInitialized = true;
};

export const setAnalyticsConsent = (granted: boolean) => {
  consentGiven = granted;
  if (granted) {
    console.log("[Analytics] Consent Granted. Tracking enabled.");
    // window.gtag('consent', 'update', { ... });
  } else {
    console.log("[Analytics] Consent Denied. Tracking disabled.");
  }
};

export const trackEvent = (eventName: string, params: Record<string, any>) => {
  if (!consentGiven) {
    // strict privacy mode
    return; 
  }

  // Sanitize PII before sending
  const sanitizedParams = { ...params };
  if (sanitizedParams.email) delete sanitizedParams.email;
  if (sanitizedParams.userId) sanitizedParams.userId = 'HASHED_OR_ANONYMOUS';

  console.log(`[Analytics Event]: ${eventName}`, sanitizedParams);
  
  if (window.gtag) {
    window.gtag('event', eventName, sanitizedParams);
  }
};