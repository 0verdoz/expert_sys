import React from 'react';
import { Brain, Settings, Puzzle, User, Layers, Eye, ArrowRight, BookOpen } from 'lucide-react';
import { PsychologySchool } from '../types';

interface HomePageProps {
  onContinue: () => void;
  onOpenGuide: () => void;
}

const schoolsData: PsychologySchool[] = [
  { id: '1', name: 'Psychoanalysis', iconName: 'Brain', description: 'Exploring the unconscious mind and childhood experiences.' },
  { id: '2', name: 'Behaviorism', iconName: 'Settings', description: 'Focusing on observable behaviors and conditioning.' },
  { id: '3', name: 'Humanism', iconName: 'User', description: 'Emphasizing personal growth and self-actualization.' },
  { id: '4', name: 'Cognitivism', iconName: 'Puzzle', description: 'Understanding mental processes like memory and problem-solving.' },
  { id: '5', name: 'Functionalism', iconName: 'Layers', description: 'How mental states adapt to environments.' },
  { id: '6', name: 'Gestalt', iconName: 'Eye', description: 'Perceiving the whole experience rather than just parts.' },
];

const IconMap: Record<string, React.FC<any>> = {
  Brain, Settings, User, Puzzle, Layers, Eye
};

const HomePage: React.FC<HomePageProps> = ({ onContinue, onOpenGuide }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      
      <header className="text-center max-w-3xl mx-auto mb-12 animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-teal-900 mb-4 tracking-tight">
          Perceived Stress Scale <br/>
          <span className="text-teal-600">Expert System</span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          This AI-powered expert system helps evaluate your stress, mood, and mental well-being through interactive questionnaires and empathetic conversations. Get personalized insights, scientific recommendations, and professional referrals.
        </p>
      </header>

      {/* Interactive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full mb-16 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        {schoolsData.map((school) => {
          const Icon = IconMap[school.iconName];
          return (
            <div 
              key={school.id} 
              className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-100 group cursor-default transform hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-teal-50 rounded-lg flex items-center justify-center mb-4 group-hover:bg-teal-100 transition-colors">
                <Icon className="text-teal-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">{school.name}</h3>
              <p className="text-slate-500 text-sm">{school.description}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-4 animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={onContinue}
            className="group relative flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-4 px-10 rounded-full transition-all duration-300 shadow-md hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
          >
            <span>Start Your Assessment</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={onOpenGuide}
            className="flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:border-teal-200 font-semibold py-4 px-10 rounded-full transition-all duration-300 shadow-sm hover:shadow-md"
          >
            <BookOpen className="w-5 h-5" />
            <span>User Guide</span>
          </button>
        </div>
        
        <p className="text-center text-xs text-slate-400 mt-2">
          Free, confidential, and scientifically grounded.
        </p>
      </div>
      
    </div>
  );
};

export default HomePage;