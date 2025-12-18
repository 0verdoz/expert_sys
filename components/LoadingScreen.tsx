import React from 'react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-teal-50 flex flex-col items-center justify-center z-50 transition-opacity duration-1000">
      <div className="relative flex items-center justify-center">
        {/* Breathing Animation Circles */}
        <div className="absolute w-32 h-32 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl animate-breathe opacity-70"></div>
        <div className="absolute w-32 h-32 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl animate-breathe opacity-70 animation-delay-2000" style={{ animationDelay: '2s' }}></div>
        
        {/* Center Icon */}
        <div className="relative z-10 bg-white p-6 rounded-full shadow-lg">
           <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
      </div>
      
      <h2 className="mt-8 text-xl font-serif text-teal-800 font-medium animate-pulse">
        Mood 'n Stress Scale
      </h2>
      <p className="mt-2 text-slate-500 text-sm">Preparing your personalized mental health session...</p>
      
      <div className="mt-8 w-48 h-1 bg-slate-200 rounded-full overflow-hidden">
        <div className="h-full bg-teal-500 w-full animate-[translateX_1s_ease-in-out_infinite] origin-left scale-x-0 animate-[grow_3s_ease-out_forwards]" style={{ animationName: 'progress' }}></div>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default LoadingScreen;
