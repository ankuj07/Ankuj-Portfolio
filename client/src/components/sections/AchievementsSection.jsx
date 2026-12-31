import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { FiAward, FiCheckCircle, FiShield, FiStar } from 'react-icons/fi';

const ACHIEVEMENTS = [
  {
    id: '01',
    category: 'COMPETITION',
    title: 'AINCAT 2025 – Secured All India Rank 3379',
    description: 'Achieved an outstanding rank among thousands of participants nationwide.',
    badge: 'AIR 3379',
    accent: '#38bdf8',
    accentSecondary: '#22d3ee',
    glow: 'rgba(56, 189, 248, 0.5)',
    border: 'rgba(56, 189, 248, 0.34)',
    softBg: 'rgba(56, 189, 248, 0.12)',
    ambient: 'rgba(56, 189, 248, 0.22)',
    offsetClass: 'lg:mr-6',
  },
  {
    id: '02',
    category: 'CERTIFICATION',
    title: 'TCS iON – Certified in Communication Skills',
    description: 'Earned professional certification demonstrating strong communication abilities (2024).',
    badge: 'CERTIFIED • 2024',
    accent: '#a78bfa',
    accentSecondary: '#c084fc',
    glow: 'rgba(167, 139, 250, 0.52)',
    border: 'rgba(167, 139, 250, 0.34)',
    softBg: 'rgba(167, 139, 250, 0.12)',
    ambient: 'rgba(167, 139, 250, 0.22)',
    offsetClass: 'lg:ml-7',
  },
  {
    id: '03',
    category: 'LEADERSHIP',
    title: 'Dual Campus Ambassador Leadership',
    description: 'Successfully led campus outreach campaigns for two national platforms simultaneously.',
    badge: 'TWO PLATFORMS',
    accent: '#fbbf24',
    accentSecondary: '#fde047',
    glow: 'rgba(251, 191, 36, 0.52)',
    border: 'rgba(251, 191, 36, 0.36)',
    softBg: 'rgba(251, 191, 36, 0.12)',
    ambient: 'rgba(251, 191, 36, 0.22)',
    offsetClass: 'lg:mr-3',
  },
];

// Deterministic floating gallery particles (zero Math.random flicker across renders)
const PARTICLES = [
  { left: '8%', top: '18%', size: 2.5, delay: 0, dur: 4.8, color: '#22d3ee' },
  { left: '16%', top: '62%', size: 2, delay: 1.1, dur: 5.6, color: '#38bdf8' },
  { left: '24%', top: '28%', size: 3, delay: 0.6, dur: 4.4, color: '#a78bfa' },
  { left: '34%', top: '48%', size: 2, delay: 1.8, dur: 6.1, color: '#fbbf24' },
  { left: '42%', top: '14%', size: 2.5, delay: 0.4, dur: 5.1, color: '#22d3ee' },
  { left: '52%', top: '76%', size: 2, delay: 2.1, dur: 5.8, color: '#38bdf8' },
  { left: '66%', top: '16%', size: 2, delay: 1.4, dur: 4.9, color: '#a78bfa' },
  { left: '78%', top: '34%', size: 2.5, delay: 0.9, dur: 5.3, color: '#fbbf24' },
  { left: '88%', top: '22%', size: 2, delay: 1.6, dur: 6.0, color: '#38bdf8' },
  { left: '92%', top: '72%', size: 3, delay: 0.2, dur: 4.7, color: '#fbbf24' },
  { left: '12%', top: '82%', size: 2, delay: 2.4, dur: 5.5, color: '#22d3ee' },
  { left: '30%', top: '86%', size: 2.5, delay: 1.3, dur: 4.6, color: '#38bdf8' },
];

/**
 * Giant Glowing Holographic Trophy Structure rendered strictly at z-10 BEHIND the exact character cutout.
 */
function HolographicTrophyBackdrop({ activeColor, isActive }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[0%] left-1/2 -translate-x-1/2 w-[380px] sm:w-[450px] h-[475px] [@media(min-width:1024px)_and_(max-height:819px)]:w-[370px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[390px] z-10 flex items-center justify-center"
    >
      {/* Vertical holographic projection cone rising behind trophy & character with soft bottom fade */}
      <div
        className="absolute inset-x-10 bottom-0 top-6 opacity-45"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${activeColor}1a 42%, ${activeColor}28 78%, transparent 100%)`,
          clipPath: 'polygon(22% 0%, 78% 0%, 96% 100%, 4% 100%)',
          transition: 'background 0.6s ease',
        }}
      />

      <svg
        viewBox="0 0 360 420"
        className="relative w-full h-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="holoTrophyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.82" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.62" />
          </linearGradient>
          <linearGradient id="holoTrophyFill" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#040711" stopOpacity="0" />
          </linearGradient>
          <filter id="holoGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer rotating holographic halo ring */}
        <motion.circle
          cx="180"
          cy="176"
          r="142"
          stroke="url(#holoTrophyGrad)"
          strokeWidth="1"
          strokeOpacity="0.4"
          strokeDasharray="10 8"
          animate={isActive ? { rotate: 360 } : undefined}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '180px 176px' }}
        />

        {/* Inner crisp segmented arc ring */}
        <motion.circle
          cx="180"
          cy="176"
          r="116"
          stroke={activeColor}
          strokeWidth="1.2"
          strokeOpacity="0.32"
          strokeDasharray="42 22 14 22"
          animate={isActive ? { rotate: -360 } : undefined}
          transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '180px 176px', transition: 'stroke 0.5s ease' }}
        />

        {/* Holographic Trophy Cup Wireframe + Translucent Prism Body */}
        <g filter="url(#holoGlow)" opacity="0.62">
          {/* Cup body */}
          <path
            d="M 106 72 L 254 72 C 252 152 226 208 180 220 C 134 208 108 152 106 72 Z"
            fill="url(#holoTrophyFill)"
            stroke="url(#holoTrophyGrad)"
            strokeWidth="1.7"
          />
          {/* Top rim ellipse */}
          <ellipse
            cx="180"
            cy="72"
            rx="74"
            ry="13"
            fill="#22d3ee"
            fillOpacity="0.08"
            stroke="#67e8f9"
            strokeWidth="1.5"
          />
          {/* Left sculpted handle */}
          <path
            d="M 108 94 C 66 94 58 148 100 174 C 110 180 120 182 128 180"
            stroke="url(#holoTrophyGrad)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Right sculpted handle */}
          <path
            d="M 252 94 C 294 94 302 148 260 174 C 250 180 240 182 232 180"
            stroke="url(#holoTrophyGrad)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Internal geometric facet lines */}
          <path
            d="M 180 85 L 180 220 M 136 82 L 154 210 M 224 82 L 206 210 M 114 134 Q 180 148 246 134"
            stroke="#67e8f9"
            strokeWidth="0.9"
            strokeOpacity="0.34"
          />
          {/* Stem & pedestal */}
          <path
            d="M 166 220 L 160 286 M 194 220 L 200 286 M 136 292 Q 180 278 224 292 L 236 330 Q 180 344 124 330 Z"
            fill="url(#holoTrophyFill)"
            stroke="url(#holoTrophyGrad)"
            strokeWidth="1.5"
          />
          {/* Floating holographic crest star peeking cleanly above the character's hair */}
          <path
            d="M 180 -22 L 185 -7 L 200 -2 L 185 3 L 180 18 L 175 3 L 160 -2 L 175 -7 Z"
            fill="#fde68a"
            fillOpacity="0.65"
            stroke="#fde68a"
            strokeWidth="1.2"
          />
        </g>

        {/* Subtle technical tick marks on horizontal axis */}
        <line x1="22" y1="176" x2="54" y2="176" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="306" y1="176" x2="338" y2="176" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />
      </svg>

      {/* Small floating holographic achievement glyphs orbiting cleanly outside the trophy & head */}
      <motion.div
        animate={isActive ? { y: [0, -8, 0] } : undefined}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-3 sm:left-0 top-[26%] w-9 h-9 rounded-xl bg-[#07152a]/[0.78] border border-[#38bdf8]/40 backdrop-blur-md flex items-center justify-center shadow-[0_0_20px_-4px_rgba(56,189,248,0.6)]"
      >
        <FiStar size={16} className="text-sky-300" />
      </motion.div>

      <motion.div
        animate={isActive ? { y: [0, 7, 0] } : undefined}
        transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="absolute right-3 sm:right-0 top-[14%] w-9 h-9 rounded-xl bg-[#130b2b]/[0.78] border border-[#a78bfa]/40 backdrop-blur-md flex items-center justify-center shadow-[0_0_20px_-4px_rgba(167,139,250,0.6)]"
      >
        <FiAward size={16} className="text-violet-300" />
      </motion.div>

      <motion.div
        animate={isActive ? { y: [0, -6, 0] } : undefined}
        transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
        className="absolute left-3 sm:left-0 bottom-[26%] w-8 h-8 rounded-lg bg-[#1d1505]/[0.78] border border-[#fbbf24]/40 backdrop-blur-md flex items-center justify-center shadow-[0_0_20px_-4px_rgba(251,191,36,0.6)]"
      >
        <FiShield size={14} className="text-amber-300" />
      </motion.div>
    </div>
  );
}

/**
 * Futuristic Illuminated Circular Platform right underneath Ankuj's sneakers.
 */
function IlluminatedPlatform({ activeColor, isActive }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-[320px] sm:w-[370px] h-[82px] -mt-[46px] [@media(min-width:1024px)_and_(max-height:819px)]:w-[300px] [@media(min-width:1024px)_and_(max-height:819px)]:h-[66px] [@media(min-width:1024px)_and_(max-height:819px)]:-mt-[36px] z-10 flex items-center justify-center"
    >
      {/* Wide floor light pool fading seamlessly (no hard edge!) */}
      <div
        className="absolute -inset-x-14 -bottom-6 h-[112px]"
        style={{
          background: `radial-gradient(ellipse at 50% 42%, ${activeColor}42 0%, rgba(34,211,238,0.12) 38%, transparent 70%)`,
          transition: 'background 0.55s ease',
        }}
      />

      <svg viewBox="0 0 360 92" className="relative w-full h-full overflow-visible" fill="none">
        <defs>
          <radialGradient id="platformSurface" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.46" />
            <stop offset="52%" stopColor="#0ea5e9" stopOpacity="0.22" />
            <stop offset="88%" stopColor="#07152e" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#040711" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="shoeShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#020617" stopOpacity="0.72" />
            <stop offset="65%" stopColor="#020617" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <filter id="platGlow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Bottom 3D rim depth */}
        <ellipse cx="180" cy="54" rx="148" ry="27" fill="#061630" fillOpacity="0.72" stroke="#0284c7" strokeOpacity="0.45" strokeWidth="1.2" />
        {/* Illuminated upper platform disc */}
        <ellipse cx="180" cy="45" rx="146" ry="26" fill="url(#platformSurface)" stroke={activeColor} strokeWidth="2" filter="url(#platGlow)" style={{ transition: 'stroke 0.55s ease' }} />
        {/* Inner glowing concentric energy ring */}
        <ellipse cx="180" cy="45" rx="112" ry="19" stroke="#67e8f9" strokeWidth="1.2" strokeOpacity="0.65" strokeDasharray="16 8" />
        {/* Inner core bright ellipse framing both grounded sneakers */}
        <ellipse cx="180" cy="45" rx="88" ry="14" fill="#22d3ee" fillOpacity="0.26" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.65" />

        {/* Soft diffused standing shadow spanning cleanly beneath both sneakers on every viewport */}
        <ellipse cx="180" cy="45" rx="76" ry="12" fill="url(#shoeShadow)" />

        {/* Subtle rotating ring pulse */}
        {isActive && (
          <motion.ellipse
            cx="180"
            cy="45"
            rx="128"
            ry="22"
            stroke="#e0f2fe"
            strokeWidth="1.3"
            strokeOpacity="0.55"
            strokeDasharray="40 240"
            animate={{ strokeDashoffset: [0, -280] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Unique Visual Emblem Sockets for Each of the 3 Achievement Panels
 */
function AchievementVisual({ id }) {
  if (id === '01') {
    // Electric blue trophy emblem
    return (
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shrink-0 bg-gradient-to-br from-[#0ea5e9]/[0.28] to-[#082f49]/[0.6] border border-[#38bdf8]/45 flex items-center justify-center shadow-[0_0_28px_-6px_rgba(56,189,248,0.65)] group-hover:scale-105 transition-transform duration-300">
        <svg viewBox="0 0 44 44" className="w-8 h-8" fill="none">
          <path d="M12 8h20c0 10-4.2 16-10 18-5.8-2-10-8-10-18Z" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" strokeWidth="2" strokeLinejoin="round" />
          <path d="M12 11H8c0 5.5 2.4 9 6 10M32 11h4c0 5.5-2.4 9-6 10" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22 26v7M15 36h14M17 33h10" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 12l1.6 3.5 3.9.4-2.9 2.6.8 3.8-3.4-2-3.4 2 .8-3.8-2.9-2.6 3.9-.4L22 12Z" fill="#fde68a" />
        </svg>
      </div>
    );
  }

  if (id === '02') {
    // Violet holographic certificate + floating award medal
    return (
      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shrink-0 bg-gradient-to-br from-[#8b5cf6]/[0.3] to-[#1e103d]/[0.68] border border-[#a78bfa]/45 flex items-center justify-center shadow-[0_0_28px_-6px_rgba(167,139,250,0.65)] group-hover:scale-105 transition-transform duration-300">
        <svg viewBox="0 0 44 44" className="w-8 h-8" fill="none">
          <rect x="6" y="9" width="32" height="22" rx="3.5" fill="rgba(167,139,250,0.2)" stroke="#c4b5fd" strokeWidth="1.9" />
          <path d="M12 16h12M12 21h9" stroke="#ede9fe" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="30" cy="24" r="5.5" fill="#7c3aed" stroke="#fde68a" strokeWidth="1.6" />
          <path d="M28 29.2l-1 8 3-2 3 2-1-8" fill="#a78bfa" stroke="#ede9fe" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#1e103d] border border-[#c4b5fd]/60 flex items-center justify-center shadow-[0_0_12px_rgba(167,139,250,0.8)]">
          <FiCheckCircle size={11} className="text-violet-200" />
        </span>
      </div>
    );
  }

  // 03: Golden dual leadership emblem (two interlocking rings representing two national platforms!)
  return (
    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl shrink-0 bg-gradient-to-br from-[#f59e0b]/[0.28] to-[#2c1a04]/[0.68] border border-[#fbbf24]/50 flex items-center justify-center shadow-[0_0_28px_-6px_rgba(251,191,36,0.68)] group-hover:scale-105 transition-transform duration-300">
      <svg viewBox="0 0 44 44" className="w-8 h-8" fill="none">
        <circle cx="17" cy="22" r="8.5" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" strokeWidth="1.9" />
        <circle cx="27" cy="22" r="8.5" fill="rgba(253,224,71,0.16)" stroke="#fde68a" strokeWidth="1.9" />
        <path d="M22 6l1.7 4.2L28 12l-4.3 1.8L22 18l-1.7-4.2L16 12l4.3-1.8L22 6Z" fill="#fef08a" />
        <path d="M17 31l-2 7 7-3 7 3-2-7" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export default function AchievementsSection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const palmRef = useRef(null);
  const imgRef = useRef(null);
  const panelSlotRefs = useRef([]);

  const inView = useInView(sectionRef, { once: true, amount: 0.14 });
  const isVisible = useInView(sectionRef, { once: false, amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const isActive = isVisible && !prefersReduced;

  const [hoveredId, setHoveredId] = useState(null);
  const [chargedId, setChargedId] = useState(null);
  const [wireData, setWireData] = useState(null);

  // Live reversible scroll-linked motion across #achievements
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Header glide (reversible)
  const headerY = useTransform(smoothScroll, [0.02, 0.24], [34, 0]);
  const headerOp = useTransform(smoothScroll, [0.02, 0.22], [0.16, 1]);

  // Left character + platform stage 3D depth parallax (shoes stay 100% locked to platform!)
  const stageY = useTransform(smoothScroll, [0, 0.5, 1], [50, 0, -30]);
  const stageScale = useTransform(smoothScroll, [0.05, 0.36, 0.9], [0.92, 1, 0.98]);

  // Subtle counter-depth on the holographic trophy strictly behind the character
  const trophyDepthY = useTransform(smoothScroll, [0, 1], [24, -24]);

  // Live scroll-drawn wires completing 100% as #achievements settles centered
  const wireDraw0 = useTransform(smoothScroll, [0.12, 0.32], [0, 1]);
  const wireDraw1 = useTransform(smoothScroll, [0.18, 0.38], [0, 1]);
  const wireDraw2 = useTransform(smoothScroll, [0.24, 0.44], [0, 1]);
  const wireDraws = [wireDraw0, wireDraw1, wireDraw2];

  // Staggered reversible horizontal slide-in for the 3 achievement panels
  const px0 = useTransform(smoothScroll, [0.08, 0.28], [44, 0]);
  const po0 = useTransform(smoothScroll, [0.08, 0.26], [0.18, 1]);
  const px1 = useTransform(smoothScroll, [0.14, 0.35], [56, 0]);
  const po1 = useTransform(smoothScroll, [0.14, 0.32], [0.18, 1]);
  const px2 = useTransform(smoothScroll, [0.20, 0.42], [48, 0]);
  const po2 = useTransform(smoothScroll, [0.20, 0.38], [0.18, 1]);
  const panelMotions = [
    { x: px0, opacity: po0 },
    { x: px1, opacity: po1 },
    { x: px2, opacity: po2 },
  ];

  // Measure exact UNTRANSFORMED layout coordinates (ignores active scroll translateY/scale!)
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;

    const getLayoutCenter = (el) => {
      let x = el.offsetWidth / 2;
      let y = el.offsetHeight / 2;
      let node = el;
      while (node && node !== grid) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent;
      }
      return { x, y };
    };

    const measure = () => {
      const gw = grid.clientWidth;
      const gh = grid.clientHeight;
      const palmEl = palmRef.current;
      if (gw < 800 || !palmEl) {
        setWireData(null);
        return;
      }
      const pCenter = getLayoutCenter(palmEl);
      const sx = pCenter.x;
      const sy = pCenter.y;

      const paths = ACHIEVEMENTS.map((item, idx) => {
        const slot = panelSlotRefs.current[idx];
        if (!slot) return null;
        const sc = getLayoutCenter(slot);
        const ex = sc.x - slot.offsetWidth / 2;
        const ey = sc.y;
        const cx1 = sx + (ex - sx) * 0.46;
        const cx2 = sx + (ex - sx) * 0.56;
        return {
          id: item.id,
          color: item.accent,
          glow: item.glow,
          ex,
          ey,
          d: `M ${sx} ${sy} C ${cx1} ${sy}, ${cx2} ${ey}, ${ex} ${ey}`,
          delay: idx * 0.9,
        };
      }).filter(Boolean);

      setWireData({ w: gw, h: gh, sx, sy, paths });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    if (imgRef.current) ro.observe(imgRef.current);
    const t = setTimeout(measure, 350);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, []);

  // Synchronized sequential panel charging as each snake pulse hits its panel junction dot (bounded timers, paused off-screen!)
  useEffect(() => {
    if (!isVisible || prefersReduced) {
      setChargedId((cur) => (cur === null ? cur : null));
      return undefined;
    }
    const cycleMs = 2700; // 1.7s travel + 1.0s pause
    const activeTimers = new Set();
    let loopId = null;

    const schedule = (fn, delay) => {
      const id = setTimeout(() => {
        activeTimers.delete(id);
        fn();
      }, delay);
      activeTimers.add(id);
      return id;
    };

    const run = () => {
      // Pulse arrival moments (at ~86% of 1.7s = 1460ms after each wire's stagger delay)
      ACHIEVEMENTS.forEach((item, idx) => {
        const arriveMs = idx * 900 + 1350;
        schedule(() => setChargedId(item.id), arriveMs);
        schedule(() => {
          setChargedId((cur) => (cur === item.id ? null : cur));
        }, arriveMs + 620);
      });
      loopId = schedule(run, cycleMs);
    };

    run();
    return () => {
      activeTimers.forEach(clearTimeout);
      activeTimers.clear();
      if (loopId !== null) clearTimeout(loopId);
    };
  }, [isVisible, prefersReduced]);

  const activeItem =
    ACHIEVEMENTS.find((a) => a.id === (hoveredId || chargedId)) || ACHIEVEMENTS[0];

  return (
    <section
      id="achievements"
      ref={sectionRef}
      data-entered={inView || undefined}
      className="relative w-full py-14 lg:py-16 [@media(min-width:1024px)_and_(max-height:819px)]:py-4 scroll-mt-20 overflow-hidden bg-[#040711] text-white"
    >
      {/* Top & bottom sleek hairline dividers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#38bdf8]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#fbbf24]/35 to-transparent"
      />

      {/* Futuristic Architectural Vertical Pillars in Midnight Navy */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.22]">
        <div className="absolute left-[6%] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#38bdf8]/40 to-transparent" />
        <div className="absolute left-[18%] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#22d3ee]/25 to-transparent" />
        <div className="absolute right-[14%] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#a78bfa]/25 to-transparent" />
        <div className="absolute right-[5%] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#fbbf24]/30 to-transparent" />
        {/* Faint diagonal gallery ceiling beams */}
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(118deg, transparent 34%, rgba(56,189,248,0.08) 34.4%, transparent 34.9%), linear-gradient(62deg, transparent 62%, rgba(167,139,250,0.06) 62.4%, transparent 62.9%)',
          }}
        />
      </div>

      {/* Atmospheric Fog & Dynamic Color-Harmonized Spotlights (NO hard oval edges!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[10%] left-[4%] w-[640px] h-[640px] transition-[background] duration-700"
        style={{
          background: `radial-gradient(circle, ${activeItem.ambient} 0%, rgba(14,165,233,0.06) 38%, transparent 68%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[4%] right-[0%] w-[620px] h-[620px]"
        style={{
          background:
            'radial-gradient(circle, rgba(167,139,250,0.12) 0%, rgba(251,191,36,0.07) 40%, transparent 70%)',
        }}
      />

      {/* Reflective Perspective Floor Grid along lower band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[230px] opacity-[0.28]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(56,189,248,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.22) 1px, transparent 1px)',
          backgroundSize: '54px 54px',
          transform: 'perspective(460px) rotateX(68deg)',
          transformOrigin: '50% 100%',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent 96%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 10%, transparent 96%)',
        }}
      />

      {/* Subtle Floating Glowing Particles */}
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
                ? { y: [0, -18, 0], opacity: [0.25, 0.9, 0.25] }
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
        {/* Top Header (live reversible scroll glide) */}
        <motion.div
          style={prefersReduced ? undefined : { y: headerY, opacity: headerOp }}
          className="text-center max-w-2xl mx-auto mb-8 lg:mb-9 [@media(min-width:1024px)_and_(max-height:819px)]:mb-3 flex flex-col items-center will-change-transform"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] backdrop-blur-xl text-[11px] font-mono font-bold uppercase tracking-[0.24em] text-sky-300 mb-4 [@media(min-width:1024px)_and_(max-height:819px)]:mb-1.5 shadow-[0_0_24px_-8px_rgba(56,189,248,0.5)]">
            <span className="relative flex h-2.5 w-2.5">
              {isActive && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#38bdf8] opacity-75" />
              )}
              <span
                className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#38bdf8]"
                style={{ boxShadow: '0 0 12px #38bdf8' }}
              />
            </span>
            Achievements
          </div>

          <h2 className="font-display font-black tracking-[-0.03em] leading-[1.03] text-4xl sm:text-5xl lg:text-[54px] [@media(min-width:1024px)_and_(max-height:819px)]:text-[40px] mb-3 [@media(min-width:1024px)_and_(max-height:819px)]:mb-1">
            <span className="text-white">Key </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(100deg, #38bdf8 0%, #a78bfa 54%, #fbbf24 100%)',
              }}
            >
              Achievements.
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base lg:text-[17px] [@media(min-width:1024px)_and_(max-height:819px)]:text-[14.5px] font-medium leading-relaxed">
            Milestones and recognitions that mark my journey in technology and development.
          </p>
        </motion.div>

        {/* THE ACHIEVEMENT GALLERY: Left Character Stage | Right 3 Distinct Panels */}
        <div ref={gridRef} className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LIVE SNAKE-GAME ENERGY WIRES (0.00px pixel-locked from Ankuj's palm -> each panel left border!) */}
          {wireData && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${wireData.w} ${wireData.h}`}
              className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
              fill="none"
            >
              <defs>
                <filter id="achWireGlow" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3.4" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {wireData.paths.map((wp, idx) => {
                const isHov = hoveredId === wp.id;
                const isChg = chargedId === wp.id && hoveredId === null;
                const lit = isHov || isChg;

                return (
                  <g key={wp.id}>
                    {/* Live Scroll-Drawn Base Neon Guide Wire */}
                    <motion.path
                      d={wp.d}
                      stroke={wp.color}
                      strokeWidth="1.7"
                      strokeOpacity={isHov ? 0.95 : 0.3}
                      strokeLinecap="round"
                      style={prefersReduced ? undefined : { pathLength: wireDraws[idx] }}
                    />

                    {/* Full Illuminated Wire on Hover (pathLength: 1) */}
                    <motion.path
                      d={wp.d}
                      stroke={wp.color}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      filter="url(#achWireGlow)"
                      initial={false}
                      animate={{
                        pathLength: isHov ? 1 : 0,
                        opacity: isHov ? 1 : 0,
                      }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                    />

                    {/* Continuous "Snake-Game Style" Luminous Energy Tail + Tip-Locked Bright White Leading Head */}
                    {isActive && !isHov && (
                      <>
                        <motion.path
                          d={wp.d}
                          stroke={wp.color}
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          filter="url(#achWireGlow)"
                          initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0 }}
                          animate={{
                            pathLength: 0.22,
                            pathOffset: [0, 0.78],
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 1.7,
                            repeat: Infinity,
                            repeatDelay: 1.0,
                            delay: wp.delay,
                            ease: 'easeInOut',
                          }}
                        />
                        <motion.path
                          d={wp.d}
                          stroke="#FFFFFF"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0.045, pathOffset: 0.175, opacity: 0 }}
                          animate={{
                            pathOffset: [0.175, 0.955],
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 1.7,
                            repeat: Infinity,
                            repeatDelay: 1.0,
                            delay: wp.delay,
                            ease: 'easeInOut',
                          }}
                        />
                      </>
                    )}

                    {/* Panel-Side Glowing Junction Dot (flashes bright white/neon on snake arrival or hover!) */}
                    <circle
                      cx={wp.ex}
                      cy={wp.ey}
                      r={lit ? 5 : 3.2}
                      fill={lit ? '#FFFFFF' : wp.color}
                      filter={lit ? 'url(#achWireGlow)' : undefined}
                      style={{ transition: 'r 0.22s ease, fill 0.22s ease' }}
                    />
                  </g>
                );
              })}

              {/* Palm Source Emitter Core Dot */}
              <circle
                cx={wireData.sx}
                cy={wireData.sy}
                r="4"
                fill="#FFFFFF"
                filter="url(#achWireGlow)"
              />
            </svg>
          )}

          {/* LEFT SIDE: Grounded Character + Trophy + Platform Stage (3D scroll parallax keeps feet 100% locked!) */}
          <motion.div
            style={prefersReduced ? undefined : { y: stageY, scale: stageScale }}
            className="lg:col-span-5 relative flex flex-col items-center justify-end min-h-[500px] sm:min-h-[560px] [@media(min-width:1024px)_and_(max-height:819px)]:min-h-[430px] will-change-transform"
          >
            {/* Giant Holographic Trophy strictly BEHIND the character (z-10) with subtle counter-depth */}
            <motion.div
              aria-hidden="true"
              style={prefersReduced ? undefined : { y: trophyDepthY }}
              className="pointer-events-none absolute inset-0 z-10 will-change-transform"
            >
              <HolographicTrophyBackdrop
                activeColor={activeItem.accent}
                isActive={isActive}
              />
            </motion.div>

            {/* Exact Uploaded Arms-Crossed Character Cutout — naturally dead-center on trophy & platform! */}
            <div className="relative z-20 flex flex-col items-center">
              <div className="relative">
                <img
                  ref={imgRef}
                  src="/assets/achievements_character.webp"
                  alt="Ankuj Matre standing confidently with key achievements"
                  width={289}
                  height={925}
                  decoding="async"
                  loading="lazy"
                  className="w-[158px] sm:w-[172px] lg:w-[172px] xl:w-[178px] [@media(min-width:1024px)_and_(max-height:819px)]:w-[136px] h-auto select-none pointer-events-none block"
                  style={{
                    filter: `drop-shadow(0 0 26px ${activeItem.accent}3e) drop-shadow(0 14px 24px rgba(0,0,0,0.7))`,
                    transition: 'filter 0.55s ease',
                  }}
                  draggable={false}
                />

                {/* Holographic Axis Emitter Anchor (outside right shoulder on the trophy ring crosshair — origin for all 3 snake wires!) */}
                <span
                  ref={palmRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute w-0 h-0 left-[calc(50%+160px)] [@media(min-width:1024px)_and_(max-height:819px)]:left-[calc(50%+131px)] top-[34.5%]"
                />
              </div>
            </div>

            {/* Futuristic Illuminated Circular Platform right underneath sneakers */}
            <IlluminatedPlatform
              activeColor={activeItem.accent}
              isActive={isActive}
            />
          </motion.div>

          {/* RIGHT SIDE: Three Visually Distinct Premium Achievement Panels (reversible scroll slide-in!) */}
          <div className="lg:col-span-7 relative z-20 flex flex-col gap-6 [@media(min-width:1024px)_and_(max-height:819px)]:gap-3 min-w-0">
            {ACHIEVEMENTS.map((item, idx) => {
              const isHovered = hoveredId === item.id;
              const isCharged = chargedId === item.id && hoveredId === null;
              const isLit = isHovered || isCharged;
              return (
                <div
                  key={item.id}
                  ref={(el) => { panelSlotRefs.current[idx] = el; }}
                  className={`min-w-0 ${item.offsetClass}`}
                >
                  <motion.article
                    style={{
                      ...(prefersReduced ? {} : panelMotions[idx]),
                      border: `1px solid ${isLit ? item.accent : item.border}`,
                      boxShadow: isLit
                        ? `0 24px 56px -16px ${item.glow}, inset 0 1px 0 rgba(255,255,255,0.2)`
                        : `0 18px 40px -24px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.08)`,
                    }}
                    whileHover={prefersReduced ? undefined : { x: 6 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="group relative overflow-hidden rounded-3xl bg-[#071022]/[0.82] backdrop-blur-2xl p-6 sm:p-7 [@media(min-width:1024px)_and_(max-height:819px)]:p-4 transition-[border-color,box-shadow] duration-300 min-w-0 will-change-transform"
                  >
                  {/* Unique Left/Top Laser Accent Bar */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute ${
                      item.id === '03'
                        ? 'top-0 inset-x-0 h-[2px]'
                        : 'left-0 inset-y-4 w-[3px] rounded-full'
                    }`}
                    style={{
                      background:
                        item.id === '03'
                          ? `linear-gradient(90deg, transparent 0%, ${item.accent} 45%, ${item.accentSecondary} 75%, transparent 100%)`
                          : `linear-gradient(180deg, transparent 0%, ${item.accent} 50%, transparent 100%)`,
                      boxShadow: `0 0 16px ${item.glow}`,
                    }}
                  />

                  {/* Subtle Radial Internal Corner Bloom */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-45 group-hover:opacity-80 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle, ${item.softBg} 0%, transparent 72%)`,
                    }}
                  />

                  {/* Diagonal Holographic Light Sweep on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 motion-reduce:hidden"
                    style={{
                      background: `linear-gradient(105deg, transparent 30%, ${item.accent}18 50%, transparent 70%)`,
                    }}
                  />

                  {/* Large Elegant Architectural Watermark Number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute right-5 -bottom-3 [@media(min-width:1024px)_and_(max-height:819px)]:-bottom-2 font-display font-black text-7xl sm:text-[88px] [@media(min-width:1024px)_and_(max-height:819px)]:text-[72px] leading-none tracking-tighter transition-[transform,opacity,-webkit-text-stroke] duration-300 group-hover:scale-105"
                    style={{
                      color: 'transparent',
                      WebkitTextStroke: `1px ${isLit ? item.accent : `${item.accent}42`}`,
                      opacity: isLit ? 0.62 : 0.35,
                    }}
                  >
                    {item.id}
                  </span>

                  {/* Panel Inner Content */}
                  <div className="relative z-10 flex items-start gap-4 sm:gap-5 min-w-0">
                    <AchievementVisual id={item.id} />

                    <div className="flex-1 min-w-0 pr-8 sm:pr-12">
                      {/* Eyebrow: ACHIEVEMENT XX — CATEGORY + Highlight Pill */}
                      <div className="flex flex-wrap items-center gap-2.5 mb-2">
                        <span
                          className="font-mono text-[11px] font-bold uppercase tracking-[0.2em]"
                          style={{ color: item.accent }}
                        >
                          {item.category}
                        </span>

                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold tracking-wider"
                          style={{
                            color: item.id === '03' ? '#fef3c7' : '#ffffff',
                            backgroundColor: item.softBg,
                            border: `1px solid ${item.border}`,
                            boxShadow: `0 0 14px -4px ${item.glow}`,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: item.accent, boxShadow: `0 0 8px ${item.accent}` }}
                          />
                          {item.badge}
                        </span>
                      </div>

                      {/* Exact Word-for-Word Title */}
                      <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-snug tracking-tight mb-1.5">
                        {item.title}
                      </h3>

                      {/* Exact Word-for-Word Description */}
                      <p className="text-sm sm:text-[14.5px] text-slate-300 leading-relaxed font-medium">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
