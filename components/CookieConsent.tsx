import React, { useState, useEffect } from 'react';
import { ShieldCheck } from 'lucide-react';
import { setAnalyticsConsent } from '../services/analytics';

const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('mss_consent');
    if (!consent) {
      setIsVisible(true);
    } else {
      setAnalyticsConsent(consent === 'true');
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('mss_consent', 'true');
    setAnalyticsConsent(true);
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('mss_consent', 'false');
    setAnalyticsConsent(false);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] p-4 z-50 animate-fade-in">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-teal-100 rounded-lg text-teal-700 mt-1">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-800 text-sm">We value your privacy</h4>
            <p className="text-slate-500 text-xs mt-1 max-w-2xl">
              We use anonymized analytics to improve our expert system. We adhere to HIPAA & GDPR standards. 
              Your chat data is never shared with advertisers. 
            </p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handleDecline}
            className="flex-1 md:flex-none px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors font-medium"
          >
            Decline All
          </button>
          <button 
            onClick={handleAccept}
            className="flex-1 md:flex-none px-6 py-2 text-sm bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors font-semibold shadow-sm"
          >
            Accept Securely
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;