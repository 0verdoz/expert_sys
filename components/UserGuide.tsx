import React from 'react';
import { ArrowLeft, BookOpen, MessageSquare, BarChart3, Wind, ShieldCheck, MapPin, FileText } from 'lucide-react';

interface UserGuideProps {
  onBack: () => void;
}

const UserGuide: React.FC<UserGuideProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center">
      {/* Sticky Header */}
      <header className="w-full h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-teal-600 transition-colors font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-600" />
          <h1 className="font-serif font-bold text-slate-800">System User Guide</h1>
        </div>
        <div className="w-16"></div> {/* Spacer for alignment */}
      </header>

      {/* Guide Content */}
      <main className="max-w-4xl w-full p-6 lg:p-12 space-y-12 pb-24">
        
        {/* Section: Introduction */}
        <section className="animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">1. Welcome & Purpose</h2>
          </div>
          <p className="text-slate-600 leading-relaxed mb-4">
            The <strong>Mood 'n Stress Scale Expert System</strong> is a scientifically-grounded, AI-powered tool designed to help you monitor and understand your psychological well-being. It uses the validated <strong>Perceived Stress Scale (PSS-10)</strong> to provide objective metrics on your current stress levels.
          </p>
          <div className="bg-amber-50 border-l-4 border-amber-400 p-4 text-amber-800 text-sm">
            <strong>Disclaimer:</strong> This system is for informational purposes only. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult with a qualified health provider for mental health concerns.
          </div>
        </section>

        {/* Section: Chat Interface */}
        <section className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">2. Using the Chat Interface</h2>
          </div>
          <p className="text-slate-600 leading-relaxed mb-4">
            Interaction is simple and conversational. You can talk to the AI about your day, specific feelings, or stressors.
          </p>
          <ul className="space-y-4">
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">A</div>
              <div>
                <h4 className="font-semibold text-slate-800 text-sm italic">"Begin"</h4>
                <p className="text-slate-500 text-sm">Type this command to start the formal PSS-10 stress assessment. The AI will guide you through 10 questions.</p>
              </div>
            </li>
            <li className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">B</div>
              <div>
                <h4 className="font-semibold text-slate-800 text-sm">Empathetic Chat</h4>
                <p className="text-slate-500 text-sm">Simply share how you feel. The AI is trained to listen, validate your emotions, and suggest coping strategies like mindfulness or journaling.</p>
              </div>
            </li>
          </ul>
        </section>

        {/* Section: The Stress Report */}
        <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">3. Understanding Your Stress Scores</h2>
          </div>
          <p className="text-slate-600 leading-relaxed mb-6">
            After completing an assessment, you will receive a score ranging from 0 to 40. This reflects how unpredictable, uncontrollable, and overloaded you find your life.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-teal-50 p-4 rounded-xl border border-teal-100">
              <h4 className="font-bold text-teal-700 mb-1">Low (0-13)</h4>
              <p className="text-xs text-teal-600">Normal stress levels. Continue your current self-care routines.</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
              <h4 className="font-bold text-amber-700 mb-1">Moderate (14-26)</h4>
              <p className="text-xs text-amber-600">Manageable, but monitor closely. Try adding more relaxation techniques.</p>
            </div>
            <div className="bg-red-50 p-4 rounded-xl border border-red-100">
              <h4 className="font-bold text-red-700 mb-1">High (27-40)</h4>
              <p className="text-xs text-red-600">Elevated stress. We strongly recommend speaking with a professional.</p>
            </div>
          </div>
          <p className="text-slate-600 text-sm">
            Your scores are saved in the <strong>Well-being Tracker</strong> chart in the sidebar, allowing you to monitor trends over multiple days.
          </p>
        </section>

        {/* Section: Key Tools */}
        <section className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Wind className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">4. Features & Tools</h2>
          </div>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="mt-1"><Wind className="w-5 h-5 text-teal-500" /></div>
              <div>
                <h4 className="font-bold text-slate-800">Breathing Exercise</h4>
                <p className="text-slate-600 text-sm">The 4-7-8 breathing technique is a powerful way to calm the nervous system. Access it via the sidebar during stressful moments.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="mt-1"><FileText className="w-5 h-5 text-teal-500" /></div>
              <div>
                <h4 className="font-bold text-slate-800">Export Session PDF</h4>
                <p className="text-slate-600 text-sm">Generate a professional summary of your session. This is useful for your own records or to share with your therapist.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="mt-1"><MapPin className="w-5 h-5 text-teal-500" /></div>
              <div>
                <h4 className="font-bold text-slate-800">Professional Referrals</h4>
                <p className="text-slate-600 text-sm">If your stress is high, you can enable location services. The AI will suggest nearby hospitals, clinics, or therapists using Google Maps grounding.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Privacy */}
        <section className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">5. Privacy & Security</h2>
          </div>
          <p className="text-slate-600 leading-relaxed mb-4">
            Your data security is our priority. We offer several ways to manage your information:
          </p>
          <ul className="list-disc list-inside text-slate-600 text-sm space-y-2 ml-4">
            <li><strong>Privacy Mode:</strong> Disables analytics and ensures no data is stored for that specific session.</li>
            <li><strong>Client-Side Storage:</strong> Your stress history is stored locally on your device unless you sign in.</li>
            <li><strong>Clear History:</strong> Use the trash icon in the sidebar to permanently delete all tracker data.</li>
            <li><strong>Secure Login:</strong> Use Google Sign-In to sync your data securely across devices.</li>
          </ul>
        </section>

        {/* Footer in Guide */}
        <footer className="pt-12 border-t border-slate-100 text-center">
          <p className="text-slate-400 text-xs">Mood 'n Stress Scale Expert System v2.5</p>
          <button 
            onClick={onBack}
            className="mt-6 px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-full shadow-lg transition-all"
          >
            I'm Ready to Start
          </button>
        </footer>

      </main>
    </div>
  );
};

export default UserGuide;