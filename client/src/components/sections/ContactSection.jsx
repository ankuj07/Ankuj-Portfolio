import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  FiAlertCircle,
  FiCheck,
  FiChevronsRight,
  FiCode,
  FiCopy,
  FiDownload,
  FiExternalLink,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiPhone,
  FiRefreshCw,
  FiSend,
} from 'react-icons/fi';
import { FaFigma, FaGithub, FaNodeJs, FaReact } from 'react-icons/fa';
import { SiMongodb } from 'react-icons/si';
import MagneticButton from '../ui/MagneticButton';

const TECH_CHIPS = [
  { name: 'React', icon: FaReact, color: '#61DAFB', glow: 'rgba(97,218,251,0.45)' },
  { name: 'Node.js', icon: FaNodeJs, color: '#68A063', glow: 'rgba(104,160,99,0.45)' },
  { name: 'MongoDB', icon: SiMongodb, color: '#4DB33D', glow: 'rgba(77,179,61,0.45)' },
  { name: 'Code', icon: FiCode, color: '#38bdf8', glow: 'rgba(56,189,248,0.45)' },
  { name: 'GitHub', icon: FaGithub, color: '#F8FAFC', glow: 'rgba(248,250,252,0.35)' },
  { name: 'Figma', icon: FaFigma, color: '#A78BFA', glow: 'rgba(167,139,250,0.45)' },
];

const PARTICLES = [
  { left: '6%', top: '20%', size: 2.5, dur: 5.2, delay: 0.1, color: '#22d3ee' },
  { left: '14%', top: '70%', size: 2, dur: 4.7, delay: 0.9, color: '#38bdf8' },
  { left: '26%', top: '14%', size: 2, dur: 5.8, delay: 1.5, color: '#818cf8' },
  { left: '44%', top: '10%', size: 2.5, dur: 4.9, delay: 0.4, color: '#22d3ee' },
  { left: '72%', top: '16%', size: 2, dur: 5.5, delay: 1.2, color: '#a78bfa' },
  { left: '84%', top: '26%', size: 3, dur: 4.6, delay: 0.7, color: '#38bdf8' },
  { left: '92%', top: '62%', size: 2.5, dur: 5.3, delay: 1.8, color: '#a78bfa' },
  { left: '80%', top: '82%', size: 2, dur: 4.8, delay: 0.3, color: '#22d3ee' },
  { left: '34%', top: '86%', size: 2, dur: 5.9, delay: 1.4, color: '#38bdf8' },
  { left: '10%', top: '44%', size: 2, dur: 5.1, delay: 2.1, color: '#a78bfa' },
];

export default function ContactSection() {
  const sectionRef = useRef(null);
  const flipCardRef = useRef(null);
  const copyTimersRef = useRef({ email: null, phone: null });
  const prefersReduced = useReducedMotion();
  const isVisible = useInView(sectionRef, { once: false, amount: 0.05 });
  const isActive = isVisible && !prefersReduced;

  const [emailStatus, setEmailStatus] = useState('idle'); // 'idle' | 'copied' | 'error'
  const [phoneStatus, setPhoneStatus] = useState('idle');
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  // Motion-value foil tracking (zero React re-renders on mousemove!)
  const foilX = useMotionValue(50);
  const foilY = useMotionValue(50);
  const foilFrontOp = useMotionValue(0.32);
  const foilBackOp = useMotionValue(0.25);
  const foilFrontBg = useMotionTemplate`radial-gradient(420px circle at ${foilX}% ${foilY}%, rgba(34,211,238,0.18), rgba(139,92,246,0.08) 42%, transparent 72%)`;
  const foilBackBg = useMotionTemplate`radial-gradient(420px circle at ${foilX}% ${foilY}%, rgba(167,139,250,0.18), rgba(34,211,238,0.08) 42%, transparent 72%)`;

  const isFlipped = isHovered || isPinned;

  useEffect(() => {
    if (isFlipped) foilFrontOp.set(0.32);
    else foilBackOp.set(0.25);
  }, [isFlipped, foilFrontOp, foilBackOp]);

  // Clear pending copy feedback timers on unmount (CON-08)
  useEffect(() => {
    const timers = copyTimersRef.current;
    return () => {
      if (timers.email) clearTimeout(timers.email);
      if (timers.phone) clearTimeout(timers.phone);
    };
  }, []);

  // Live reversible scroll-linked entrance & depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.4,
  });

  const headerY = useTransform(smoothScroll, [0.02, 0.25], [32, 0]);
  const headerOp = useTransform(smoothScroll, [0.02, 0.22], [0.16, 1]);
  const stageY = useTransform(smoothScroll, [0.04, 0.36, 0.9], [46, 0, -24]);
  const stageScale = useTransform(smoothScroll, [0.04, 0.36], [0.93, 1]);

  const handleCopy = async (e, value, type) => {
    e.stopPropagation();
    const isEmail = type === 'email';
    const setStatus = isEmail ? setEmailStatus : setPhoneStatus;
    const timerKey = isEmail ? 'email' : 'phone';
    const timers = copyTimersRef.current;

    if (timers[timerKey]) {
      clearTimeout(timers[timerKey]);
      timers[timerKey] = null;
    }

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('error');
    }

    timers[timerKey] = setTimeout(() => {
      setStatus('idle');
      timers[timerKey] = null;
    }, 2000);
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    foilX.set(((e.clientX - rect.left) / rect.width) * 100);
    foilY.set(((e.clientY - rect.top) / rect.height) * 100);
    foilFrontOp.set(isFlipped ? 0.32 : 1);
    foilBackOp.set(isFlipped ? 1 : 0.25);
  };

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'mouse') setIsHovered(true);
  };

  const handlePointerLeave = (e) => {
    if (e.pointerType === 'mouse') {
      setIsHovered(false);
      foilFrontOp.set(0.32);
      foilBackOp.set(0.25);
    }
  };

  const handleToggleFlip = () => {
    setIsPinned((prev) => !prev);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full py-14 lg:py-16 [@media(min-width:1024px)_and_(max-height:819px)]:py-4 scroll-mt-20 overflow-hidden bg-[#040711] text-white"
    >
      {/* Top & bottom hairline glow dividers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#22d3ee]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6]/35 to-transparent"
      />

      {/* Futuristic Architectural Vertical Pillars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.2]">
        <div className="absolute left-[7%] inset-y-0 w-px bg-gradient-to-b from-transparent via-[#22d3ee]/45 to-transparent" />
        <div className="absolute left-[18%] inset-y-0 w-px bg-gradient-to-b from-transparent via-[#38bdf8]/25 to-transparent" />
        <div className="absolute right-[16%] inset-y-0 w-px bg-gradient-to-b from-transparent via-[#8b5cf6]/30 to-transparent" />
        <div className="absolute right-[6%] inset-y-0 w-px bg-gradient-to-b from-transparent via-[#22d3ee]/35 to-transparent" />
      </div>

      {/* Seamless Synchronized Atmospheric Spotlights (shift smoothly cyan -> cyan+violet as 3D card turns) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[12%] left-[4%] w-[640px] h-[640px]"
        style={{
          background: isFlipped
            ? 'radial-gradient(circle, rgba(139,92,246,0.16) 0%, rgba(56,189,248,0.09) 38%, transparent 68%)'
            : 'radial-gradient(circle, rgba(34,211,238,0.18) 0%, rgba(14,165,233,0.08) 38%, transparent 68%)',
          transition: prefersReduced ? 'none' : 'background 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[4%] right-[0%] w-[620px] h-[620px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139,92,246,0.14) 0%, rgba(56,189,248,0.06) 42%, transparent 70%)',
        }}
      />

      {/* Reflective Perspective Floor Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[210px] opacity-[0.26]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(34,211,238,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.22) 1px, transparent 1px)',
          backgroundSize: '54px 54px',
          transform: 'perspective(460px) rotateX(68deg)',
          transformOrigin: '50% 100%',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.92) 10%, transparent 96%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.92) 10%, transparent 96%)',
        }}
      />

      {/* Subtle Floating 3D Glass Tech Cubes (desktop atmosphere) */}
      <motion.div
        aria-hidden="true"
        animate={isActive ? { y: [0, -10, 0], rotate: [12, 16, 12] } : undefined}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden xl:flex pointer-events-none absolute right-[4%] top-[24%] w-16 h-16 rounded-2xl bg-gradient-to-br from-[#38bdf8]/[0.18] to-[#8b5cf6]/[0.16] border border-[#38bdf8]/40 backdrop-blur-xl items-center justify-center shadow-[0_0_32px_-4px_rgba(56,189,248,0.45)]"
      >
        {isFlipped ? (
          <FiMail size={26} className="text-violet-200" />
        ) : (
          <FiCode size={26} className="text-sky-200" />
        )}
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={isActive ? { y: [0, 8, 0], rotate: [-8, -12, -8] } : undefined}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
        className="hidden xl:flex pointer-events-none absolute left-[4%] bottom-[20%] w-14 h-14 rounded-2xl bg-gradient-to-br from-[#22d3ee]/[0.16] to-[#0ea5e9]/[0.12] border border-[#22d3ee]/35 backdrop-blur-xl items-center justify-center shadow-[0_0_26px_-6px_rgba(34,211,238,0.45)]"
      >
        <FiCode size={22} className="text-cyan-200" />
      </motion.div>

      {/* Atmospheric Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
            }}
            animate={
              isActive
                ? { y: [0, -14, 0], opacity: [0.22, 0.85, 0.22] }
                : undefined
            }
            transition={{
              duration: p.dur,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Top Center Header (live reversible scroll glide) */}
        <motion.div
          style={prefersReduced ? undefined : { y: headerY, opacity: headerOp }}
          className="text-center max-w-2xl mx-auto mb-7 lg:mb-8 [@media(min-width:1024px)_and_(max-height:819px)]:mb-3 flex flex-col items-center will-change-transform"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] backdrop-blur-xl text-[11px] font-mono font-bold uppercase tracking-[0.24em] text-cyan-300 mb-4 [@media(min-width:1024px)_and_(max-height:819px)]:mb-1.5 shadow-[0_0_24px_-8px_rgba(34,211,238,0.5)]">
            <span className="relative flex h-2.5 w-2.5">
              {isActive && (
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-[#22d3ee] opacity-75" />
              )}
              <span
                className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22d3ee]"
                style={{ boxShadow: '0 0 12px #22d3ee' }}
              />
            </span>
            Contact
          </div>

          <h2 className="font-display font-black tracking-[-0.03em] leading-[1.03] text-4xl sm:text-5xl lg:text-[54px] [@media(min-width:1024px)_and_(max-height:819px)]:text-[40px] mb-3 [@media(min-width:1024px)_and_(max-height:819px)]:mb-1">
            <span className="text-white">Let&apos;s Work </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(100deg, #22d3ee 0%, #38bdf8 52%, #a78bfa 100%)',
              }}
            >
              Together.
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base lg:text-[17px] [@media(min-width:1024px)_and_(max-height:819px)]:text-[14.5px] font-medium leading-relaxed">
            Hover or click the 3D card to reveal contact details &amp; download my resume.
          </p>
        </motion.div>

        {/* FULL-STAGE UNIFIED 3D ROTATING IDENTITY CARD */}
        <motion.div
          style={prefersReduced ? undefined : { y: stageY, scale: stageScale }}
          className="relative will-change-transform"
        >
          {/* Ambient Sweeping Illuminated Stage Floor Ring beneath the rotating 3D card */}
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-[1160px] h-[96px] z-0"
          >
            <svg viewBox="0 0 1100 96" className="w-full h-full overflow-visible" fill="none">
              <defs>
                <filter id="contactFloorGlow" x="-10%" y="-60%" width="120%" height="220%">
                  <feGaussianBlur stdDeviation="5" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="contactRingGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.15" />
                  <stop offset="28%" stopColor={isFlipped ? '#a78bfa' : '#22d3ee'} stopOpacity="0.88" />
                  <stop offset="52%" stopColor="#38bdf8" stopOpacity="0.9" />
                  <stop offset="82%" stopColor={isFlipped ? '#22d3ee' : '#a78bfa'} stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              <ellipse
                cx="550"
                cy="48"
                rx="520"
                ry="32"
                stroke="url(#contactRingGrad)"
                strokeWidth="2.2"
                filter="url(#contactFloorGlow)"
              />
              <ellipse
                cx="550"
                cy="48"
                rx="430"
                ry="23"
                stroke="#38bdf8"
                strokeWidth="1"
                strokeOpacity="0.32"
                strokeDasharray="24 14"
              />
            </svg>
          </div>

          {/* Synchronized Floor Contact Shadow directly reacting to the flip angle */}
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[78%] h-[42px] rounded-full blur-2xl z-0"
            style={{
              background: isFlipped
                ? 'radial-gradient(ellipse, rgba(139,92,246,0.34) 0%, rgba(34,211,238,0.18) 52%, transparent 78%)'
                : 'radial-gradient(ellipse, rgba(34,211,238,0.36) 0%, rgba(56,189,248,0.18) 52%, transparent 78%)',
              transition: prefersReduced ? 'none' : 'background 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />

          {/* STATIC OUTER PERSPECTIVE HIT-BOX (prevents hover jitter while child rotates 180deg!) */}
          <div
            ref={flipCardRef}
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label="Flip developer contact card"
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            onMouseMove={handleCardMove}
            onClick={handleToggleFlip}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleFlip();
              }
            }}
            className="relative z-10 w-full cursor-pointer select-none rounded-[2rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-4 focus-visible:ring-offset-[#040711]"
            style={{ perspective: '1800px' }}
          >
            {/* ONE UNIFIED 3D OBJECT: BOTH Characters + BOTH Glass Cards rotate physically together! */}
            <motion.div
              className="relative w-full h-[730px] sm:h-[795px] lg:h-[520px] xl:h-[545px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[468px] will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{
                duration: prefersReduced ? 0.01 : 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* ==================== UNIFIED FRONT FACE (0deg) ==================== */}
              <div
                aria-hidden={isFlipped}
                className={`absolute inset-0 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center ${
                  isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                }`}
                style={{
                  transform: 'rotateY(0deg) translateZ(0px)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* FRONT LEFT: Attached Standing Headphones Character + Cyan Portal Ring */}
                <div className="lg:col-span-5 relative flex flex-col items-center justify-end h-[335px] sm:h-[385px] lg:h-full">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[275px] h-[275px] sm:w-[330px] sm:h-[330px] lg:w-[400px] lg:h-[400px] [@media(min-width:1024px)_and_(max-height:819px)]:w-[348px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[348px] rounded-full flex items-center justify-center"
                  >
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(34,211,238,0.24) 0%, rgba(56,189,248,0.10) 44%, transparent 70%)',
                      }}
                    />
                    <div className="absolute inset-4 rounded-full border border-dashed border-[#22d3ee]/45" />
                    <div
                      className="absolute inset-8 rounded-full border-2 border-[#22d3ee]/70"
                      style={{
                        boxShadow:
                          '0 0 38px rgba(34,211,238,0.48), inset 0 0 26px rgba(56,189,248,0.24)',
                      }}
                    />
                  </div>

                  {/* Subtle Editorial Tag attached to front face */}
                  <div
                    aria-hidden="true"
                    className="hidden xl:block pointer-events-none absolute -left-8 top-[16%] -rotate-6 text-left select-none"
                  >
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-cyan-300/60 leading-loose">
                      Code
                      <br />
                      Create
                      <br />
                      Innovate
                    </p>
                  </div>

                  {/* Soft Cyan Ground Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[220px] sm:w-[270px] h-[30px] rounded-full blur-md"
                    style={{
                      background:
                        'radial-gradient(ellipse, rgba(34,211,238,0.44) 0%, rgba(56,189,248,0.18) 54%, transparent 78%)',
                    }}
                  />

                  <img
                    src="/assets/contact_front_character.webp"
                    alt="Ankuj Matre with headphones"
                    width={363}
                    height={921}
                    decoding="async"
                    loading="lazy"
                    className="relative z-10 h-[325px] sm:h-[375px] lg:h-[510px] xl:h-[535px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[452px] w-auto object-contain select-none pointer-events-none"
                    style={{
                      filter:
                        'drop-shadow(0 0 26px rgba(34,211,238,0.38)) drop-shadow(0 18px 28px rgba(0,0,0,0.75))',
                    }}
                    draggable={false}
                  />
                </div>

                {/* FRONT RIGHT: Glass Identity Card */}
                <div className="lg:col-span-7 min-w-0 h-[375px] sm:h-[390px] lg:h-[435px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[424px]">
                  <div
                    className="relative h-full w-full rounded-[2rem] overflow-hidden p-6 sm:p-10 lg:p-11 [@media(min-width:1024px)_and_(max-height:819px)]:p-8 flex flex-col justify-between bg-gradient-to-br from-[#07152e]/[0.94] via-[#060f22]/[0.96] to-[#0a1430]/[0.94] backdrop-blur-2xl"
                    style={{
                      border: '1.5px solid rgba(34,211,238,0.5)',
                      boxShadow:
                        '0 28px 70px -20px rgba(0,0,0,0.88), 0 0 42px -12px rgba(34,211,238,0.34), inset 0 1px 0 rgba(255,255,255,0.18)',
                    }}
                  >
                    {/* Glowing corner radial highlights */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(34,211,238,0.18) 0%, transparent 70%)',
                      }}
                    />

                    {/* Cursor-tracking Holographic Foil Sheen */}
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: foilFrontOp,
                        background: foilFrontBg,
                      }}
                    />

                    {/* Top Bar */}
                    <div className="relative z-10 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10b981]/[0.14] border border-[#34d399]/40 text-emerald-300 text-xs font-bold tracking-wide shadow-[0_0_20px_-6px_rgba(52,211,153,0.65)]">
                          <span className={`w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] motion-reduce:animate-none ${isActive ? 'animate-pulse' : ''}`} />
                          Open to Connect
                        </span>

                        <svg
                          aria-hidden="true"
                          viewBox="0 0 64 20"
                          className="hidden sm:block w-14 h-5 text-[#22d3ee]/75"
                          fill="none"
                        >
                          <path
                            d="M2 10h16l4-7 5 14 4-10 3 3h28"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>

                      <span className="hidden sm:inline-block font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300/80">
                        Identity Card
                      </span>
                    </div>

                    {/* Center Identity Block */}
                    <div className="relative z-10 my-auto py-4">
                      <h3 className="font-display font-black tracking-[-0.03em] leading-[1.02] text-4xl sm:text-6xl lg:text-[62px] mb-3">
                        <span className="text-white">Ankuj </span>
                        <span
                          className="bg-clip-text text-transparent"
                          style={{
                            backgroundImage:
                              'linear-gradient(100deg, #22d3ee 0%, #38bdf8 55%, #818cf8 100%)',
                          }}
                        >
                          Matre
                        </span>
                      </h3>
                      <p className="text-slate-300 font-medium text-[14.5px] sm:text-xl tracking-wide mb-5 sm:mb-6">
                        MERN Stack Developer &bull;{' '}
                        <span className="whitespace-nowrap">Bhopal, MP</span>
                      </p>

                      {/* Glowing Tech Stack Glass Icon Strip (all 6 icons in ONE crisp row!) */}
                      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-3">
                        {TECH_CHIPS.map((tech) => {
                          const Icon = tech.icon;
                          return (
                            <div
                              key={tech.name}
                              title={tech.name}
                              className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center backdrop-blur-md transition-transform duration-200 hover:scale-110 motion-reduce:hover:scale-100 motion-reduce:transition-none"
                              style={{ boxShadow: `0 0 18px -8px ${tech.glow}` }}
                            >
                              <Icon
                                size={18}
                                className="sm:w-5 sm:h-5"
                                style={{ color: tech.color }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom Flip Hint */}
                    <div className="relative z-10 flex items-center justify-center gap-2 pt-3 border-t border-white/[0.08]">
                      <FiRefreshCw size={13} className="text-[#22d3ee]" />
                      <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-wider text-slate-300">
                        Hover / Tap to Flip
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ==================== UNIFIED BACK FACE (180deg — un-mirrored!) ==================== */}
              <div
                aria-hidden={!isFlipped}
                inert={!isFlipped ? true : undefined}
                className={`absolute inset-0 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center ${
                  isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                style={{
                  transform: 'rotateY(180deg) translateZ(0px)',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* BACK LEFT: Attached Sitting Pointing Character + Violet-Cyan Portal Ring */}
                <div className="lg:col-span-5 relative flex flex-col items-center justify-end h-[335px] sm:h-[385px] lg:h-full">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[275px] h-[275px] sm:w-[330px] sm:h-[330px] lg:w-[400px] lg:h-[400px] [@media(min-width:1024px)_and_(max-height:819px)]:w-[348px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[348px] rounded-full flex items-center justify-center"
                  >
                    <div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(139,92,246,0.24) 0%, rgba(56,189,248,0.10) 44%, transparent 70%)',
                      }}
                    />
                    <div className="absolute inset-4 rounded-full border border-dashed border-[#a78bfa]/45" />
                    <div
                      className="absolute inset-8 rounded-full border-2 border-[#a78bfa]/65"
                      style={{
                        boxShadow:
                          '0 0 38px rgba(167,139,250,0.45), inset 0 0 26px rgba(56,189,248,0.22)',
                      }}
                    />
                  </div>

                  {/* Subtle Editorial Tag attached to back face */}
                  <div
                    aria-hidden="true"
                    className="hidden xl:block pointer-events-none absolute -left-8 top-[16%] -rotate-6 text-left select-none"
                  >
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-violet-300/65 leading-loose">
                      Feel Free
                      <br />
                      to Reach Out!
                    </p>
                  </div>

                  {/* Soft Violet-Cyan Ground Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[240px] sm:w-[290px] h-[30px] rounded-full blur-md"
                    style={{
                      background:
                        'radial-gradient(ellipse, rgba(139,92,246,0.42) 0%, rgba(34,211,238,0.18) 54%, transparent 78%)',
                    }}
                  />

                  <img
                    src="/assets/contact_back_character.webp"
                    alt="Ankuj Matre pointing to contact details"
                    width={623}
                    height={883}
                    decoding="async"
                    loading="lazy"
                    className="relative z-10 h-[310px] sm:h-[360px] lg:h-[485px] xl:h-[510px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[436px] w-auto max-w-full object-contain select-none pointer-events-none"
                    style={{
                      filter:
                        'drop-shadow(0 0 26px rgba(139,92,246,0.4)) drop-shadow(0 18px 28px rgba(0,0,0,0.78))',
                    }}
                    draggable={false}
                  />
                </div>

                {/* BACK RIGHT: Glass Contact Details Card */}
                <div className="lg:col-span-7 min-w-0 h-[375px] sm:h-[390px] lg:h-[435px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[424px]">
                  <div
                    className="relative h-full w-full rounded-[2rem] overflow-hidden px-3.5 py-4 sm:p-9 lg:p-10 [@media(min-width:1024px)_and_(max-height:819px)]:p-6 flex flex-col justify-between bg-gradient-to-br from-[#07142b]/[0.95] via-[#060d20]/[0.97] to-[#121130]/[0.95] backdrop-blur-2xl"
                    style={{
                      border: '1.5px solid rgba(167,139,250,0.48)',
                      boxShadow:
                        '0 28px 70px -20px rgba(0,0,0,0.9), 0 0 44px -12px rgba(139,92,246,0.34), inset 0 1px 0 rgba(255,255,255,0.18)',
                    }}
                  >
                    {/* Ambient corner glows */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(167,139,250,0.22) 0%, transparent 70%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(34,211,238,0.18) 0%, transparent 70%)',
                      }}
                    />

                    {/* Cursor-tracking Holographic Foil Sheen */}
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                      style={{
                        opacity: foilBackOp,
                        background: foilBackBg,
                      }}
                    />

                    {/* Back Header (isolate + translateZ(1px) prevents Chromium 3D backdrop-blur paint drop — CON-07) */}
                    <div
                      className="relative z-10 isolate flex items-center justify-between gap-2"
                      style={{ transform: 'translateZ(1px)' }}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#22d3ee]/[0.14] border border-[#22d3ee]/40 flex items-center justify-center text-[#22d3ee] shrink-0 shadow-[0_0_20px_-6px_rgba(34,211,238,0.65)]">
                          <FiSend size={17} />
                        </span>
                        <h4 className="font-display font-black text-xl sm:text-3xl tracking-tight whitespace-nowrap">
                          <span className="text-white">Contact </span>
                          <span
                            className="inline-block bg-clip-text text-transparent"
                            style={{
                              transform: 'translateZ(1px)',
                              backgroundImage:
                                'linear-gradient(95deg, #22d3ee 0%, #38bdf8 100%)',
                            }}
                          >
                            Details
                          </span>
                        </h4>
                      </div>

                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
                        <FiRefreshCw size={12} className="text-cyan-300" />
                        <span className="hidden sm:inline">Flip back</span>
                        <span className="sm:hidden">Flip</span>
                      </span>
                    </div>

                    {/* Contact Info Rows + Socials Grid */}
                    <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3.5 [@media(min-width:1024px)_and_(max-height:819px)]:gap-2.5 my-auto py-2 sm:py-3 [@media(min-width:1024px)_and_(max-height:819px)]:py-2">
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2.5 sm:gap-3 [@media(min-width:1024px)_and_(max-height:819px)]:gap-2.5">
                        {/* EMAIL */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2 sm:gap-3 bg-white/[0.045] hover:bg-white/[0.07] transition-colors p-2 sm:p-3.5 rounded-2xl border border-white/[0.11] min-w-0"
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#22d3ee]/[0.15] border border-[#22d3ee]/35 text-[#22d3ee] flex items-center justify-center shrink-0 shadow-[0_0_16px_-6px_rgba(34,211,238,0.6)]">
                            <FiMail size={16} className="sm:w-[18px] sm:h-[18px]" />
                          </div>
                          <a
                            href="mailto:ankujmatre@gmail.com"
                            tabIndex={isFlipped ? 0 : -1}
                            className="flex-1 min-w-0 min-h-[44px] flex flex-col justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] group/mail"
                          >
                            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-[0.14em] leading-tight">
                              Email
                            </span>
                            <span className="block text-[12.5px] sm:text-sm font-semibold text-white group-hover/mail:text-cyan-300 transition-colors truncate">
                              ankujmatre@gmail.com
                            </span>
                          </a>
                          <button
                            type="button"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => handleCopy(e, 'ankujmatre@gmail.com', 'email')}
                            className={`min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-xl border transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                              emailStatus === 'error'
                                ? 'bg-rose-500/[0.14] border-rose-400/50 text-rose-300'
                                : emailStatus === 'copied'
                                  ? 'bg-emerald-500/[0.14] border-emerald-400/50 text-emerald-300'
                                  : 'bg-white/[0.06] border-white/[0.14] text-slate-200 hover:text-[#22d3ee] hover:border-[#22d3ee]/50'
                            }`}
                            aria-label={
                              emailStatus === 'copied'
                                ? 'Email copied'
                                : emailStatus === 'error'
                                  ? 'Failed to copy email'
                                  : 'Copy Email'
                            }
                            title={
                              emailStatus === 'copied'
                                ? 'Copied!'
                                : emailStatus === 'error'
                                  ? 'Copy failed'
                                  : 'Copy Email'
                            }
                          >
                            {emailStatus === 'copied' ? (
                              <FiCheck size={15} className="text-emerald-300" />
                            ) : emailStatus === 'error' ? (
                              <FiAlertCircle size={15} className="text-rose-300" />
                            ) : (
                              <FiCopy size={15} />
                            )}
                          </button>
                        </div>

                        {/* PHONE */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-2 sm:gap-3 bg-white/[0.045] hover:bg-white/[0.07] transition-colors p-2 sm:p-3.5 rounded-2xl border border-white/[0.11] min-w-0"
                        >
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#38bdf8]/[0.15] border border-[#38bdf8]/35 text-[#38bdf8] flex items-center justify-center shrink-0 shadow-[0_0_16px_-6px_rgba(56,189,248,0.6)]">
                            <FiPhone size={16} className="sm:w-[18px] sm:h-[18px]" />
                          </div>
                          <a
                            href="tel:+917692821435"
                            tabIndex={isFlipped ? 0 : -1}
                            className="flex-1 min-w-0 min-h-[44px] flex flex-col justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] group/tel"
                          >
                            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-[0.14em] leading-tight">
                              Phone
                            </span>
                            <span className="block text-[12.5px] sm:text-sm font-semibold text-white group-hover/tel:text-sky-300 transition-colors truncate">
                              +91 7692821435
                            </span>
                          </a>
                          <button
                            type="button"
                            tabIndex={isFlipped ? 0 : -1}
                            onClick={(e) => handleCopy(e, '7692821435', 'phone')}
                            className={`min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center rounded-xl border transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] ${
                              phoneStatus === 'error'
                                ? 'bg-rose-500/[0.14] border-rose-400/50 text-rose-300'
                                : phoneStatus === 'copied'
                                  ? 'bg-emerald-500/[0.14] border-emerald-400/50 text-emerald-300'
                                  : 'bg-white/[0.06] border-white/[0.14] text-slate-200 hover:text-[#38bdf8] hover:border-[#38bdf8]/50'
                            }`}
                            aria-label={
                              phoneStatus === 'copied'
                                ? 'Phone copied'
                                : phoneStatus === 'error'
                                  ? 'Failed to copy phone'
                                  : 'Copy Phone'
                            }
                            title={
                              phoneStatus === 'copied'
                                ? 'Copied!'
                                : phoneStatus === 'error'
                                  ? 'Copy failed'
                                  : 'Copy Phone'
                            }
                          >
                            {phoneStatus === 'copied' ? (
                              <FiCheck size={15} className="text-emerald-300" />
                            ) : phoneStatus === 'error' ? (
                              <FiAlertCircle size={15} className="text-rose-300" />
                            ) : (
                              <FiCopy size={15} />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* LinkedIn & GitHub Buttons */}
                      <div className="grid grid-cols-2 gap-3.5">
                        <a
                          href="https://www.linkedin.com/in/ankuj-matre/"
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={(e) => e.stopPropagation()}
                          className="group/soc flex items-center justify-center gap-2.5 bg-white/[0.05] hover:bg-[#38bdf8]/[0.14] border border-white/[0.14] hover:border-[#38bdf8]/55 text-sky-200 py-3 min-h-[44px] rounded-2xl transition-[background-color,border-color,color] duration-200 font-bold text-sm shadow-[0_0_20px_-10px_rgba(56,189,248,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
                        >
                          <FiLinkedin size={17} />
                          LinkedIn
                          <FiExternalLink
                            size={13}
                            className="opacity-65 group-hover/soc:opacity-100 transition-opacity"
                          />
                        </a>

                        <a
                          href="https://github.com/ankuj07"
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={(e) => e.stopPropagation()}
                          className="group/soc flex items-center justify-center gap-2.5 bg-white/[0.05] hover:bg-[#a78bfa]/[0.14] border border-white/[0.14] hover:border-[#a78bfa]/55 text-white py-3 min-h-[44px] rounded-2xl transition-[background-color,border-color,color] duration-200 font-bold text-sm shadow-[0_0_20px_-10px_rgba(167,139,250,0.4)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
                        >
                          <FiGithub size={17} />
                          GitHub
                          <FiExternalLink
                            size={13}
                            className="opacity-65 group-hover/soc:opacity-100 transition-opacity"
                          />
                        </a>
                      </div>
                    </div>

                    {/* Large Cyan-to-Violet Gradient Resume Download CTA */}
                    <div className="relative z-10 pt-2">
                      <MagneticButton className="flex w-full" maxOffset={9} fieldPadding={46} hoverScale={1.02} enabled={isFlipped}>
                        <a
                          href="/Ankuj_Matre_Resume.pdf"
                          download="Ankuj_Matre_Resume.pdf"
                          tabIndex={isFlipped ? 0 : -1}
                          onClick={(e) => e.stopPropagation()}
                          className="group/cta relative w-full py-3 px-4 sm:py-3.5 sm:px-6 min-h-[44px] rounded-2xl font-display font-extrabold text-[#040711] flex items-center justify-center gap-2 sm:gap-2.5 text-[13px] sm:text-[15.5px] whitespace-nowrap transition-[filter,box-shadow,transform] duration-200 hover:brightness-110 shadow-[0_14px_38px_-12px_rgba(56,189,248,0.62)] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#060d20]"
                          style={{
                            background:
                              'linear-gradient(95deg, #22d3ee 0%, #38bdf8 48%, #a78bfa 100%)',
                          }}
                        >
                          <FiDownload size={17} className="shrink-0 sm:w-[18px] sm:h-[18px]" />
                          <span>Download Full Resume</span>
                          <FiChevronsRight
                            size={18}
                            className="shrink-0 ml-0.5 sm:ml-1 transition-transform duration-200 group-hover/cta:translate-x-1 motion-reduce:group-hover/cta:translate-x-0 motion-reduce:transition-none sm:w-[19px] sm:h-[19px]"
                          />
                        </a>
                      </MagneticButton>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
