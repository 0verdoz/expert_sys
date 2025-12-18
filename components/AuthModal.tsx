
import React, { useState, useEffect, useRef } from 'react';
import { X, Mail, Lock, Loader2, Apple, CheckSquare, Square, ShieldAlert } from 'lucide-react';
import { loginWithEmail, loginWithProvider, loginWithGoogleCredential } from '../services/auth';
import { UserProfile } from '../types';

// Declare google as a global constant to fix compilation errors from Google Identity Services
declare const google: any;

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [subscribe, setSubscribe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize Google Identity Services
    if (typeof google !== 'undefined' && googleBtnRef.current) {
      google.accounts.id.initialize({
        client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com', // Replace with actual Client ID
        callback: handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });

      google.accounts.id.renderButton(googleBtnRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: googleBtnRef.current.offsetWidth
      });
    }
  }, []);

  const handleGoogleResponse = async (response: any) => {
    setIsLoading(true);
    try {
      const user = await loginWithGoogleCredential(response.credential);
      onLoginSuccess(user);
      onClose();
    } catch (error) {
      console.error("Google login error:", error);
      alert("Google authentication failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await loginWithEmail(email, password, mode === 'signup' ? subscribe : undefined);
      onLoginSuccess(user);
      onClose();
    } catch (error) {
      alert("Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderLogin = async (provider: 'apple') => {
    setIsLoading(true);
    try {
      const user = await loginWithProvider(provider);
      onLoginSuccess(user);
      onClose();
    } catch (error) {
      alert(`${provider} login failed`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 mx-4 overflow-hidden">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-serif font-bold text-slate-800">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {mode === 'login' ? 'Access your history and personalized insights.' : 'Secure, private, and personalized.'}
          </p>
        </div>

        {/* Real Google Button Container */}
        <div className="mb-4">
          <div ref={googleBtnRef} className="w-full"></div>
        </div>
        
        {/* Apple Login (Mock) */}
        <div className="space-y-3 mb-6">
          <button 
            onClick={() => handleProviderLogin('apple')}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 bg-black text-white p-2.5 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium relative h-[40px]"
          >
            <Apple className="w-5 h-5" />
            Continue with Apple
          </button>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400">Or continue with email</span>
          </div>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 ml-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 ml-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          {mode === 'signup' && (
            <div className="flex items-start gap-2 pt-1">
              <button 
                type="button"
                onClick={() => setSubscribe(!subscribe)}
                className="mt-0.5 text-teal-600 focus:outline-none"
              >
                {subscribe ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-slate-300" />}
              </button>
              <label className="text-xs text-slate-600 cursor-pointer select-none" onClick={() => setSubscribe(!subscribe)}>
                Receive personalized well-being tips and updates via email.
              </label>
            </div>
          )}

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-teal-600 font-semibold hover:underline"
          >
            {mode === 'login' ? 'Sign up' : 'Log in'}
          </button>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-start gap-2 text-[10px] text-amber-600 leading-tight bg-amber-50 p-2 rounded">
              <ShieldAlert className="w-3 h-3 flex-shrink-0 mt-0.5" />
              <span>SECURITY NOTICE: This demo uses client-side JWT decoding. Tokens should be verified on a secure backend in production.</span>
            </div>
            <div className="text-[10px] text-center text-slate-400 leading-tight">
                By continuing, you agree to our Terms of Service and Privacy Policy. All data is encrypted at rest.
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
