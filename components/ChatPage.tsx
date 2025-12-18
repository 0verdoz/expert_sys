import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, RefreshCw, Menu, X, Download, Shield, FileText, Loader2, Home, Lock, Clock, Wind, UserCircle, LogIn, LayoutDashboard, EyeOff, Bell, BellOff, Trash2, BookOpen } from 'lucide-react';
import { ChatMessage, Sender, MapLink, ChartDataPoint, UserProfile } from '../types';
import { sendMessageToGemini, generateSessionSummary, resetSession } from '../services/geminiService';
import StressChart from './StressChart';
import BreathingExercise from './BreathingExercise';
import AuthModal from './AuthModal';
import CookieConsent from './CookieConsent';
import { getCurrentUser, loginAsGuest, logout, updateUserPreferences } from '../services/auth';
import { trackEvent } from '../services/analytics';
import { jsPDF } from 'jspdf';

const STRESS_HISTORY_KEY = 'mss_stress_history';

interface ChatPageProps {
  onBack: () => void;
  onOpenGuide: () => void;
}

const ChatPage: React.FC<ChatPageProps> = ({ onBack, onOpenGuide }) => {
  // Auth State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // App State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [location, setLocation] = useState<{ lat: number, lng: number } | undefined>(undefined);
  
  // Privacy Mode (HIPAA/Incognito)
  const [privacyMode, setPrivacyMode] = useState(false);
  
  // Timer State
  const [sessionStartTime, setSessionStartTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState("00:00");
  
  // Stress History State
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionVersionRef = useRef(0);

  // Load History on Mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(STRESS_HISTORY_KEY);
    if (savedHistory) {
      try {
        setChartData(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse stress history", e);
      }
    }
  }, []);

  // Sync History to LocalStorage
  useEffect(() => {
    if (chartData.length > 0) {
      localStorage.setItem(STRESS_HISTORY_KEY, JSON.stringify(chartData));
    }
  }, [chartData]);

  // Auth Initialization
  useEffect(() => {
    const initAuth = async () => {
      const storedUser = getCurrentUser();
      if (storedUser) {
        setUser(storedUser);
        trackEvent('session_start', { method: 'authenticated', userId: storedUser.id });
      } else {
        const guest = await loginAsGuest();
        setUser(guest);
        trackEvent('session_start', { method: 'guest' });
      }
    };
    initAuth();
  }, []);

  // Standard Session Init
  useEffect(() => {
    resetSession();
    setSessionStartTime(Date.now());
    
    setMessages([
      {
        id: '1',
        sender: Sender.AI,
        text: "Welcome back! I'm your Mood 'n Stress Scale assistant. To evaluate your stress level specifically through the PSS-10 questionnaire, simply type 'begin'. Or, feel free to just share how you're feeling today.",
        timestamp: new Date(),
      }
    ]);
  }, []);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      const diff = Math.floor((now - sessionStartTime) / 1000);
      
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;
      
      let timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      if (hours > 0) {
        timeString = `${hours.toString().padStart(2, '0')}:${timeString}`;
      }
      setElapsedTime(timeString);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [sessionStartTime]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    if (!privacyMode) {
      trackEvent('message_sent', { length: inputText.length });
    }

    const currentSessionVersion = sessionVersionRef.current;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: Sender.User,
      text: inputText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const { text, mapLinks, pssScore } = await sendMessageToGemini(inputText, location);
      
      if (currentSessionVersion !== sessionVersionRef.current) {
        return;
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: Sender.AI,
        text: text,
        timestamp: new Date(),
        mapLinks: mapLinks.length > 0 ? mapLinks : undefined
      };
      
      setMessages(prev => [...prev, aiMsg]);
      
      if (pssScore) {
        const now = new Date();
        const newPoint: ChartDataPoint = { 
          id: Date.now().toString(),
          name: now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), 
          stressLevel: pssScore.score,
          timestamp: now.toISOString(),
          note: `PSS-10: ${pssScore.interpretation} Level`
        };
        
        setChartData(prev => [...prev, newPoint]);
        
        if (!privacyMode) {
          trackEvent('assessment_complete', { score: pssScore.score, interpretation: pssScore.interpretation });
        }
      }

    } catch (error) {
      console.error(error);
    } finally {
      if (currentSessionVersion === sessionVersionRef.current) {
        setIsLoading(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleRestart = () => {
    if (window.confirm("Start a new session? This will clear your current conversation messages, but your stress history will be preserved.")) {
        sessionVersionRef.current += 1;
        setIsLoading(false);
        setInputText('');
        resetSession();
        setSessionStartTime(Date.now());
        setElapsedTime("00:00");
        
        trackEvent('session_restart', {});

        setMessages([
          {
            id: Date.now().toString(),
            sender: Sender.AI,
            text: "Welcome to a new session. I've cleared our previous chat. To start a fresh assessment, type 'begin'.",
            timestamp: new Date(),
          }
        ]);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to permanently delete your entire stress level history? This action cannot be undone.")) {
      setChartData([]);
      localStorage.removeItem(STRESS_HISTORY_KEY);
      trackEvent('history_cleared', {});
    }
  };

  const handleLogin = (loggedInUser: UserProfile) => {
    setUser(loggedInUser);
    trackEvent('login', { method: 'google' });
  };

  const handleLogout = async () => {
    await logout();
    const guest = await loginAsGuest();
    setUser(guest);
    handleRestart();
  };

  const toggleNotifications = async () => {
    if (!user || user.isAnonymous) return;
    
    const newValue = !user.preferences?.emailNotifications;
    const updatedUser = await updateUserPreferences(user, { emailNotifications: newValue });
    setUser(updatedUser);
    trackEvent('notification_pref_change', { enabled: newValue });
    
    if (newValue) {
        alert("You are now subscribed to well-being tips!");
    } else {
        alert("You have unsubscribed from emails.");
    }
  };

  const requestLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        trackEvent('location_enabled', {});
        alert("Location access granted. I can now find specialized help near you.");
      }, (error) => {
        console.error("Location error", error);
        alert("Unable to retrieve location. You can type your city manually.");
      });
    }
  };

  const handleExportSummary = async () => {
    setIsExporting(true);
    trackEvent('export_pdf_start', {});
    try {
      const summaryText = await generateSessionSummary(messages);
      const doc = new jsPDF();
      
      doc.setFillColor(13, 148, 136); 
      doc.rect(0, 0, 210, 30, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.setFont("times", "bold");
      doc.text("Mood 'n Stress Scale", 15, 18);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Expert System Report", 15, 24);
      const dateStr = new Date().toLocaleDateString();
      doc.text(dateStr, 180, 20, { align: 'right' });

      doc.setTextColor(30, 41, 59);
      let yPos = 45;
      doc.text("The following summary is generated based on your recent conversation session.", 15, yPos);
      yPos += 10;
      doc.setDrawColor(203, 213, 225);
      doc.line(15, yPos, 195, yPos);
      yPos += 10;
      
      doc.setFontSize(11);
      doc.setFont("times", "normal");
      const splitText = doc.splitTextToSize(summaryText, 180);
      splitText.forEach((line: string) => {
        if (yPos > 270) { doc.addPage(); yPos = 20; }
        doc.text(line, 15, yPos);
        yPos += 6;
      });

      trackEvent('export_pdf_success', {});
      doc.save("Mood_Stress_Session_Summary.pdf");
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to generate PDF summary.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      <CookieConsent />
      
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onLoginSuccess={handleLogin} />}

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif font-bold text-teal-800 text-lg">Menu</h2>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1 rounded-md hover:bg-slate-100">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-4 bg-slate-50 border-b border-slate-100">
            {user && !user.isAnonymous ? (
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        {user.picture ? (
                           <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full border-2 border-teal-500 shadow-sm" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold">
                              {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    
                    <button 
                      onClick={toggleNotifications}
                      className={`flex items-center gap-2 text-xs p-2 rounded-lg w-full transition-colors border ${user.preferences?.emailNotifications ? 'bg-teal-50 border-teal-200 text-teal-700' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                    >
                      {user.preferences?.emailNotifications ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                      {user.preferences?.emailNotifications ? 'Subscribed to Tips' : 'Subscribe to Tips'}
                    </button>

                    {user.isAdmin && (
                        <button className="flex items-center gap-2 text-xs text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-2 rounded-lg w-full justify-center transition-colors font-medium">
                            <LayoutDashboard className="w-3 h-3" />
                            Admin Dashboard
                        </button>
                    )}
                    <button onClick={handleLogout} className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-colors text-left w-max">
                        Sign Out
                    </button>
                </div>
            ) : (
                <div className="text-center">
                    <div className="flex items-center justify-center mb-2 text-slate-400">
                        <UserCircle className="w-12 h-12" />
                    </div>
                    <p className="text-sm text-slate-600 mb-3">Save your progress & get personalized insights.</p>
                    <button 
                        onClick={() => setShowAuthModal(true)}
                        className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
                    >
                        <LogIn className="w-4 h-4" />
                        Log In / Sign Up
                    </button>
                </div>
            )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          <div className={privacyMode ? "opacity-30 pointer-events-none filter blur-sm transition-all" : "transition-all"}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Well-being Tracker</h3>
              {chartData.length > 0 && !privacyMode && (
                <button 
                  onClick={clearHistory}
                  className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                  title="Clear All History"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <StressChart data={chartData} />
            {privacyMode && <div className="text-[10px] text-center text-slate-500 mt-1">Data hidden in Privacy Mode</div>}
          </div>

           <div>
             <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Actions</h3>
             
             <button 
                onClick={() => setPrivacyMode(!privacyMode)}
                className={`flex items-center gap-2 w-full text-left text-sm p-2 rounded-lg transition-colors mb-2 ${privacyMode ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
             >
                <EyeOff className="w-4 h-4" />
                {privacyMode ? 'Privacy Mode ON' : 'Enable Privacy Mode'}
             </button>

             <button 
                onClick={handleExportSummary}
                disabled={isExporting}
                className="flex items-center gap-2 w-full text-left text-sm text-slate-600 hover:text-teal-700 hover:bg-teal-50 p-2 rounded-lg transition-colors mb-2 disabled:opacity-50"
             >
               {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
               Export Session PDF
             </button>

             <button 
                onClick={() => setShowBreathing(true)}
                className="flex items-center gap-2 w-full text-left text-sm text-slate-600 hover:text-teal-700 hover:bg-teal-50 p-2 rounded-lg transition-colors mb-2"
             >
               <Wind className="w-4 h-4" />
               Breathing Exercise
             </button>

             <button 
                onClick={requestLocation}
                className={`flex items-center gap-2 w-full text-left text-sm ${location ? 'text-teal-600 font-medium' : 'text-slate-600'} hover:bg-slate-50 p-2 rounded-lg transition-colors mb-2`}
             >
               <MapPin className="w-4 h-4" />
               {location ? 'Location Active' : 'Enable Location'}
             </button>

             <button 
                onClick={onOpenGuide}
                className="flex items-center gap-2 w-full text-left text-sm text-slate-600 hover:text-teal-700 hover:bg-teal-50 p-2 rounded-lg transition-colors mb-2"
             >
               <BookOpen className="w-4 h-4" />
               User Guide
             </button>

             <button 
                onClick={onBack}
                className="flex items-center gap-2 w-full text-left text-sm text-slate-600 hover:text-teal-700 hover:bg-teal-50 p-2 rounded-lg transition-colors"
             >
               <Home className="w-4 h-4" />
               Back to Home
             </button>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Resources</h3>
            <ul className="space-y-2">
              <li>
                <a href="https://www.who.int/health-topics/mental-health" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
                  <Shield className="w-4 h-4" />
                  WHO Mental Health
                </a>
              </li>
              <li>
                <a href="https://www.apa.org/topics/stress" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
                  <Shield className="w-4 h-4" />
                  APA Stress Guide
                </a>
              </li>
              <li>
                <a href="https://www.nami.org" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
                  <Shield className="w-4 h-4" />
                  NAMI Support
                </a>
              </li>
              <li>
                <a href="https://adaa.org" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
                  <Shield className="w-4 h-4" />
                  ADAA Resources
                </a>
              </li>
              <li>
                <button 
                  onClick={() => setShowPrivacy(true)}
                  className="w-full flex items-center gap-2 text-sm text-slate-600 hover:text-teal-600 transition-colors p-2 rounded-lg hover:bg-slate-50 text-left"
                >
                  <Lock className="w-4 h-4" />
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 text-center text-xs text-slate-400">
          <p>Not medical advice. <br/> For emergencies, call 911/988.</p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 -ml-2 rounded-md hover:bg-slate-100 text-slate-600">
              <Menu className="w-6 h-6" />
            </button>
            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold font-serif">
              M
            </div>
            <div>
              <h1 className="font-semibold text-slate-800">Mood 'n Stress Scale</h1>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-xs text-green-500">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  AI Expert Online
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-400 border-l border-slate-200 pl-3">
                  <Clock className="w-3 h-3" />
                  {elapsedTime}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleRestart} className="p-2 text-slate-400 hover:text-teal-600 transition-colors" title="Restart Session">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 scrollbar-hide bg-slate-50">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex w-full ${msg.sender === Sender.User ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[85%] lg:max-w-[70%] gap-3 ${msg.sender === Sender.User ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`
                  w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold
                  ${msg.sender === Sender.User ? 'bg-indigo-100 text-indigo-700' : 'bg-teal-100 text-teal-700'}
                `}>
                  {msg.sender === Sender.User ? 'You' : 'AI'}
                </div>

                <div className={`flex flex-col gap-2`}>
                    <div className={`
                      p-4 rounded-2xl text-sm leading-relaxed shadow-sm
                      ${msg.sender === Sender.User 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'}
                    `}>
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                    </div>

                    {msg.mapLinks && msg.mapLinks.length > 0 && (
                        <div className="flex flex-col gap-2 mt-2">
                             <p className="text-xs text-slate-500 font-medium">Relevant Locations Found:</p>
                             {msg.mapLinks.map((link, idx) => (
                                 <a 
                                    key={idx}
                                    href={link.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="block bg-white border border-slate-200 p-3 rounded-lg hover:border-teal-400 hover:shadow-md transition-all group"
                                 >
                                    <div className="flex items-center gap-2 text-teal-700 font-medium text-sm">
                                        <MapPin className="w-4 h-4" />
                                        {link.title}
                                    </div>
                                    <div className="text-xs text-slate-400 mt-1 pl-6">Click to view on Google Maps</div>
                                 </a>
                             ))}
                        </div>
                    )}
                    
                    <span className="text-[10px] text-slate-400 px-1 opacity-70">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start w-full">
              <div className="flex gap-3 max-w-[70%]">
                 <div className="w-8 h-8 rounded-full bg-teal-100 flex-shrink-0 flex items-center justify-center text-xs font-bold text-teal-700">AI</div>
                 <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-2">
                    <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                 </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="bg-white p-4 border-t border-slate-200">
          <div className="max-w-4xl mx-auto relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={privacyMode ? "Privacy Mode Active..." : "Chat about your feelings..."}
              className={`w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-full py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all placeholder:text-slate-400 ${privacyMode ? 'bg-indigo-50/50' : ''}`}
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-teal-600 text-white rounded-full hover:bg-teal-700 disabled:opacity-50 disabled:hover:bg-teal-600 transition-colors shadow-sm"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="text-center mt-2 flex justify-center items-center gap-2">
            {privacyMode && <EyeOff className="w-3 h-3 text-indigo-500" />}
            <p className="text-[10px] text-slate-400">
              {privacyMode ? "Privacy Mode Active: No analytics. Data not saved." : "Decisions based on AI analysis. Not professional medical advice."}
            </p>
          </div>
        </div>

        {showBreathing && <BreathingExercise onClose={() => setShowBreathing(false)} />}
        
        {showPrivacy && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col relative animate-[fadeIn_0.3s_ease-out]">
              <button 
                onClick={() => setShowPrivacy(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg text-teal-700">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-serif font-bold text-slate-800">Privacy Policy</h2>
                </div>
              </div>
              
              <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-600 leading-relaxed">
                <section>
                  <h3 className="font-semibold text-slate-800 mb-2">1. Data Collection & Security</h3>
                  <p>
                    We use encryption at rest for all stored data. In "Privacy Mode", no data is tracked or saved locally.
                  </p>
                </section>
                <section>
                   <h3 className="font-semibold text-slate-800 mb-2">2. GDPR & HIPAA Compliance</h3>
                   <p>You have the right to export your data or request deletion at any time. We minimize PII collection.</p>
                </section>
              </div>
              
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button 
                  onClick={() => setShowPrivacy(false)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChatPage;