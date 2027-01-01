import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useMotionTemplate,
} from 'framer-motion';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import { SiLeetcode } from 'react-icons/si';
import HeroTerminal from './HeroTerminal';
import MagneticButton from '../ui/MagneticButton';

const SOCIALS = [
  { icon: FiGithub, label: 'GitHub', href: 'https://github.com/ankuj07' },
  { icon: FiLinkedin, label: 'LinkedIn', href: 'https://www.linkedin.com/in/ankuj-matre/' },
  { icon: SiLeetcode, label: 'LeetCode', href: 'https://leetcode.com/u/ankuj07/' },
];

// Deterministic floating micro-particles for subtle ambient life (GPU transform/opacity only)
const AMBIENT_PARTICLES = [
  { left: '8%', top: '76%', size: 3, duration: 8.5, delay: 0.2 },
  { left: '16%', top: '62%', size: 2, duration: 10.2, delay: 1.4 },
  { left: '24%', top: '84%', size: 3.5, duration: 9.1, delay: 0.8 },
  { left: '31%', top: '40%', size: 2.5, duration: 11.4, delay: 2.1 },
  { left: '39%', top: '78%', size: 2, duration: 7.8, delay: 0.5 },
  { left: '58%', top: '24%', size: 2.5, duration: 9.6, delay: 1.1 },
  { left: '66%', top: '68%', size: 3, duration: 8.9, delay: 2.4 },
  { left: '74%', top: '34%', size: 2, duration: 10.8, delay: 0.3 },
  { left: '82%', top: '56%', size: 3, duration: 9.4, delay: 1.8 },
  { left: '89%', top: '74%', size: 2.5, duration: 8.2, delay: 0.9 },
  { left: '93%', top: '30%', size: 2, duration: 11.0, delay: 1.6 },
  { left: '48%', top: '18%', size: 2, duration: 9.8, delay: 2.8 },
];

export default function HeroSection({ revealReady = true }) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef(null);
  const canShow = prefersReduced || revealReady;

  // Smooth spring-damped scroll parallax using numeric px (zero conflict, zero jitter/lag)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 34,
    mass: 0.25,
    restDelta: 0.001,
  });
  const textParallaxY = useTransform(smoothScroll, [0, 1], [0, 56]);
  const photoParallaxY = useTransform(smoothScroll, [0, 1], [0, 26]);
  const textParallaxScale = useTransform(smoothScroll, [0, 1], [1, 1.03]);

  // Smooth mouse-driven 3D parallax & cursor spotlight
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const cursorPxX = useMotionValue(640);
  const cursorPxY = useMotionValue(360);

  const springConfig = { stiffness: 120, damping: 26, mass: 0.55 };
  const mouseX = useSpring(rawMouseX, springConfig);
  const mouseY = useSpring(rawMouseY, springConfig);
  const spotX = useSpring(cursorPxX, { stiffness: 140, damping: 28 });
  const spotY = useSpring(cursorPxY, { stiffness: 140, damping: 28 });

  // Multi-layer depth offsets (back layer moves opposite, foreground cutout moves forward)
  const wordMouseX = useTransform(mouseX, [-1, 1], [18, -18]);
  const wordMouseY = useTransform(mouseY, [-1, 1], [10, -10]);
  const photoMouseX = useTransform(mouseX, [-1, 1], [-11, 11]);
  const photoMouseY = useTransform(mouseY, [-1, 1], [-6, 6]);
  const greetingMouseX = useTransform(mouseX, [-1, 1], [8, -8]);
  const greetingMouseY = useTransform(mouseY, [-1, 1], [4, -4]);
  const spotBackground = useMotionTemplate`radial-gradient(460px circle at ${spotX}px ${spotY}px, rgba(45, 212, 191, 0.13), transparent 72%)`;

  const handleMouseMove = (e) => {
    if (prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const relY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawMouseX.set(relX);
    rawMouseY.set(relY);
    cursorPxX.set(e.clientX - rect.left);
    cursorPxY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  const scrollToProjects = () => {
    const el = document.getElementById('work');
    if (el) {
      const top = el.getBoundingClientRect().top + window.pageYOffset - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full lg:min-h-screen bg-[#0A0F1F] overflow-x-clip flex flex-col lg:justify-between"
    >
      {/* Faint Architectural Blueprint Grid Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(rgba(45,212,191,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(45,212,191,0.08) 1px, transparent 1px)',
          backgroundSize: '96px 96px, 96px 96px, 24px 24px, 24px 24px',
          maskImage: 'radial-gradient(ellipse 82% 76% at 50% 48%, #000 32%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 82% 76% at 50% 48%, #000 32%, transparent 100%)',
        }}
      />

      {/* Interactive Cursor-Following Teal Spotlight Glow */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotBackground }}
          className="pointer-events-none absolute inset-0 z-[1] hidden lg:block"
        />
      )}

      {/* Subtle Scanning Light Line across Grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[2]">
        <div className="animate-grid-scan absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#2DD4BF]/35 to-transparent" />
      </div>

      {/* Zero-blur pure radial-gradient ambient glows (10x faster GPU scroll compositing) */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-36 -right-36 w-[760px] h-[760px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(45,212,191,0.16) 0%, rgba(45,212,191,0.06) 38%, rgba(10,15,31,0) 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px]"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { scale: [1, 1.09, 1], opacity: [0.8, 1, 0.8] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="w-full h-full rounded-full will-change-transform"
          style={{
            background:
              'radial-gradient(circle, rgba(45,212,191,0.12) 0%, rgba(45,212,191,0.04) 42%, rgba(10,15,31,0) 72%)',
          }}
        />
      </div>

      {/* Ambient Floating Micro-Particles */}
      {!prefersReduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
          {AMBIENT_PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
              animate={{
                y: [0, -44, 0],
                opacity: [0.15, 0.65, 0.15],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: p.delay,
              }}
              className="absolute rounded-full bg-[#2DD4BF] will-change-transform"
            />
          ))}
        </div>
      )}

      {/* CENTER BACKGROUND/FOREGROUND — unified flow stage on <lg (fixes detached portrait & huge gap), lg:contents dissolves wrapper for pixel-identical desktop */}
      <div className="hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0A0F1F] via-[#0A0F1F]/65 to-transparent z-20" aria-hidden="true" />
      {/* Extra seam anchored right under desktop cutout bottom edge when terminal expands hero height */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute inset-x-0 top-[86vh] h-[16vh] bg-gradient-to-t from-[#0A0F1F] via-[#0A0F1F]/80 to-transparent z-20"
      />

      {/* TOP ROW (z-30): HI, -> I'M -> ANKUJ locked with EQUAL visual ink spacing (no phase drift!) */}
      <div className="relative z-30 w-full max-w-[1680px] mx-auto px-4 sm:px-10 lg:px-14 pt-[76px] sm:pt-[94px] flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 sm:gap-4">
        <motion.div
          style={prefersReduced ? undefined : { x: greetingMouseX, y: greetingMouseY }}
          className="will-change-transform"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={canShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: prefersReduced ? 0 : 0.95, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="select-none flex flex-col items-start gap-1 sm:gap-2"
          >
            <motion.span
              initial={prefersReduced ? false : { opacity: 0, x: -30 }}
              animate={canShow ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
              transition={{ duration: prefersReduced ? 0 : 0.85, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="font-oswald uppercase text-[48px] min-[360px]:text-[56px] sm:text-[84px] lg:text-[106px] leading-[0.86] tracking-[0.02em] metallic-shimmer"
            >
              HI,
            </motion.span>
            <motion.span
              initial={prefersReduced ? false : { opacity: 0, x: -30 }}
              animate={canShow ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
              transition={{ duration: prefersReduced ? 0 : 0.85, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="font-oswald uppercase text-[36px] min-[360px]:text-[42px] sm:text-[62px] lg:text-[82px] leading-[0.86] tracking-[0.02em] metallic-shimmer pl-12 min-[360px]:pl-14 sm:pl-24 lg:pl-[108px]"
            >
              I&apos;M
            </motion.span>
          </motion.div>
        </motion.div>

        {/* Top-Right Status Badge with subtle idle float */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: -14 }}
          animate={
            prefersReduced
              ? { opacity: 1, y: 0 }
              : canShow
                ? { opacity: 1, y: [0, -3, 0] }
                : { opacity: 0, y: -14 }
          }
          transition={
            prefersReduced
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.85, delay: 0.44, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.3 },
                }
          }
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2 min-[360px]:px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/[0.05] backdrop-blur-xl border border-[#2DD4BF]/25 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5),0_0_20px_-12px_rgba(45,212,191,0.5)] shrink-0 mt-1"
        >
          <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0">
            {!prefersReduced && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2DD4BF] opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-[#2DD4BF] shadow-[0_0_10px_#2DD4BF]" />
          </span>
          <span className="text-[9.5px] min-[360px]:text-[10px] sm:text-xs font-semibold tracking-wide text-slate-200 whitespace-nowrap">
            Open to SDE / MERN Roles
          </span>
        </motion.div>
      </div>

      {/* CENTERPIECE STAGE: flow-locked ANKUJ + portrait on mobile & tablet (<lg), dissolves via lg:contents on desktop */}
      <div className="relative w-full h-[245px] min-[360px]:h-[275px] min-[375px]:h-[290px] min-[390px]:h-[315px] min-[425px]:h-[375px] sm:h-[500px] md:h-[540px] -mt-2 sm:-mt-8 lg:mt-0 lg:h-auto lg:contents flex items-end justify-center overflow-hidden lg:overflow-visible">
        {/* CENTER BACKGROUND LAYER (z-10): Separate scroll wrapper & mouse wrapper — NO conflicting animate.y! */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { y: textParallaxY, scale: textParallaxScale }
          }
          className="pointer-events-none select-none absolute inset-x-0 top-[14%] sm:top-[18%] lg:top-[calc(15vh+min(16.7vh,165px))] flex items-center justify-center z-10 px-2 will-change-transform"
        >
          <motion.div
            style={prefersReduced ? undefined : { x: wordMouseX, y: wordMouseY }}
            initial={prefersReduced ? false : { opacity: 0, scale: 1.07 }}
            animate={canShow ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.07 }}
            transition={{ duration: prefersReduced ? 0 : 1.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-full text-center will-change-transform"
          >
            <h1 className="font-oswald uppercase leading-[0.84] tracking-[0.06em] metallic-hero-word inline-block w-full m-0 text-[clamp(4.6rem,23vw,9.5rem)] sm:text-[clamp(6rem,20.5vw,13rem)] lg:text-[clamp(5.4rem,20.5vw,21rem)]">
              ANKUJ
            </h1>
          </motion.div>
        </motion.div>

        {/* CENTER FOREGROUND LAYER (z-20): Scroll wrapper -> Mouse wrapper -> Static <img> (ZERO jitter/lag!) */}
        <motion.div
          style={prefersReduced ? undefined : { y: photoParallaxY }}
          className="pointer-events-none relative lg:absolute lg:inset-x-0 lg:bottom-auto lg:top-[15vh] z-20 h-full lg:h-auto flex items-end justify-center will-change-transform"
        >
          <motion.div
            style={prefersReduced ? undefined : { x: photoMouseX, y: photoMouseY }}
            initial={prefersReduced ? false : { opacity: 0, y: 44, scale: 0.97 }}
            animate={canShow ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 44, scale: 0.97 }}
            transition={{ duration: prefersReduced ? 0 : 1.15, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="h-full lg:h-auto flex items-end justify-center will-change-transform"
          >
            <img
              src="/ankuj_cutout.webp"
              alt="Ankuj Matre"
              width={681}
              height={1024}
              draggable={false}
              fetchPriority="high"
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
              }}
              className="h-full lg:h-[85vh] lg:max-h-[840px] w-auto object-contain object-bottom select-none"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* BOTTOM ROW (z-30): Cleanly flows below centerpiece on <lg; exact original desktop positioning on lg+ */}
      <div className="relative z-30 w-full max-w-[1680px] mx-auto px-4 sm:px-10 lg:px-14 mt-0 lg:mt-auto pt-2 sm:pt-5 lg:pt-[235px] pb-5 sm:pb-6 lg:pb-4 flex flex-col sm:flex-row items-start justify-between gap-4 sm:gap-6">
        {/* Bottom-Left: Subtitle + Interactive Pill Buttons + Sleek Social Dock */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          animate={canShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
          transition={{ duration: prefersReduced ? 0 : 0.95, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3.5 sm:pt-4"
        >
          <p
            className="inline-flex items-center gap-2 font-semibold text-base sm:text-lg tracking-wide text-white sm:text-[#CBD5E1] px-3 py-1 -ml-1 sm:p-0 sm:ml-0 rounded-full bg-[#0A0F1F]/70 backdrop-blur-md border border-white/[0.10] sm:bg-transparent sm:backdrop-blur-none sm:border-transparent"
            style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" }}
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#2DD4BF] shadow-[0_0_8px_#2DD4BF] shrink-0" />
            MERN Stack Developer
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton maxOffset={10} fieldPadding={56} hoverScale={1.02}>
              <motion.button
                type="button"
                onClick={scrollToProjects}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="group relative overflow-hidden inline-flex items-center justify-center min-h-[38px] sm:min-h-[42px] px-6 py-2.5 rounded-full bg-[#2DD4BF] hover:bg-[#5eead4] text-[#0A0F1F] text-xs sm:text-sm font-extrabold tracking-tight transition-colors duration-200 shadow-[0_12px_28px_-8px_rgba(45,212,191,0.6)] cursor-pointer"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/45 to-transparent" />
                <span className="relative z-10">See my projects</span>
              </motion.button>
            </MagneticButton>

            <MagneticButton maxOffset={10} fieldPadding={54} hoverScale={1.02}>
              <motion.a
                href="/Ankuj_Matre_Resume.pdf"
                download="Ankuj_Matre_Resume.pdf"
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="inline-flex items-center justify-center min-h-[38px] sm:min-h-[42px] px-6 py-2.5 rounded-full border border-white/25 sm:border-white/20 bg-[#0A0F1F]/70 backdrop-blur-md sm:bg-white/[0.04] hover:border-[#2DD4BF]/60 hover:bg-[#2DD4BF]/10 text-white hover:text-[#2DD4BF] text-xs sm:text-sm font-semibold transition-colors duration-200"
              >
                Resume
              </motion.a>
            </MagneticButton>
          </div>

          <div className="inline-flex items-center gap-1.5 pt-1 p-1 rounded-full bg-[#0A0F1F]/70 backdrop-blur-md border border-white/[0.14] sm:bg-white/[0.03] sm:backdrop-blur-none sm:border-white/[0.08]">
            {SOCIALS.map((social) => {
              const Icon = social.icon;
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  whileHover={prefersReduced ? undefined : { y: -2, scale: 1.12 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#0A0F1F] hover:bg-[#2DD4BF] transition-colors duration-200"
                >
                  <Icon size={16} />
                </motion.a>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom-Right: Interactive Terminal; expands DOWNWARD */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 30 }}
          animate={canShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: prefersReduced ? 0 : 0.95, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
          className="w-full sm:w-auto sm:mt-5 lg:mt-5"
        >
          <HeroTerminal />
        </motion.div>
      </div>
    </section>
  );
}
