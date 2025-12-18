import React, { useState, useEffect } from 'react';
import LoadingScreen from './components/LoadingScreen';
import HomePage from './components/HomePage';
import ChatPage from './components/ChatPage';
import UserGuide from './components/UserGuide';

const App: React.FC = () => {
  const [screen, setScreen] = useState<'loading' | 'home' | 'chat' | 'guide'>('loading');

  useEffect(() => {
    // Exact 3 seconds timer as requested
    const timer = setTimeout(() => {
      setScreen('home');
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleStartChat = () => {
    setScreen('chat');
  };

  const handleBackToHome = () => {
    setScreen('home');
  };

  const handleOpenGuide = () => {
    setScreen('guide');
  };

  return (
    <div className="antialiased text-slate-800 h-full">
      {screen === 'loading' && <LoadingScreen />}
      
      {screen === 'home' && (
        <div className="animate-fade-in">
          <HomePage onContinue={handleStartChat} onOpenGuide={handleOpenGuide} />
        </div>
      )}
      
      {screen === 'chat' && (
        <div className="animate-fade-in">
          <ChatPage onBack={handleBackToHome} onOpenGuide={handleOpenGuide} />
        </div>
      )}

      {screen === 'guide' && (
        <div className="animate-fade-in">
          <UserGuide onBack={() => setScreen('home')} />
        </div>
      )}
    </div>
  );
};

export default App;