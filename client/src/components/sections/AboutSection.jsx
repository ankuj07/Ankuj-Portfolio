import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
  useMotionTemplate,
} from 'framer-motion';
import { FiCode, FiArrowRight } from 'react-icons/fi';
import { HiAcademicCap, HiLightBulb, HiRocketLaunch } from 'react-icons/hi2';

// 4 floating neon-glass identity cards orbiting the sitting character & glowing cube
const FLOATING_CARDS = [
  {
    id: 'cse',
    title: 'B.Tech',
    sub: 'Computer Science\nEngineer',
    icon: HiAcademicCap,
    iconColor: 'text-[#2DD4BF]',
    accentHex: '#2DD4BF',
    borderColor: 'border-[#38BDF8]/50 hover:border-[#2DD4BF]',
    glow: 'rgba(45, 212, 191, 0.38)',
    bgTint: 'linear-gradient(145deg, rgba(14, 165, 233, 0.16) 0%, rgba(4, 11, 26, 0.74) 70%)',
    posClass: 'lg:top-[9%] lg:left-[1%] xl:left-[2%]',
    tiltDeg: -5,
    depthX: -18,
    depthY: -12,
    floatY: [0, -7, 0],
    floatDur: 4.8,
    delay: 0,
  },
  {
    id: 'mern',
    title: 'MERN Stack',
    sub: 'Developer',
    icon: FiCode,
    iconColor: 'text-[#22D3EE]',
    accentHex: '#22D3EE',
    borderColor: 'border-[#38BDF8]/50 hover:border-[#22D3EE]',
    glow: 'rgba(34, 211, 238, 0.40)',
    bgTint: 'linear-gradient(145deg, rgba(34, 211, 238, 0.14) 0%, rgba(4, 11, 26, 0.74) 70%)',
    posClass: 'lg:top-[22%] lg:right-[1%] xl:right-[2%]',
    tiltDeg: 4,
    depthX: 20,
    depthY: -13,
    floatY: [0, -8, 0],
    floatDur: 5.2,
    delay: 0.35,
  },
  {
    id: 'dsa',
    title: 'DSA &',
    sub: 'Problem Solving',
    icon: HiLightBulb,
    iconColor: 'text-[#FDE047]',
    accentHex: '#FDE047',
    borderColor: 'border-[#38BDF8]/[0.42] hover:border-[#FDE047]/90',
    glow: 'rgba(253, 224, 71, 0.32)',
    bgTint: 'linear-gradient(145deg, rgba(56, 189, 248, 0.12) 0%, rgba(4, 11, 26, 0.76) 70%)',
    posClass: 'lg:bottom-[30%] lg:left-[-5%] xl:left-[-4%]',
    tiltDeg: -1,
    depthX: -22,
    depthY: 12,
    floatY: [0, 7, 0],
    floatDur: 5.5,
    delay: 0.65,
  },
  {
    id: 'projects',
    title: 'Building',
    sub: 'Real-World\nProjects',
    icon: HiRocketLaunch,
    iconColor: 'text-[#2DD4BF]',
    accentHex: '#38BDF8',
    borderColor: 'border-[#22D3EE]/[0.48] hover:border-[#2DD4BF]',
    glow: 'rgba(56, 189, 248, 0.40)',
    bgTint: 'linear-gradient(145deg, rgba(45, 212, 191, 0.15) 0%, rgba(4, 11, 26, 0.74) 70%)',
    posClass: 'lg:bottom-[15%] lg:right-[-2%] xl:right-[-1%]',
    tiltDeg: 2,
    depthX: 22,
    depthY: 10,
    floatY: [0, 7, 0],
    floatDur: 5.9,
    delay: 0.9,
  },
];

// Deterministic atmospheric starfield sparkles
const PARTICLES = [
  { left: '4%', top: '14%', size: 2.5, color: '#22D3EE', dur: 8.5, delay: 0.2 },
  { left: '10%', top: '42%', size: 2, color: '#38BDF8', dur: 10.6, delay: 1.4 },
  { left: '18%', top: '26%', size: 2.5, color: '#E0F2FE', dur: 7.8, delay: 0.5 },
  { left: '24%', top: '11%', size: 2, color: '#2DD4BF', dur: 9.8, delay: 2.1 },
  { left: '34%', top: '8%', size: 2.5, color: '#22D3EE', dur: 9.1, delay: 0.9 },
  { left: '42%', top: '64%', size: 2, color: '#38BDF8', dur: 11.2, delay: 0.4 },
  { left: '51%', top: '20%', size: 2.5, color: '#2DD4BF', dur: 8.6, delay: 2.4 },
  { left: '61%', top: '80%', size: 2, color: '#A78BFA', dur: 9.9, delay: 1.3 },
  { left: '72%', top: '14%', size: 3, color: '#38BDF8', dur: 9.0, delay: 0.6 },
  { left: '84%', top: '68%', size: 2.5, color: '#22D3EE', dur: 10.4, delay: 1.9 },
  { left: '91%', top: '34%', size: 2, color: '#A78BFA', dur: 8.2, delay: 0.8 },
  { left: '95%', top: '76%', size: 2.5, color: '#2DD4BF', dur: 10.1, delay: 2.2 },
];

function OrbitGlassCard({ card, mouseX, mouseY, prefersReduced, onHoverStart, onHoverEnd, className = '' }) {
  const Icon = card.icon;
  const x = useTransform(mouseX, [-1, 1], [card.depthX, -card.depthX]);
  const y = useTransform(mouseY, [-1, 1], [card.depthY, -card.depthY]);

  // Per-card cursor spotlight inside card (MotionValues avoid React re-renders on mousemove)
  const spotX = useMotionValue(75);
  const spotY = useMotionValue(40);
  const spotBg = useMotionTemplate`radial-gradient(150px circle at ${spotX}px ${spotY}px, ${card.glow}, transparent 70%)`;
  const [hovered, setHovered] = useState(false);

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spotX.set(e.clientX - rect.left);
    spotY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      style={prefersReduced ? undefined : { x, y }}
      className={`will-change-transform ${className}`}
    >
      <motion.div
        onMouseMove={handleCardMove}
        onMouseEnter={() => {
          setHovered(true);
          onHoverStart?.(card);
        }}
        onMouseLeave={() => {
          setHovered(false);
          onHoverEnd?.();
        }}
        animate={prefersReduced ? undefined : { y: card.floatY }}
        transition={{
          duration: card.floatDur,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: card.delay,
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.09, rotate: 0, y: -6 }}
        style={{
          rotate: prefersReduced ? 0 : card.tiltDeg,
          background: card.bgTint,
          boxShadow: hovered
            ? `0 24px 54px -14px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 0 36px -6px ${card.glow}`
            : `0 20px 46px -14px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 0 28px -10px ${card.glow}`,
        }}
        className={`group relative overflow-hidden rounded-2xl backdrop-blur-2xl border ${card.borderColor} px-4 py-3.5 w-full h-full lg:h-auto lg:w-[152px] xl:w-[162px] transition-[border-color,box-shadow] duration-300`}
      >
        {/* Cursor-tracking inner spotlight glow */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: spotBg,
          }}
        />
        {/* Diagonal glossy sheen sweep on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent motion-reduce:hidden"
        />
        {/* Active glowing status corner dot */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: card.accentHex, boxShadow: `0 0 8px ${card.accentHex}` }}
          className={`absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full transition-transform duration-300 ${
            hovered ? 'scale-150 opacity-100' : 'scale-100 opacity-50'
          }`}
        />

        <div className="relative z-10">
          <div className="mb-1.5 inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]">
            <Icon size={22} className={card.iconColor} />
          </div>
          <p className="text-[14.5px] font-bold text-white leading-tight tracking-tight">
            {card.title}
          </p>
          <p className="text-[11.5px] text-slate-200/90 font-medium mt-0.5 leading-snug whitespace-pre-line">
            {card.sub}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function AboutSection() {
  const sectionRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [hoveredAccent, setHoveredAccent] = useState(null);

  // Smooth slow spring-damped reversible scroll unfolding (numeric px — zero conflict with idle float!)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.45,
    restDelta: 0.001,
  });

  // Slow cinematic unfolding curves (100% reversible scrolling up & down!)
  const pillY = useTransform(smoothScroll, [0.02, 0.24], [36, 0]);
  const pillOp = useTransform(smoothScroll, [0.02, 0.22], [0.14, 1]);
  const pillScale = useTransform(smoothScroll, [0.02, 0.24], [0.88, 1]);

  const stageScale = useTransform(smoothScroll, [0.04, 0.36, 0.88], [0.84, 1, 0.96]);
  const stageOp = useTransform(smoothScroll, [0.04, 0.26], [0.18, 1]);
  const ringScrollY = useTransform(smoothScroll, [0, 1], [62, -52]);
  const ringRotateScroll = useTransform(smoothScroll, [0, 1], [-14, 14]);
  const charScrollY = useTransform(smoothScroll, [0, 1], [48, -32]);

  const cardsBloomOp = useTransform(smoothScroll, [0.10, 0.34], [0.1, 1]);
  const cardsBloomScale = useTransform(smoothScroll, [0.10, 0.36], [0.82, 1]);

  const headlineY = useTransform(smoothScroll, [0.06, 0.30], [44, 0]);
  const headlineOp = useTransform(smoothScroll, [0.06, 0.28], [0.14, 1]);
  const headlineScale = useTransform(smoothScroll, [0.06, 0.30], [0.94, 1]);

  const introY = useTransform(smoothScroll, [0.12, 0.36], [38, 0]);
  const introOp = useTransform(smoothScroll, [0.12, 0.34], [0.1, 1]);

  const ctaY = useTransform(smoothScroll, [0.16, 0.40], [30, 0]);
  const ctaOp = useTransform(smoothScroll, [0.16, 0.38], [0.1, 1]);

  const textScrollY = useTransform(smoothScroll, [0, 1], [34, -22]);

  // Mouse-driven true 3D tilt diorama + layered parallax + volumetric cursor spotlight
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const spotPxX = useMotionValue(420);
  const spotPxY = useMotionValue(360);

  const springCfg = { stiffness: 115, damping: 24, mass: 0.55 };
  const mouseX = useSpring(rawMouseX, springCfg);
  const mouseY = useSpring(rawMouseY, springCfg);
  const smoothSpotX = useSpring(spotPxX, { stiffness: 130, damping: 28 });
  const smoothSpotY = useSpring(spotPxY, { stiffness: 130, damping: 28 });

  // True 3D perspective stage tilt
  const stageRotateY = useTransform(mouseX, [-1, 1], [-6, 6]);
  const stageRotateX = useTransform(mouseY, [-1, 1], [4.5, -4.5]);
  // Distinct Z-depth parallax offsets
  const charX = useTransform(mouseX, [-1, 1], [-10, 10]);
  const charY = useTransform(mouseY, [-1, 1], [-6, 6]);
  const ringX = useTransform(mouseX, [-1, 1], [16, -16]);
  const ringY = useTransform(mouseY, [-1, 1], [10, -10]);
  const watermarkX = useTransform(mouseX, [-1, 1], [18, -18]);
  const watermarkY = useTransform(mouseY, [-1, 1], [10, -10]);

  const spotBg = useMotionTemplate`radial-gradient(560px circle at ${smoothSpotX}px ${smoothSpotY}px, rgba(34, 211, 238, 0.14), rgba(59, 130, 246, 0.06) 45%, transparent 72%)`;

  const handleMouseMove = (e) => {
    if (prefersReduced || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    rawMouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    rawMouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
    spotPxX.set(e.clientX - rect.left);
    spotPxY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  const scrollToProjects = () => {
    const el = document.getElementById('work');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const portalStrokeColor = hoveredAccent?.accentHex || '#22D3EE';
  const pulseActive = Boolean(hoveredAccent);

  return (
    <section
      id="about"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[calc(100vh-70px)] lg:min-h-[calc(100vh-76px)] [@media(min-height:820px)]:lg:min-h-[calc(100vh-70px)] pt-12 pb-10 lg:pt-7 lg:pb-6 [@media(min-height:820px)]:lg:pt-14 [@media(min-height:820px)]:lg:pb-12 flex flex-col justify-between overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #040914 0%, #020612 36%, #01040B 72%, #051126 92%, #071934 100%)',
      }}
    >
      {/* Top hairline glow divider between Home and About */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px z-20 bg-gradient-to-r from-transparent via-[#22d3ee]/45 to-transparent"
      />

      {/* Breathing Ambient Neon Atmosphere behind Left Character + Cube */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: pulseActive ? 1.12 : [1, 1.07, 1], opacity: pulseActive ? 1 : [0.85, 1, 0.85] }
        }
        transition={{ duration: pulseActive ? 0.4 : 7.5, repeat: pulseActive ? 0 : Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-[2%] left-[0%] w-[780px] h-[720px] rounded-full will-change-transform"
        style={{
          background: hoveredAccent
            ? `radial-gradient(circle, ${hoveredAccent.glow} 0%, rgba(34, 211, 238, 0.12) 36%, transparent 66%)`
            : 'radial-gradient(circle, rgba(14, 165, 233, 0.30) 0%, rgba(34, 211, 238, 0.12) 32%, transparent 66%)',
        }}
      />
      <motion.div
        aria-hidden="true"
        animate={prefersReduced ? undefined : { scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-[-6%] left-[4%] w-[740px] h-[340px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0, 212, 255, 0.44) 0%, rgba(14, 116, 255, 0.22) 36%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[16%] right-[-10%] w-[560px] h-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(59, 130, 246, 0.12) 0%, rgba(139, 92, 246, 0.08) 42%, transparent 72%)',
        }}
      />

      {/* Cursor-Reactive Volumetric Spotlight */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotBg }}
          className="pointer-events-none absolute inset-0 hidden lg:block"
        />
      )}

      {/* Drifting Floating "</>" Code Watermark Top-Right */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { x: watermarkX, y: watermarkY }}
        className="pointer-events-none select-none absolute top-[6%] right-[2.5%] sm:right-[4%] will-change-transform"
      >
        <motion.span
          animate={
            prefersReduced
              ? undefined
              : { y: [0, -10, 0], rotate: [0, 2.5, 0], opacity: [0.1, 0.18, 0.1] }
          }
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="font-mono font-bold text-[#38BDF8] tracking-tighter block leading-none"
          style={{ fontSize: 'clamp(6rem, 13.5vw, 12rem)' }}
        >
          &lt;/&gt;
        </motion.span>
      </motion.div>

      {/* Atmospheric Starfield Micro-Particles */}
      {!prefersReduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <motion.span
              key={i}
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
              animate={{ y: [0, -38, 0], opacity: [0.18, 0.9, 0.18], scale: [0.85, 1.3, 0.85] }}
              transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
              className="absolute rounded-full will-change-transform"
            />
          ))}
        </div>
      )}

      {/* Subtle Dark Rocky Horizon Silhouettes */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 140"
        className="pointer-events-none hidden md:block absolute bottom-0 left-0 w-[260px] lg:w-[320px] h-auto opacity-95"
      >
        <defs>
          <linearGradient id="rockLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0E1D33" />
            <stop offset="50%" stopColor="#060D1A" />
            <stop offset="100%" stopColor="#02050B" />
          </linearGradient>
        </defs>
        <path
          d="M0 140 L0 38 L52 46 L94 74 L132 70 L176 112 L252 126 L310 140 Z"
          fill="url(#rockLeft)"
        />
        <path
          d="M0 38 L52 46 L94 74 L132 70 L176 112"
          fill="none"
          stroke="rgba(56, 189, 248, 0.25)"
          strokeWidth="1.2"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 140"
        className="pointer-events-none hidden md:block absolute bottom-0 right-0 w-[260px] lg:w-[320px] h-auto opacity-95"
      >
        <defs>
          <linearGradient id="rockRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0F1F38" />
            <stop offset="55%" stopColor="#050B16" />
            <stop offset="100%" stopColor="#02050B" />
          </linearGradient>
        </defs>
        <path
          d="M320 140 L320 44 L268 58 L216 96 L158 118 L76 132 L24 140 Z"
          fill="url(#rockRight)"
        />
        <path
          d="M320 44 L268 58 L216 96 L158 118"
          fill="none"
          stroke="rgba(56, 189, 248, 0.2)"
          strokeWidth="1.2"
        />
      </svg>

      {/* Glossy Reflective Electric-Blue Horizon Floor Strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[52px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(14, 165, 233, 0.08) 0%, rgba(14, 165, 233, 0.22) 38%, rgba(4, 12, 26, 0.96) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#22D3EE]/70 to-transparent"
      />

      {/* Center Top Header Pill with Flanking Hairline Lines (slow scroll reveal) */}
      <motion.div
        style={prefersReduced ? undefined : { y: pillY, opacity: pillOp, scale: pillScale }}
        className="relative w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 mb-4 lg:mb-2 flex items-center justify-center gap-4 will-change-transform"
      >
        <span
          aria-hidden="true"
          className="hidden sm:block h-px w-24 md:w-40 bg-gradient-to-r from-transparent to-[#2DD4BF]/50"
        />
        <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#061124]/90 backdrop-blur-xl border border-[#2DD4BF]/40 shadow-[0_0_26px_-6px_rgba(45,212,191,0.65)]">
          <span className="relative flex h-2.5 w-2.5">
            {!prefersReduced && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2DD4BF] opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2DD4BF] shadow-[0_0_12px_#2DD4BF]" />
          </span>
          <span className="font-display font-bold text-sm sm:text-base tracking-wide text-white">
            About Me
          </span>
        </div>
        <span
          aria-hidden="true"
          className="hidden sm:block h-px w-24 md:w-40 bg-gradient-to-l from-transparent to-[#2DD4BF]/50"
        />
      </motion.div>

      {/* MAIN SCENE */}
      <div className="relative w-full max-w-[1380px] mx-auto px-5 sm:px-10 lg:px-12 my-auto">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-6 xl:gap-10 items-center">
          {/* LEFT: True 3D Tilt Diorama Stage — Rings BEHIND (z-0), Solid Cutout MIDDLE (z-10), Cards AROUND (z-20) */}
          <div className="lg:col-span-6 relative min-w-0" style={{ perspective: '1150px' }}>
            <motion.div
              style={
                prefersReduced
                  ? undefined
                  : {
                      scale: stageScale,
                      opacity: stageOp,
                      rotateY: stageRotateY,
                      rotateX: stageRotateX,
                      transformStyle: 'preserve-3d',
                    }
              }
              className="relative mx-auto w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[530px] [@media(min-height:820px)]:lg:max-w-[600px] aspect-[4/3.85] flex items-end justify-center will-change-transform"
            >
              {/* LAYER 1 (z-0): Scroll-parallax Portal Ring + Running Neon Plasma Energy Streaks */}
              <motion.div
                aria-hidden="true"
                style={prefersReduced ? undefined : { y: ringScrollY, rotate: ringRotateScroll }}
                className="pointer-events-none absolute inset-0 z-0 will-change-transform"
              >
                <motion.div
                  style={prefersReduced ? undefined : { x: ringX, y: ringY }}
                  className="absolute inset-0 flex items-center justify-center will-change-transform"
                >
                  <svg
                    viewBox="0 0 600 540"
                    className="absolute inset-0 w-full h-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="portalBig" x1="10%" y1="0%" x2="90%" y2="100%">
                        <stop offset="0%" stopColor={portalStrokeColor} stopOpacity="0.98" />
                        <stop offset="48%" stopColor="#0EA5E9" stopOpacity="0.88" />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity="0.22" />
                      </linearGradient>
                      <linearGradient id="swooshBright" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#00E5FF" stopOpacity="0" />
                        <stop offset="22%" stopColor={portalStrokeColor} stopOpacity="1" />
                        <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.98" />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                      </linearGradient>
                      <filter id="plasmaGlow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="6.5" result="blur1" />
                        <feGaussianBlur stdDeviation="2" result="blur2" />
                        <feMerge>
                          <feMergeNode in="blur1" />
                          <feMergeNode in="blur2" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Base glowing neon-blue circular portal arch behind sitting character */}
                    <circle
                      cx="306"
                      cy="242"
                      r="174"
                      fill="none"
                      stroke="url(#portalBig)"
                      strokeWidth={pulseActive ? 5.2 : 4}
                      filter="url(#plasmaGlow)"
                      opacity={pulseActive ? 1 : 0.9}
                      style={{ transition: 'stroke-width 0.35s ease, opacity 0.35s ease' }}
                    />

                    {/* Running luminous comet energy streak racing around the portal circle! */}
                    <circle
                      cx="306"
                      cy="242"
                      r="174"
                      fill="none"
                      stroke="#E0F2FE"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="115 985"
                      filter="url(#plasmaGlow)"
                      className="animate-plasma-flow"
                    />

                    {/* Main sweeping cyan plasma orbital arc */}
                    <path
                      d="M -6 218 C 118 358, 424 398, 594 252"
                      fill="none"
                      stroke="url(#swooshBright)"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      filter="url(#plasmaGlow)"
                    />

                    {/* Running energy streak gliding along the main plasma arc */}
                    <path
                      d="M -6 218 C 118 358, 424 398, 594 252"
                      fill="none"
                      stroke="#E0F2FE"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeDasharray="130 970"
                      filter="url(#plasmaGlow)"
                      className="animate-plasma-flow"
                    />

                    {/* Lower glowing ring orbiting cube base + slower counter streak */}
                    <path
                      d="M 48 394 C 168 474, 412 456, 514 374"
                      fill="none"
                      stroke="url(#swooshBright)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.72"
                      filter="url(#plasmaGlow)"
                    />
                    <path
                      d="M 48 394 C 168 474, 412 456, 514 374"
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeDasharray="90 1010"
                      className="animate-plasma-flow-slow"
                    />
                  </svg>

                  {/* Orbiting glowing dot pulsing strictly behind character */}
                  {!prefersReduced && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                      className="absolute w-[348px] h-[348px] hidden sm:block"
                      style={{ top: 'calc(50% - 196px)', left: 'calc(50% - 168px)' }}
                    >
                      <span
                        className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#E0F2FE]"
                        style={{ boxShadow: `0 0 14px 3px ${portalStrokeColor}` }}
                      />
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>

              {/* Soft Alive Laptop Coding Screen Glow Pulse (z-0 strictly behind laptop) */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: [0.22, 0.52, 0.22], scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute z-0 top-[36%] left-[44%] w-40 h-40 rounded-full will-change-transform"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(34, 211, 238, 0.45) 0%, transparent 72%)',
                  }}
                />
              )}

              {/* Pulsing Electric-Blue Neon Under-Cube Floor Bloom (z-0 behind cube/shoes) */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReduced
                    ? undefined
                    : { scale: pulseActive ? 1.12 : [0.96, 1.06, 0.96], opacity: pulseActive ? 1 : [0.78, 1, 0.78] }
                }
                transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute z-0 bottom-[3%] left-[44%] -translate-x-1/2 w-[78%] h-[68px] rounded-[100%] will-change-transform"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.60) 0%, rgba(14, 165, 233, 0.30) 42%, transparent 74%)',
                }}
              />

              {/* LAYER 2 (z-10): Scroll wrapper -> Mouse wrapper -> Gentle Alive Breathing Img (zero conflict!) */}
              <motion.div
                style={prefersReduced ? undefined : { y: charScrollY }}
                className="relative z-10 h-[106%] w-full flex items-end justify-center translate-y-[4%] will-change-transform"
              >
                <motion.div
                  style={prefersReduced ? undefined : { x: charX, y: charY }}
                  className="h-full w-full flex items-end justify-center will-change-transform"
                >
                  <motion.img
                    src="/avatar/about_cube.webp"
                    alt="Ankuj Matre sitting on a glowing code cube with laptop"
                    width={460}
                    height={630}
                    decoding="async"
                    draggable={false}
                    animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-auto max-w-full object-contain object-bottom select-none pointer-events-none"
                  />
                </motion.div>
              </motion.div>

              {/* LAYER 3 (z-20): Desktop 4 Interactive Orbiting Glass Cards (slow scroll bloom!) */}
              {FLOATING_CARDS.map((card) => (
                <motion.div
                  key={card.id}
                  style={prefersReduced ? undefined : { opacity: cardsBloomOp, scale: cardsBloomScale }}
                  className={`hidden lg:block absolute z-20 will-change-transform ${card.posClass}`}
                >
                  <OrbitGlassCard
                    card={card}
                    mouseX={mouseX}
                    mouseY={mouseY}
                    prefersReduced={prefersReduced}
                    onHoverStart={setHoveredAccent}
                    onHoverEnd={() => setHoveredAccent(null)}
                  />
                </motion.div>
              ))}
            </motion.div>

            {/* Mobile / Tablet Responsive 2×2 Grid */}
            <div className="grid grid-cols-2 gap-3 mt-6 lg:hidden">
              {FLOATING_CARDS.map((card) => (
                <OrbitGlassCard
                  key={card.id}
                  card={card}
                  mouseX={mouseX}
                  mouseY={mouseY}
                  prefersReduced={true}
                  className="h-full"
                />
              ))}
            </div>
          </div>

          {/* RIGHT: Shimmering Editorial Headline + Verbatim Intro + Magnetic CTA */}
          <motion.div
            style={prefersReduced ? undefined : { y: textScrollY }}
            className="lg:col-span-6 min-w-0 text-center lg:text-left lg:pl-4 will-change-transform"
          >
            {/* Massive Bold Headline: "Beyond The Code." with slow reversible scroll reveal */}
            <motion.h2
              style={
                prefersReduced
                  ? undefined
                  : { y: headlineY, opacity: headlineOp, scale: headlineScale }
              }
              className="font-display font-black tracking-[-0.03em] leading-[0.95] text-5xl sm:text-6xl lg:text-[4.9rem] xl:text-[5.75rem] mb-7 origin-bottom lg:origin-bottom-left will-change-transform"
            >
              <span className="block metallic-text">Beyond</span>
              <span className="block code-gradient-shimmer pb-1">The Code.</span>
            </motion.h2>

            {/* Verbatim Introduction Paragraphs */}
            <motion.div
              style={prefersReduced ? undefined : { y: introY, opacity: introOp }}
              className="space-y-5 text-slate-200/[0.92] text-[15.5px] sm:text-[17px] lg:text-[18px] leading-[1.72] max-w-[540px] mx-auto lg:mx-0 mb-9 will-change-transform"
            >
              <p>
                I&apos;m a Computer Science graduate passionate about building meaningful digital
                experiences. I enjoy exploring web technologies, solving programming problems, and
                turning ideas into functional products.
              </p>
              <p>
                My goal is to become a skilled{' '}
                <span className="text-[#2DD4BF] font-semibold">software engineer</span> and build
                products that solve{' '}
                <span className="text-[#22D3EE] font-semibold">real-world problems</span>.
              </p>
            </motion.div>

            {/* Bottom Action Row: Glowing Sheen Pill CTA + Divider + Identity / Location Meta */}
            <motion.div
              style={prefersReduced ? undefined : { y: ctaY, opacity: ctaOp }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-5 will-change-transform"
            >
              <motion.button
                type="button"
                onClick={scrollToProjects}
                whileHover={prefersReduced ? undefined : { scale: 1.05, y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="group relative overflow-hidden inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#061224]/[0.86] hover:bg-[#081A33] border border-[#2DD4BF]/60 hover:border-[#2DD4BF] text-white text-sm font-semibold shadow-[0_0_28px_-6px_rgba(45,212,191,0.6)] transition-colors duration-300 cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-[#2DD4BF]/30 to-transparent motion-reduce:hidden"
                />
                <span className="relative z-10">Explore My Projects</span>
                <motion.span
                  animate={prefersReduced ? undefined : { x: [0, 3, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#2DD4BF] text-[#040916]"
                >
                  <FiArrowRight size={15} strokeWidth={2.5} />
                </motion.span>
              </motion.button>

              <span
                aria-hidden="true"
                className="hidden sm:block h-8 w-px bg-gradient-to-b from-transparent via-white/30 to-transparent"
              />

              <div className="flex items-center gap-2.5 text-slate-300 text-xs sm:text-sm font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF] shadow-[0_0_8px_#2DD4BF]" />
                <span>B.Tech CSE &apos;26</span>
                <span className="text-slate-600">&bull;</span>
                <span>Bhopal, MP</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
