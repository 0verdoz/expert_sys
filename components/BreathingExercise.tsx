import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface BreathingExerciseProps {
  onClose: () => void;
}

const BreathingExercise: React.FC<BreathingExerciseProps> = ({ onClose }) => {
  const [phase, setPhase] = useState<'prepare' | 'inhale' | 'hold' | 'exhale'>('prepare');
  const [instructions, setInstructions] = useState('Get comfortable...');
  
  // Refs to manage timeouts so we can clear them effectively
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const addTimeout = (callback: () => void, delay: number) => {
    const id = setTimeout(callback, delay);
    timeoutsRef.current.push(id);
  };

  const startCycle = () => {
    // Phase 1: Inhale (4s)
    setPhase('inhale');
    setInstructions('Inhale deeply through your nose...');
    
    addTimeout(() => {
      // Phase 2: Hold (7s)
      setPhase('hold');
      setInstructions('Hold your breath...');
      
      addTimeout(() => {
        // Phase 3: Exhale (8s)
        setPhase('exhale');
        setInstructions('Exhale slowly through your mouth...');
        
        addTimeout(() => {
           // Loop
           startCycle();
        }, 8000);
      }, 7000);
    }, 4000);
  };

  useEffect(() => {
    // Initial delay before starting
    const startTimeout = setTimeout(() => {
      startCycle();
    }, 1500);
    timeoutsRef.current.push(startTimeout);

    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  // Dynamic styles based on phase
  const getCircleStyle = () => {
    switch(phase) {
      case 'inhale':
        return 'scale-150 opacity-100 bg-teal-500 duration-[4000ms]';
      case 'hold':
        return 'scale-150 opacity-90 bg-indigo-500 duration-500'; 
      case 'exhale':
        return 'scale-100 opacity-80 bg-teal-200 duration-[8000ms]';
      default: // prepare
        return 'scale-100 opacity-50 bg-slate-300 duration-1000';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center overflow-hidden mx-4">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-serif font-bold text-slate-800 mb-2">Relax & Breathe</h2>
        <p className="text-slate-500 text-sm mb-12">4-7-8 Technique</p>

        {/* Animation Container */}
        <div className="relative flex items-center justify-center w-64 h-64 mb-12">
            {/* Outer Rings - Pulse with phase */}
            <div className={`absolute w-full h-full rounded-full border border-teal-100 transition-transform duration-[4000ms] ease-in-out ${phase === 'inhale' || phase === 'hold' ? 'scale-125 opacity-100' : 'scale-75 opacity-0'}`}></div>
            <div className={`absolute w-56 h-56 rounded-full border border-teal-200 transition-transform duration-[4000ms] ease-in-out delay-100 ${phase === 'inhale' || phase === 'hold' ? 'scale-110 opacity-100' : 'scale-90 opacity-0'}`}></div>

            {/* Main Breathing Circle */}
            <div 
              className={`w-32 h-32 rounded-full shadow-xl transition-all ease-in-out ${getCircleStyle()} flex items-center justify-center z-10`}
            >
               <span className="text-white font-medium text-lg tracking-wider animate-pulse">
                  {phase === 'inhale' && 'Inhale'}
                  {phase === 'hold' && 'Hold'}
                  {phase === 'exhale' && 'Exhale'}
                  {phase === 'prepare' && 'Ready?'}
               </span>
            </div>
        </div>

        <p className={`text-xl font-medium text-center transition-all duration-500 h-8 ${phase === 'hold' ? 'text-indigo-600' : 'text-teal-700'}`}>
          {instructions}
        </p>
        
        <div className="mt-12 flex gap-3 justify-center items-center">
            {/* Visual indicators for 4-7-8 */}
            <div className="flex flex-col items-center gap-1">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${phase === 'inhale' ? 'w-16 bg-teal-500' : 'w-4 bg-slate-200'}`}></div>
                <span className="text-[10px] uppercase text-slate-400 font-bold">Inhale 4s</span>
            </div>
            <div className="flex flex-col items-center gap-1">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${phase === 'hold' ? 'w-16 bg-indigo-500' : 'w-4 bg-slate-200'}`}></div>
                <span className="text-[10px] uppercase text-slate-400 font-bold">Hold 7s</span>
            </div>
            <div className="flex flex-col items-center gap-1">
                <div className={`h-1.5 rounded-full transition-all duration-500 ${phase === 'exhale' ? 'w-16 bg-teal-200' : 'w-4 bg-slate-200'}`}></div>
                <span className="text-[10px] uppercase text-slate-400 font-bold">Exhale 8s</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default BreathingExercise;