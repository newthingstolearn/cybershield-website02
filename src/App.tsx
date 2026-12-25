import React from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { EmergencySOSModal } from './components/EmergencySOSModal';
import { ActivePage, LanguageCode, AccessibilitySettings } from './types';
import { TRANSLATIONS } from './data/translations';
import { PhoneCall } from 'lucide-react';

const HomePage = React.lazy(() => import('./pages/HomePage').then(module => ({ default: module.HomePage })));
const ScamAwarenessPage = React.lazy(() => import('./pages/ScamAwarenessPage').then(module => ({ default: module.ScamAwarenessPage })));
const QuizGamePage = React.lazy(() => import('./pages/QuizGamePage').then(module => ({ default: module.QuizGamePage })));
const WhatToDoIfScammedPage = React.lazy(() => import('./pages/WhatToDoIfScammedPage').then(module => ({ default: module.WhatToDoIfScammedPage })));
const SecurityToolsPage = React.lazy(() => import('./pages/SecurityToolsPage').then(module => ({ default: module.SecurityToolsPage })));
const SeniorCitizenPage = React.lazy(() => import('./pages/SeniorCitizenModePage').then(module => ({ default: module.SeniorCitizenModePage })));
const StudentModePage = React.lazy(() => import('./pages/StudentModePage').then(module => ({ default: module.StudentModePage })));
const HelplineDirectoryPage = React.lazy(() => import('./pages/HelplineDirectoryPage').then(module => ({ default: module.HelplineDirectoryPage })));
const NearbyStationsPage = React.lazy(() => import('./pages/NearbyStationsPage').then(module => ({ default: module.NearbyStationsPage })));

export default function App() {
  const [activePage, setActivePage] = React.useState<ActivePage>('home');
  const [language, setLanguage] = React.useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('cybershield_lang') as LanguageCode;
      if (saved && TRANSLATIONS[saved]) return saved;
    } catch {}
    return 'en';
  });

  const [isSosOpen, setIsSosOpen] = React.useState<boolean>(false);

  const [accessibilitySettings, setAccessibilitySettings] = React.useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem('cybershield_a11y');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          dyslexicFont: parsed?.dyslexicFont === true,
          soundEnabled: parsed?.soundEnabled !== false,
        };
      }
    } catch {}
    return {
      dyslexicFont: false,
      soundEnabled: true,
    };
  });

  // Keep the interface in its light theme and discard any saved theme preference.
  React.useEffect(() => {
    document.documentElement.classList.remove('dark');
    try { localStorage.removeItem('cybershield_theme'); } catch {}
  }, []);

  // Keep browser and assistive technologies in sync with the selected language.
  React.useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Apply accessibility classes & persist
  React.useEffect(() => {
    if (accessibilitySettings.dyslexicFont) {
      document.documentElement.classList.add('font-dyslexic');
    } else {
      document.documentElement.classList.remove('font-dyslexic');
    }

    try {
      localStorage.setItem('cybershield_a11y', JSON.stringify(accessibilitySettings));
    } catch {}
  }, [accessibilitySettings.dyslexicFont]);

  const handleLanguageChange = (newLang: LanguageCode) => {
    setLanguage(newLang);
    try {
      localStorage.setItem('cybershield_lang', newLang);
    } catch {}
  };

  // Handle navigation
  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAccessibility = (newSettings: Partial<AccessibilitySettings>) => {
    setAccessibilitySettings(prev => ({ ...prev, ...newSettings }));
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--color-bg-white)] dark:bg-[#0D0B14] text-[var(--color-heading-navy)] dark:text-slate-100 transition-colors overflow-x-hidden w-full max-w-full text-base"
      style={{ backgroundColor: 'var(--color-bg-white)' }}
    >
      {/* Top Accessibility Bar */}
      <AccessibilityToolbar
        settings={accessibilitySettings}
        onUpdateSettings={handleUpdateAccessibility}
        language={language}
      />

      {/* Main Responsive Navbar */}
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenSOS={() => setIsSosOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 overflow-x-hidden">
        <React.Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading page…</div>}>
        {activePage === 'home' && (
          <HomePage 
            onNavigate={handleNavigate} 
            language={language} 
            onOpenSOS={() => setIsSosOpen(true)} 
          />
        )}
        {activePage === 'scams' && (
          <ScamAwarenessPage 
            language={language} 
            onOpenSOS={() => setIsSosOpen(true)} 
          />
        )}
        {activePage === 'quiz' && <QuizGamePage language={language} />}
        {activePage === 'emergency' && <WhatToDoIfScammedPage language={language} />}
        {activePage === 'tools' && <SecurityToolsPage language={language} />}
        {activePage === 'senior' && (
          <SeniorCitizenPage onOpenSOS={() => setIsSosOpen(true)} language={language} />
        )}
        {activePage === 'student' && <StudentModePage language={language} />}
        {activePage === 'helplines' && <HelplineDirectoryPage language={language} />}
        {activePage === 'stations' && <NearbyStationsPage language={language} />}
        </React.Suspense>
      </main>

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} onOpenSOS={() => setIsSosOpen(true)} />

      {/* Emergency SOS Modal */}
      <EmergencySOSModal
        isOpen={isSosOpen}
        onClose={() => setIsSosOpen(false)}
        onNavigate={handleNavigate}
      />

      {/* Floating Action Controls (Emergency SOS) */}
      <aside aria-label="Quick assistance actions" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
        {/* Sticky Floating SOS Button */}
        <button
          onClick={() => setIsSosOpen(true)}
          className="pointer-events-auto p-3.5 sm:px-5 sm:py-3.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm rounded-full sm:rounded-2xl shadow-2xl shadow-red-900/60 border-2 border-red-400 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Emergency Scam Helpline SOS"
          aria-label="Launch Emergency Scam Helpline SOS modal"
        >
          <PhoneCall className="w-5 h-5 animate-pulse" />
          <span className="hidden sm:inline">EMERGENCY SOS (1930)</span>
        </button>
      </aside>

    </div>
  );
}
