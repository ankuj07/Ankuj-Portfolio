import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import Navbar from './components/layout/Navbar';
import HeroSection from './components/sections/HeroSection';
import Footer from './components/layout/Footer';
import LoadingScreen from './components/ui/LoadingScreen';
import SnakeCursorTrail from './components/ui/SnakeCursorTrail';
import CursorEffectToggle from './components/ui/CursorEffectToggle';

const AboutSection = lazy(() => import('./components/sections/AboutSection'));
const WorkSection = lazy(() => import('./components/sections/WorkSection'));
const SkillsSection = lazy(() => import('./components/sections/SkillsSection'));
const EducationSection = lazy(() => import('./components/sections/EducationSection'));
const AchievementsSection = lazy(() => import('./components/sections/AchievementsSection'));
const ContactSection = lazy(() => import('./components/sections/ContactSection'));

const CURSOR_STORAGE_KEY = 'ankuj_cursor_effect';

function readCursorPref() {
  try {
    const saved = window.localStorage.getItem(CURSOR_STORAGE_KEY);
    if (saved === 'off') return false;
    return true; // Default ON for first-time visitors
  } catch {
    return true;
  }
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [heroReveal, setHeroReveal] = useState(false);
  const [cursorEffect, setCursorEffect] = useState(readCursorPref);

  // Always start fresh at the very top of #home on every page load / refresh
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const handleToggleCursor = useCallback(() => {
    setCursorEffect((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CURSOR_STORAGE_KEY, next ? 'on' : 'off');
      } catch {
        // Ignore storage errors (private mode)
      }
      return next;
    });
  }, []);

  const handleRevealStart = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setHeroReveal(true);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setShowLoader(false);
  }, []);

  return (
    <div className="bg-[#040711] text-slate-100 min-h-screen relative">
      {showLoader && (
        <LoadingScreen
          onRevealStart={handleRevealStart}
          onComplete={handleLoaderComplete}
        />
      )}

      {/* Cursor layer: SNAKE = glowing energy trail | PRO = clean minimal precision ring */}
      <SnakeCursorTrail mode={cursorEffect ? 'snake' : 'minimal'} enabled={heroReveal} />

      {/* Top-Right Gutter Emoji Cursor Switch (✨/🖱️ — hidden below lg to prevent mobile card overlap) */}
      {heroReveal && (
        <div className="hidden lg:block fixed top-[146px] right-2 lg:right-2.5 z-[900]">
          <CursorEffectToggle enabled={cursorEffect} onToggle={handleToggleCursor} />
        </div>
      )}

      {/* Subtle Unified Deep Navy Ambient Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] right-[-10%] w-[45%] h-[45%] rounded-full bg-[#2DD4BF]/[0.06] blur-[140px] animate-blob" />
        <div className="absolute bottom-[-15%] left-[-10%] w-[42%] h-[42%] rounded-full bg-indigo-500/[0.06] blur-[140px] animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main>
          <HeroSection revealReady={heroReveal} />
          <Suspense fallback={<div className="min-h-[400px]" aria-hidden="true" />}>
            <AboutSection />
            <WorkSection />
            <SkillsSection />
            <EducationSection />
            <AchievementsSection />
            <ContactSection />
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}
