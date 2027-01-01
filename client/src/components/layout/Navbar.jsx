import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { FiMenu, FiX, FiArrowUpRight } from 'react-icons/fi';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('home');
  const [hovered, setHovered] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  // Direct scroll-linked progress value (always 0 -> 1 cleanly across full page height)
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 280,
    damping: 36,
    restDelta: 0.001,
  });

  const handleScrollTo = (id) => {
    setActive(id);
    setMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const offset = 76;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + (window.scrollY || document.documentElement.scrollTop) - offset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    let rafId = null;
    let ticking = false;

    const updateScrollState = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const maxScroll = Math.max(1, docHeight - winHeight);
      const nextScrolled = scrollTop > 24;

      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      rawProgress.set(Math.min(1, Math.max(0, scrollTop / maxScroll)));

      let currentActive = 'home';
      const atBottom = winHeight + scrollTop >= docHeight - 48;
      if (atBottom) {
        currentActive = 'contact';
      } else {
        const triggerY = Math.max(170, winHeight * 0.28);
        for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
          const section = document.getElementById(NAV_LINKS[i].id);
          if (section) {
            const rect = section.getBoundingClientRect();
            if (rect.top <= triggerY) {
              currentActive = NAV_LINKS[i].id;
              break;
            }
          }
        }
      }
      setActive((prev) => (prev === currentActive ? prev : currentActive));
    };

    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(() => {
        ticking = false;
        rafId = null;
        updateScrollState();
      });
    };

    updateScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      ticking = false;
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [rawProgress]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-10 pt-3 sm:pt-3.5 pointer-events-none">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReduced ? 0 : 0.65, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-auto relative mx-auto max-w-[1620px] rounded-2xl border overflow-hidden transition-all duration-300 ${
          scrolled
            ? 'bg-[#0A0F1F]/90 backdrop-blur-2xl border-[#2DD4BF]/25 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.75),0_0_24px_-12px_rgba(45,212,191,0.3)] py-2 px-4 sm:px-5'
            : 'bg-[#0A0F1F]/65 backdrop-blur-xl border-white/[0.11] shadow-[0_14px_38px_-16px_rgba(0,0,0,0.6)] py-2.5 px-4 sm:px-5'
        }`}
      >
        {/* Soft top inner specular highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#2DD4BF]/45 to-transparent"
        />

        <div className="flex items-center justify-between gap-4">
          {/* Left: Monogram Badge + Brand Name */}
          <button
            type="button"
            onClick={() => handleScrollTo('home')}
            className="group flex items-center gap-2.5 rounded-xl cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0F1F]"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2DD4BF]/25 via-[#0F172A] to-[#0A0F1F] border border-[#2DD4BF]/40 shadow-[0_0_16px_-4px_rgba(45,212,191,0.45)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <span className="font-oswald text-sm tracking-wider text-[#2DD4BF]">AM</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#2DD4BF] ring-2 ring-[#0A0F1F]" />
            </span>
            <span className="font-display font-bold text-base sm:text-lg text-white tracking-tight group-hover:text-[#2DD4BF] transition-colors">
              Ankuj Matre
            </span>
          </button>

          {/* Center: Isolated Glass Pill Track with Gliding Active & Hover Indicators */}
          <nav
            onMouseLeave={() => setHovered(null)}
            className="isolate hidden lg:flex items-center gap-0.5 p-1 rounded-full bg-white/[0.035] border border-white/[0.08] shadow-inner"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive = active === link.id;
              const isHovered = hovered === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleScrollTo(link.id)}
                  onMouseEnter={() => setHovered(link.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-medium tracking-wide transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#0A0F1F] font-semibold'
                      : isHovered
                        ? 'text-white'
                        : 'text-slate-300/85 hover:text-white'
                  }`}
                >
                  {/* Hover glass ghost pill */}
                  {isHovered && !isActive && (
                    <motion.span
                      layoutId="nav-hover-pill"
                      className="pointer-events-none absolute inset-0 rounded-full bg-white/[0.09] border border-white/10 z-0"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {/* Solid glowing teal active pill */}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="pointer-events-none absolute inset-0 rounded-full bg-[#2DD4BF] shadow-[0_0_20px_-4px_rgba(45,212,191,0.75)] z-0"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Compact "Let's Talk" CTA (Desktop) + Mobile Menu Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={() => handleScrollTo('contact')}
              whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
              whileTap={prefersReduced ? undefined : { scale: 0.96 }}
              className="hidden lg:inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-[#2DD4BF]/[0.12] hover:bg-[#2DD4BF] border border-[#2DD4BF]/40 text-[#2DD4BF] hover:text-[#0A0F1F] text-xs font-bold tracking-wide transition-all duration-200 shadow-[0_0_20px_-8px_rgba(45,212,191,0.65)] cursor-pointer"
            >
              <span>Let&apos;s Talk</span>
              <FiArrowUpRight size={14} />
            </motion.button>

            <button
              type="button"
              className="lg:hidden w-11 h-11 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0F1F]"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <FiX size={18} /> : <FiMenu size={18} />}
            </button>
          </div>
        </div>

        {/* Scroll Progress Hairline along Bottom of Floating Navbar */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#2DD4BF]/40 via-[#2DD4BF] to-[#5eead4]"
          />
        )}
      </motion.div>

      {/* Mobile Glass Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto lg:hidden mt-2 mx-auto max-w-[1620px] rounded-2xl bg-[#0A0F1F]/95 backdrop-blur-2xl border border-white/[0.12] shadow-2xl overflow-hidden"
          >
            <div className="p-3 flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = active === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleScrollTo(link.id)}
                    className={`flex items-center justify-between text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-inset ${
                      isActive
                        ? 'bg-[#2DD4BF] text-[#0A0F1F] font-semibold shadow-[0_6px_18px_-6px_rgba(45,212,191,0.55)]'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#0A0F1F]" />}
                  </button>
                );
              })}

              {/* Mobile "Let's Talk" CTA matching Desktop Navbar */}
              <div className="pt-2 mt-1 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => handleScrollTo('contact')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2DD4BF]/[0.14] hover:bg-[#2DD4BF] border border-[#2DD4BF]/45 text-[#2DD4BF] hover:text-[#0A0F1F] text-sm font-bold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-inset"
                >
                  <span>Let&apos;s Talk</span>
                  <FiArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
