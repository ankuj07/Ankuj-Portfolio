import { useRef, useState } from 'react';
import { motion, useMotionValue, useMotionTemplate, useSpring, useTransform, useScroll, useReducedMotion } from 'framer-motion';
import { FiExternalLink, FiGithub, FiStar } from 'react-icons/fi';
import { FaCircle } from 'react-icons/fa';
import ScrollRevealStage from '../ui/ScrollRevealStage';
import MagneticButton from '../ui/MagneticButton';

// Preserves exact existing live demo URLs, GitHub links, real screenshots, descriptions & tech stack verbatim
const PROJECTS = [
  {
    id: 1,
    number: '01',
    name: 'EduSaarthi',
    tagline: 'Educational Resource Platform',
    category: 'MERN Stack Platform',
    description:
      'A full-stack MERN application serving as a centralized educational hub for students. Designed a RESTful API backend using Node.js and MongoDB.',
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB'],
    isFeatured: true,
    theme: 'cyan',
    displayUrl: 'edumyproject.netlify.app',
    screenshot: '/projects/edusaarthi.jpg',
    width: 1024,
    height: 490,
    liveUrl: 'https://edumyproject.netlify.app/',
    githubUrl: 'https://github.com/ankuj07',
  },
  {
    id: 2,
    number: '02',
    name: 'Thumblify',
    tagline: 'AI Thumbnail Generator',
    category: 'AI Thumbnail Generator',
    description:
      'AI-powered web app generating thumbnails from text prompts using Stability AI SDXL. Implemented state management with React Hooks and Tailwind CSS.',
    tech: ['React.js', 'Stability AI', 'Tailwind CSS', 'JavaScript'],
    isFeatured: false,
    theme: 'purple',
    displayUrl: 'thumblify-rose.vercel.app',
    screenshot: '/projects/thumblify.webp',
    width: 1024,
    height: 429,
    liveUrl: 'https://thumblify-rose.vercel.app/',
    githubUrl: 'https://github.com/ankuj07/thumblify',
  },
];

const CARD_THEMES = {
  cyan: {
    primary: '#2DD4BF',
    secondary: '#38BDF8',
    borderGrad:
      'linear-gradient(135deg, rgba(45, 212, 191, 0.65), rgba(56, 189, 248, 0.18), rgba(139, 92, 246, 0.25))',
    glowBg:
      'radial-gradient(circle, rgba(45, 212, 191, 0.24) 0%, rgba(56, 189, 248, 0.09) 44%, transparent 72%)',
    badgeClass: 'bg-[#2DD4BF]/[0.12] border-[#2DD4BF]/35 text-[#2DD4BF]',
    techClass: 'bg-[#2DD4BF]/[0.09] border-[#2DD4BF]/25 text-[#99F6E4]',
    dotClass: 'bg-[#2DD4BF] shadow-[0_0_10px_#2DD4BF]',
    numStroke: 'rgba(45, 212, 191, 0.52)',
    laptopBaseGlow: 'linear-gradient(90deg, transparent, rgba(45, 212, 191, 0.65), transparent)',
    btnPrimary:
      'bg-gradient-to-r from-[#2DD4BF] to-[#38BDF8] text-[#050814] shadow-[0_12px_28px_-8px_rgba(45,212,191,0.65)] hover:shadow-[0_16px_36px_-8px_rgba(45,212,191,0.88)]',
    spotRgba: 'rgba(45, 212, 191, 0.14)',
  },
  purple: {
    primary: '#A855F7',
    secondary: '#6366F1',
    borderGrad:
      'linear-gradient(135deg, rgba(168, 85, 247, 0.72), rgba(99, 102, 241, 0.25), rgba(45, 212, 191, 0.22))',
    glowBg:
      'radial-gradient(circle, rgba(139, 92, 246, 0.28) 0%, rgba(99, 102, 241, 0.12) 44%, transparent 72%)',
    badgeClass: 'bg-[#8B5CF6]/15 border-[#A855F7]/40 text-[#D8B4FE]',
    techClass: 'bg-[#8B5CF6]/[0.11] border-[#A855F7]/30 text-[#E9D5FF]',
    dotClass: 'bg-[#A855F7] shadow-[0_0_10px_#A855F7]',
    numStroke: 'rgba(168, 85, 247, 0.55)',
    laptopBaseGlow: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.75), transparent)',
    btnPrimary:
      'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-[0_12px_28px_-8px_rgba(139,92,246,0.7)] hover:shadow-[0_16px_36px_-8px_rgba(139,92,246,0.92)]',
    spotRgba: 'rgba(139, 92, 246, 0.16)',
  },
};

function ProjectCurveCard({ project, prefersReduced }) {
  const theme = CARD_THEMES[project.theme] || CARD_THEMES.cyan;
  const cardRef = useRef(null);
  const [glareActive, setGlareActive] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 160, damping: 24 });
  const my = useSpring(rawY, { stiffness: 160, damping: 24 });
  const rotateY = useTransform(mx, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(my, [-0.5, 0.5], [4, -4]);

  // MotionValues avoid React re-renders during continuous mousemove glare tracking
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(35);
  const glareBg = useMotionTemplate`radial-gradient(340px circle at ${glareX}% ${glareY}%, ${theme.spotRgba}, transparent 68%)`;

  const handleEnter = () => {
    if (prefersReduced) return;
    setGlareActive(true);
  };

  const handleMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px - 0.5);
    rawY.set(py - 0.5);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setGlareActive(false);
  };

  return (
    <div style={{ perspective: '1200px' }} className="relative w-full">
      {/* Soft ambient radial bloom behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 rounded-full opacity-90"
        style={{ background: theme.glowBg }}
      />

      <motion.article
        ref={cardRef}
        onMouseEnter={handleEnter}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={
          prefersReduced
            ? { background: theme.borderGrad }
            : { rotateX, rotateY, transformStyle: 'preserve-3d', background: theme.borderGrad }
        }
        className="relative rounded-[1.75rem] p-[1.5px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] will-change-transform group"
      >
        <div className="relative rounded-[calc(1.75rem-1.5px)] bg-[#080E1E]/[0.92] backdrop-blur-2xl p-5 sm:p-6 overflow-hidden">
          {/* Cursor glare overlay */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            style={{
              opacity: glareActive ? 1 : 0,
              background: glareBg,
            }}
          />

          <div className="relative z-20">
            {/* Top Card Meta: Number + Category + Featured */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-oswald text-2xl sm:text-3xl leading-none tracking-wide"
                  style={{ color: 'transparent', WebkitTextStroke: `1.2px ${theme.numStroke}` }}
                >
                  {project.number}
                </span>
                <span className="text-slate-600 font-mono text-xs">/</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-mono uppercase tracking-[0.16em] ${theme.badgeClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${theme.dotClass}`} />
                  {project.category}
                </span>
                {project.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-300/30 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
                    <FiStar size={10} /> Featured
                  </span>
                )}
              </div>

              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/[0.12] border border-emerald-400/30 text-emerald-300 text-[11px] font-bold uppercase tracking-wider shrink-0">
                <FaCircle size={5} /> Live
              </span>
            </div>

            {/* Laptop Mockup Housing Real Uncropped Screenshot */}
            <div className="mb-5">
              {/* Laptop Lid / Screen */}
              <div className="rounded-t-2xl border border-white/[0.12] bg-[#050814] overflow-hidden shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)]">
                {/* Slim Browser Chrome */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-white/[0.08] bg-[#0A1020]/95">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#FF5F56]/90" />
                    <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/90" />
                    <span className="w-2 h-2 rounded-full bg-[#27C93F]/90" />
                  </div>
                  <div className="flex-1 max-w-[240px] mx-auto px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.07] text-center">
                    <span className="font-mono text-[11px] text-slate-300 truncate block">
                      {project.displayUrl}
                    </span>
                  </div>
                  <span className="w-8 shrink-0" />
                </div>

                {/* Actual Screenshot — full uncropped aspect ratio */}
                <div className="relative w-full bg-[#050814] overflow-hidden">
                  <img
                    src={project.screenshot}
                    alt={`${project.name} screenshot`}
                    width={project.width}
                    height={project.height}
                    decoding="async"
                    loading="lazy"
                    className="block w-full h-auto object-cover object-top transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
                  />
                </div>
              </div>

              {/* Laptop Base Lip + Ambient Hinge Glow */}
              <div className="relative mx-auto w-[104%] -ml-[2%] h-2.5 rounded-b-xl bg-gradient-to-b from-slate-700/70 to-[#060A16] border-x border-b border-white/[0.12]">
                <span className="block mx-auto w-14 h-1 rounded-b-full bg-white/15" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 inset-x-4 h-[2px] opacity-80"
                  style={{ background: theme.laptopBaseGlow }}
                />
              </div>
            </div>

            {/* Title & Description */}
            <h3 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight leading-tight">
              {project.name}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5 mb-3">
              {project.tagline}
            </p>
            <p className="text-sm text-slate-300/95 leading-relaxed mb-4">
              {project.description}
            </p>

            {/* Tech Stack Pills */}
            <div className="flex flex-wrap gap-2 mb-5">
              {project.tech.map((item) => (
                <span
                  key={item}
                  className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-semibold tracking-wide ${theme.techClass}`}
                >
                  {item}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.08]">
              <MagneticButton maxOffset={10} fieldPadding={50} hoverScale={1.02}>
                <motion.a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  className={`group/btn relative overflow-hidden inline-flex items-center justify-center min-h-[44px] lg:min-h-0 gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080E1E] ${theme.btnPrimary}`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/35 to-transparent motion-reduce:hidden"
                  />
                  <span className="relative z-10">Live Demo</span>
                  <FiExternalLink size={14} className="relative z-10" />
                </motion.a>
              </MagneticButton>

              <MagneticButton maxOffset={9} fieldPadding={48} hoverScale={1.02}>
                <motion.a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                  className="inline-flex items-center justify-center min-h-[44px] lg:min-h-0 gap-2 px-5 py-2.5 rounded-full border border-white/20 bg-white/[0.04] hover:border-white/45 hover:bg-white/[0.09] text-white text-xs sm:text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080E1E]"
                >
                  <FiGithub size={15} />
                  <span>GitHub</span>
                </motion.a>
              </MagneticButton>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function WorkSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const prefersReduced = useReducedMotion();

  // Live scroll-linked S-curve line drawing (0 -> 1 smoothly from EduSaarthi -> Character -> Thumblify)
  const { scrollYProgress: curveScroll } = useScroll({
    target: stageRef,
    offset: ['start 85%', 'end 68%'],
  });
  const smoothCurve = useSpring(curveScroll, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
    restDelta: 0.001,
  });
  const curveLength = useTransform(smoothCurve, [0, 1], [0.06, 1]);
  const nodeMidOpacity = useTransform(smoothCurve, [0.38, 0.55], [0.15, 1]);
  const nodeEndOpacity = useTransform(smoothCurve, [0.78, 0.96], [0.15, 1]);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative w-full py-14 lg:py-16 scroll-mt-20 overflow-hidden bg-[#050814]"
    >
      {/* Subtle Ambient Radial Glows (Cyan-Teal & Electric Purple) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[6%] right-[-6%] w-[640px] h-[640px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(45, 212, 191, 0.14) 0%, rgba(56, 189, 248, 0.05) 44%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(45, 212, 191, 0.12) 0%, rgba(139, 92, 246, 0.12) 45%, transparent 74%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[2%] left-[-8%] w-[660px] h-[660px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(59, 130, 246, 0.06) 44%, transparent 72%)',
        }}
      />

      {/* Subtle Coordinate Dot Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse 84% 80% at 50% 48%, #000 24%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 84% 80% at 50% 48%, #000 24%, transparent 100%)',
        }}
      />

      {/* Top & Bottom Specular Hairlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#2DD4BF]/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/40 to-transparent"
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Top Pill Badge (matching About Me header style) */}
        <ScrollRevealStage direction="up" distance={26} startScale={0.95} className="flex items-center justify-center gap-4 mb-7 lg:mb-8">
          <span
            aria-hidden="true"
            className="hidden sm:block h-px w-24 md:w-40 bg-gradient-to-r from-transparent to-[#2DD4BF]/50"
          />
          <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#061124]/90 backdrop-blur-xl border border-[#2DD4BF]/40 shadow-[0_0_26px_-6px_rgba(45,212,191,0.6)]">
            <span className="relative flex h-2.5 w-2.5">
              {!prefersReduced && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2DD4BF] opacity-75" />
              )}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2DD4BF] shadow-[0_0_12px_#2DD4BF]" />
            </span>
            <span className="font-display font-bold text-sm sm:text-base tracking-wide text-white">
              Projects
            </span>
          </div>
          <span
            aria-hidden="true"
            className="hidden sm:block h-px w-24 md:w-40 bg-gradient-to-l from-transparent to-[#2DD4BF]/50"
          />
        </ScrollRevealStage>

        {/* TOP-LEFT HEADER */}
        <ScrollRevealStage direction="up" distance={34} startScale={0.96} className="text-center lg:text-left max-w-2xl mx-auto lg:mx-0 mb-12 lg:mb-4">
          <h2 className="font-display font-black tracking-[-0.03em] leading-[0.98] text-5xl sm:text-6xl lg:text-7xl mb-4">
            <span className="text-white">Selected </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(100deg, #2DD4BF 0%, #22D3EE 52%, #38BDF8 100%)',
              }}
            >
              Works.
            </span>
          </h2>

          <p className="text-slate-400 text-base sm:text-lg font-medium max-w-lg mx-auto lg:mx-0 leading-relaxed">
            Turning ideas into meaningful digital experiences.
          </p>
        </ScrollRevealStage>

        {/* VERTICAL S-CURVE FLOW STAGE */}
        <div ref={stageRef} className="relative flex flex-col gap-12 lg:gap-6">
          {/* Desktop Continuous Vertical Sweeping S-Curve Neon Circuit SVG (Live-drawn on Scroll, strictly BEHIND!) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 1620"
            preserveAspectRatio="none"
            className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0 overflow-visible"
          >
            <defs>
              <linearGradient id="workSCurveGrad" x1="80%" y1="0%" x2="20%" y2="100%">
                <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.95" />
                <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.98" />
              </linearGradient>
              <filter id="sCurveGlow" x="-30%" y="-10%" width="160%" height="120%">
                <feGaussianBlur stdDeviation="8" result="blur1" />
                <feGaussianBlur stdDeviation="2.5" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Faint guide track underneath */}
            <path
              d="M 940 80 C 1140 310, 1080 540, 620 790 C 160 1040, 80 1210, 320 1530"
              fill="none"
              stroke="url(#workSCurveGrad)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              opacity="0.18"
            />

            {/* Primary glowing S-curve LIVE-DRAWN as user scrolls! */}
            <motion.path
              d="M 940 80 C 1140 310, 1080 540, 620 790 C 160 1040, 80 1210, 320 1530"
              fill="none"
              stroke="url(#workSCurveGrad)"
              strokeWidth="3.8"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              filter="url(#sCurveGlow)"
              style={prefersReduced ? { pathLength: 1 } : { pathLength: curveLength }}
              opacity="0.92"
            />

            {/* Animated running neon energy streak flowing down the S-curve */}
            <path
              d="M 940 80 C 1140 310, 1080 540, 620 790 C 160 1040, 80 1210, 320 1530"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="2.6"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeDasharray="120 980"
              filter="url(#sCurveGlow)"
              className="animate-plasma-flow"
            />

            {/* Delicate secondary dotted circuit trace parallel to main curve */}
            <path
              d="M 960 65 C 1175 305, 1110 558, 636 812 C 180 1060, 105 1228, 344 1545"
              fill="none"
              stroke="url(#workSCurveGrad)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="4 14"
              opacity="0.4"
            />
          </svg>

          {/* True-circle HTML anchor nodes aligned to S-curve start/mid/end (prevents elliptical SVG stretch) */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute z-0 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2DD4BF]"
            style={{
              left: '78.3333%',
              top: '4.9383%',
              boxShadow: '0 0 12px 2px rgba(45, 212, 191, 0.85), 0 0 24px 4px rgba(45, 212, 191, 0.35)',
            }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute z-0 w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#38BDF8]"
            style={{
              left: '51.6667%',
              top: '48.7654%',
              boxShadow: '0 0 14px 2px rgba(56, 189, 248, 0.9), 0 0 28px 4px rgba(56, 189, 248, 0.35)',
              ...(prefersReduced ? undefined : { opacity: nodeMidOpacity }),
            }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute z-0 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8B5CF6]"
            style={{
              left: '26.6667%',
              top: '94.4444%',
              boxShadow: '0 0 12px 2px rgba(139, 92, 246, 0.9), 0 0 24px 4px rgba(139, 92, 246, 0.38)',
              ...(prefersReduced ? undefined : { opacity: nodeEndOpacity }),
            }}
          />

          {/* ROW 1 — UPPER-RIGHT: 01 / EduSaarthi (Mobile order: 2nd after Character!) */}
          <ScrollRevealStage
            direction="right"
            distance={52}
            startScale={0.93}
            endOffset="start 56%"
            className="relative z-10 order-2 lg:order-1 w-full lg:w-[58%] xl:w-[56%] lg:ml-auto lg:mt-4"
          >
            <ProjectCurveCard project={PROJECTS[0]} prefersReduced={prefersReduced} />
          </ScrollRevealStage>

          {/* ROW 2 — MIDDLE-CENTER: Exact Attached 3D Developer Character Cutout (Mobile order: 1st after Header!) */}
          <ScrollRevealStage
            direction="scale"
            startScale={0.9}
            endOffset="start 52%"
            className="relative z-10 order-1 lg:order-2 flex items-center justify-center py-2 lg:py-0 lg:mt-2 lg:mb-0"
          >
            <div className="relative flex items-center justify-center w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[430px]">
              {/* Soft radial cyan & electric-purple underglow behind the glowing </> cube */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[-4%] left-1/2 -translate-x-1/2 w-[92%] h-[62%] rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(45, 212, 191, 0.30) 0%, rgba(139, 92, 246, 0.24) 44%, transparent 74%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[74%] h-[28px] rounded-[100%]"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(45, 212, 191, 0.48) 0%, rgba(139, 92, 246, 0.26) 50%, transparent 76%)',
                }}
              />

              {/* Slow smooth floating animation (4s ease-in-out infinite) */}
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative will-change-transform flex items-center justify-center"
              >
                <img
                  src="/projects/developer_cube.webp"
                  alt="Ankuj Matre coding on a glowing code cube"
                  width={633}
                  height={852}
                  decoding="async"
                  loading="lazy"
                  draggable={false}
                  className="w-[270px] sm:w-[320px] lg:w-[360px] h-auto object-contain select-none pointer-events-none"
                />

                {/* Subtle Floating Glass Pill positioned above back graphic so BUILD. BREAK. REPEAT. stays fully visible */}
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
                  transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="absolute top-[13%] left-0 sm:-left-6 lg:-left-12 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#091124]/85 backdrop-blur-xl border border-[#2DD4BF]/35 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),0_0_22px_-8px_rgba(45,212,191,0.45)] whitespace-nowrap"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    {!prefersReduced && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2DD4BF] opacity-75" />
                    )}
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2DD4BF] shadow-[0_0_8px_#2DD4BF]" />
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-slate-100 tracking-wide">
                    Full-Stack &amp; AI Builds
                  </span>
                </motion.div>
              </motion.div>
            </div>
          </ScrollRevealStage>

          {/* ROW 3 — LOWER-LEFT: 02 / Thumblify (Mobile order: 3rd after EduSaarthi!) */}
          <ScrollRevealStage
            direction="left"
            distance={52}
            startScale={0.93}
            endOffset="start 56%"
            className="relative z-10 order-3 lg:order-3 w-full lg:w-[58%] xl:w-[56%] lg:mr-auto lg:mt-8"
          >
            <ProjectCurveCard project={PROJECTS[1]} prefersReduced={prefersReduced} />
          </ScrollRevealStage>
        </div>
      </div>
    </section>
  );
}
