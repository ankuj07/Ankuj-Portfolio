import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { FiAward, FiBookOpen, FiTrendingUp } from 'react-icons/fi';

const MILESTONE_10TH = {
  id: '10th',
  year: '2020',
  label: '10TH STANDARD',
  title: 'Secondary Education (Class 10th)',
  score: '89%',
  accent: '#22d3ee',
  glow: 'rgba(34, 211, 238, 0.72)',
  softBg: 'rgba(34, 211, 238, 0.12)',
  borderColor: 'rgba(34, 211, 238, 0.48)',
  lineGrad: 'linear-gradient(90deg, transparent 0%, #22d3ee 100%)',
  icon: FiBookOpen,
};

const MILESTONE_12TH = {
  id: '12th',
  year: '2022',
  label: '12TH STANDARD',
  title: 'Higher Secondary (Class 12th)',
  subtitle: 'PCM (Physics, Chemistry, Maths)',
  score: '78%',
  accent: '#a78bfa',
  glow: 'rgba(167, 139, 250, 0.75)',
  softBg: 'rgba(167, 139, 250, 0.13)',
  borderColor: 'rgba(167, 139, 250, 0.5)',
  lineGrad: 'linear-gradient(90deg, transparent 0%, #a78bfa 100%)',
  icon: FiTrendingUp,
};

const MILESTONE_COLLEGE = {
  id: 'college',
  year: '2022–2026',
  label: 'COLLEGE',
  title: 'B.Tech in Computer Science Engineering',
  subtitle: 'Radharaman Institute of Technology & Science, Bhopal',
  tags: ['B.Tech CSE', 'RITS Bhopal'],
  score: '7.4 CGPA',
  accent: '#fbbf24',
  glow: 'rgba(251, 191, 36, 0.78)',
  softBg: 'rgba(251, 191, 36, 0.13)',
  borderColor: 'rgba(251, 191, 36, 0.55)',
  lineGrad: 'linear-gradient(90deg, #fbbf24 0%, transparent 100%)',
  icon: FiAward,
};

const SCORE_PILL_CLASS = {
  '10th': 'edu-score-10',
  '12th': 'edu-score-12',
  college: 'edu-score-college',
};

// Mobile stacking order strictly requested: B.Tech CSE -> Class 12th -> Class 10th
const MOBILE_ORDER = [MILESTONE_COLLEGE, MILESTONE_12TH, MILESTONE_10TH];

// Build a zero-overlap rounded PCB circuit path:
// Stage 1 (10th right node -> down corridor -> violet junction beside 12th + short stub into 12th node)
// Stage 2 (12th junction -> sweep straight across BEHIND center character -> curve up -> College left node)
function buildCircuitPath(pts) {
  if (!pts) return null;
  const { n1, n2, n3 } = pts;
  const laneX = Math.max(n1.x, n2.x) + 38;
  const riseX = (n2.x + n3.x) * 0.56;
  const r = 18;

  // Stage 1: n1 -> right to laneX -> rounded drop straight down to junction at (laneX, n2.y)
  const stage1 = [
    `M ${n1.x} ${n1.y}`,
    `L ${laneX - r} ${n1.y}`,
    `Q ${laneX} ${n1.y} ${laneX} ${n1.y + r}`,
    `L ${laneX} ${n2.y}`,
  ].join(' ');

  // Short crisp stub bridging junction (laneX, n2.y) directly into 12th right-edge node (n2.x, n2.y)
  const stub12 = `M ${n2.x} ${n2.y} L ${laneX} ${n2.y}`;

  // Stage 2: junction -> sweep horizontally BEHIND center character -> curve up -> enter College left node (n3)
  const stage2 = [
    `M ${laneX} ${n2.y}`,
    `L ${riseX - r} ${n2.y}`,
    `Q ${riseX} ${n2.y} ${riseX} ${n2.y - r}`,
    `L ${riseX} ${n3.y + r}`,
    `Q ${riseX} ${n3.y} ${riseX + r} ${n3.y}`,
    `L ${n3.x} ${n3.y}`,
  ].join(' ');

  // Continuous single path for uninterrupted Framer Motion snake-pulse traversal
  const full = [
    `M ${n1.x} ${n1.y}`,
    `L ${laneX - r} ${n1.y}`,
    `Q ${laneX} ${n1.y} ${laneX} ${n1.y + r}`,
    `L ${laneX} ${n2.y - r}`,
    `Q ${laneX} ${n2.y} ${laneX + r} ${n2.y}`,
    `L ${riseX - r} ${n2.y}`,
    `Q ${riseX} ${n2.y} ${riseX} ${n2.y - r}`,
    `L ${riseX} ${n3.y + r}`,
    `Q ${riseX} ${n3.y} ${riseX + r} ${n3.y}`,
    `L ${n3.x} ${n3.y}`,
  ].join(' ');

  return { stage1, stub12, stage2, full, junction: { x: laneX, y: n2.y } };
}

function ConnectorNode({ color, glow, active, side = 'right', nodeRef }) {
  return (
    <div
      ref={nodeRef}
      aria-hidden="true"
      className={`hidden lg:flex items-center justify-center shrink-0 relative w-6 h-6 ${
        side === 'right' ? 'ml-5' : 'mr-5'
      }`}
    >
      {/* Expanding pulse halo when snake spark reaches this milestone */}
      <span
        className="absolute inset-0 rounded-full transition-[opacity,transform] duration-300"
        style={{
          backgroundColor: color,
          opacity: active ? 0.34 : 0.14,
          transform: active ? 'scale(1.9)' : 'scale(1)',
          filter: 'blur(4px)',
        }}
      />
      {/* Crisp glowing core node */}
      <span
        className="relative z-10 w-3.5 h-3.5 rounded-full border-2 transition-[background-color,transform,box-shadow] duration-300"
        style={{
          backgroundColor: active ? '#FFFFFF' : color,
          borderColor: color,
          transform: active ? 'scale(1.25)' : 'scale(1)',
          boxShadow: active
            ? `0 0 22px 4px ${glow}, 0 0 8px #FFFFFF`
            : `0 0 12px 1px ${glow}`,
        }}
      />
    </div>
  );
}

function MilestonePanel({ milestone, side = 'left', active, isHero = false, nodeRef, onHover, contentStyle, HeadingTag = 'h3' }) {
  const Icon = milestone.icon;
  const isLeft = side === 'left';

  return (
    <div
      onMouseEnter={() => onHover(milestone.id)}
      onMouseLeave={() => onHover(null)}
      className={`group relative flex items-center min-w-0 ${
        isLeft ? 'justify-end text-right' : 'justify-start text-left'
      }`}
    >
      {/* Open Frameless Content Block (slides smoothly with scroll while ConnectorNode stays 0.00px locked!) */}
      <motion.div
        style={contentStyle}
        className={`relative min-w-0 flex-1 will-change-transform ${isHero ? 'max-w-[380px]' : 'max-w-[350px]'}`}
      >
        {/* Subtle radial ambient bloom when snake pulse powers this milestone */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -inset-y-4 rounded-full transition-opacity duration-300"
          style={{
            opacity: active ? 1 : 0,
            background: `radial-gradient(ellipse at ${isLeft ? '85%' : '15%'} 50%, ${milestone.softBg} 0%, transparent 72%)`,
          }}
        />

        {/* Eyebrow: Year • Label */}
        <div
          className={`relative z-10 flex items-center gap-2.5 mb-2.5 ${
            isLeft ? 'justify-end' : 'justify-start'
          }`}
        >
          {!isLeft && (
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
              style={{
                backgroundColor: milestone.softBg,
                boxShadow: active ? `0 0 18px ${milestone.glow}` : `0 0 10px -4px ${milestone.glow}`,
              }}
            >
              <Icon size={15} style={{ color: milestone.accent }} />
            </span>
          )}

          <span
            className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: milestone.accent }}
          >
            {milestone.year} &bull; {milestone.label}
          </span>

          {isLeft && (
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
              style={{
                backgroundColor: milestone.softBg,
                boxShadow: active ? `0 0 18px ${milestone.glow}` : `0 0 10px -4px ${milestone.glow}`,
              }}
            >
              <Icon size={15} style={{ color: milestone.accent }} />
            </span>
          )}
        </div>

        {/* Sleek Frameless Laser Accent Rule */}
        <div
          className="relative z-10 h-[1.5px] w-full mb-3.5 rounded-full transition-opacity duration-300"
          style={{
            background: milestone.lineGrad,
            opacity: active ? 1 : 0.6,
            boxShadow: active ? `0 0 14px ${milestone.glow}` : 'none',
          }}
        />

        {/* Title */}
        <HeadingTag
          className={`relative z-10 font-display font-bold tracking-tight leading-snug transition-colors duration-200 ${
            isHero
              ? 'text-2xl sm:text-[26px] text-white'
              : 'text-xl sm:text-[22px] text-slate-100 group-hover:text-white'
          }`}
        >
          {milestone.title}
        </HeadingTag>

        {/* Optional Subtitle */}
        {milestone.subtitle && (
          <p className="relative z-10 text-slate-400 text-sm sm:text-[15px] leading-relaxed mt-1.5 font-medium">
            {milestone.subtitle}
          </p>
        )}

        {/* Inline Tags (College Hero Milestone) */}
        {milestone.tags && (
          <div className={`relative z-10 flex flex-wrap gap-2 mt-3 ${isLeft ? 'justify-end' : 'justify-start'}`}>
            {milestone.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold text-amber-200 bg-[#fbbf24]/[0.08] border border-[#fbbf24]/25"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Glowing Score Badge */}
        <div className={`relative z-10 mt-4 flex ${isLeft ? 'justify-end' : 'justify-start'}`}>
          <span
            className={`edu-score-pill ${SCORE_PILL_CLASS[milestone.id] || ''} ${
              active ? 'edu-score-active' : ''
            } inline-flex items-center gap-2 rounded-full font-display font-extrabold tracking-wide transition-[transform,box-shadow] duration-300 ${
              isHero ? 'px-4 py-1.5 text-base sm:text-lg' : 'px-3.5 py-1 text-sm sm:text-base'
            }`}
            style={{
              transform: active ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            <span className="edu-score-dot w-2 h-2 rounded-full shrink-0" />
            {milestone.score}
          </span>
        </div>
      </motion.div>

      {/* Circular Glowing Connector Node */}
      {isLeft ? (
        <ConnectorNode
          nodeRef={nodeRef}
          color={milestone.accent}
          glow={milestone.glow}
          active={active}
          side="right"
        />
      ) : null}
      {!isLeft ? (
        <div className="order-first">
          <ConnectorNode
            nodeRef={nodeRef}
            color={milestone.accent}
            glow={milestone.glow}
            active={active}
            side="left"
          />
        </div>
      ) : null}
    </div>
  );
}

export default function EducationSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const node10Ref = useRef(null);
  const node12Ref = useRef(null);
  const nodeCollegeRef = useRef(null);

  const isVisible = useInView(sectionRef, { once: false, amount: 0.05 });
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const DesktopHeading = isDesktop ? 'h3' : 'p';
  const MobileHeading = isDesktop ? 'p' : 'h3';

  // Live reversible scroll-linked motion across the entire #education section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Header glide (reversible on scroll up/down)
  const headerY = useTransform(smoothScroll, [0.02, 0.24], [32, 0]);
  const headerOpacity = useTransform(smoothScroll, [0.02, 0.22], [0.15, 1]);

  // Center character 3D depth parallax (outer wrapper — separate from inner idle float!)
  const charParallaxY = useTransform(smoothScroll, [0, 0.5, 1], [58, 0, -40]);
  const charScale = useTransform(smoothScroll, [0.06, 0.38, 0.85], [0.9, 1, 0.97]);

  // Spotlight atmospheric drift tied to scroll
  const spotlightY = useTransform(smoothScroll, [0, 1], [48, -48]);
  const spotlightScale = useTransform(smoothScroll, [0, 0.5, 1], [0.78, 1.06, 1.18]);

  // Live scroll-drawn neon circuit beam (0.00px locked to connector dots, completes 100% as section settles!)
  const stage1Draw = useTransform(smoothScroll, [0.06, 0.24], [0, 1]);
  const stub12Draw = useTransform(smoothScroll, [0.20, 0.28], [0, 1]);
  const stage2Draw = useTransform(smoothScroll, [0.24, 0.42], [0, 1]);

  // Open frameless milestone content glide (horizontal only so ConnectorNode stays 0.00px locked!)
  const x10 = useTransform(smoothScroll, [0.06, 0.24], [-36, 0]);
  const op10 = useTransform(smoothScroll, [0.06, 0.22], [0.22, 1]);
  const x12 = useTransform(smoothScroll, [0.14, 0.30], [-42, 0]);
  const op12 = useTransform(smoothScroll, [0.14, 0.28], [0.22, 1]);
  const xCol = useTransform(smoothScroll, [0.18, 0.38], [40, 0]);
  const opCol = useTransform(smoothScroll, [0.18, 0.36], [0.22, 1]);

  // Mobile vertical neon spine live draw
  const mobileSpineScale = useTransform(smoothScroll, [0.18, 0.72], [0, 1]);

  const [hoveredId, setHoveredId] = useState(null);
  const [pulseId, setPulseId] = useState(null);
  const [stageSize, setStageSize] = useState({ w: 1200, h: 560 });
  const [anchorPts, setAnchorPts] = useState(null);

  // Dynamically measure exact center coordinates of all 3 glowing connector nodes
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const measure = () => {
      const sRect = stage.getBoundingClientRect();
      if (sRect.width < 100 || !node10Ref.current || !node12Ref.current || !nodeCollegeRef.current) {
        return;
      }
      const getCenter = (el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - sRect.left + r.width / 2,
          y: r.top - sRect.top + r.height / 2,
        };
      };
      setStageSize({ w: sRect.width, h: sRect.height });
      setAnchorPts({
        n1: getCenter(node10Ref.current),
        n2: getCenter(node12Ref.current),
        n3: getCenter(nodeCollegeRef.current),
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const settleTimer = setTimeout(measure, 350);

    return () => {
      ro.disconnect();
      clearTimeout(settleTimer);
    };
  }, []);

  // Sequentially light up each milestone node in sync with the 5.2s snake pulse loop (paused off-screen!)
  useEffect(() => {
    if (prefersReduced) {
      setPulseId((prev) => (prev === 'college' ? prev : 'college'));
      return undefined;
    }
    if (!isVisible) {
      setPulseId((prev) => (prev === null ? prev : null));
      return undefined;
    }

    const cycleMs = 5200; // 4.6s travel + 0.6s pause
    let t1 = null;
    let t2 = null;
    let t3 = null;
    let tOff = null;
    let loopTimer = null;

    const run = () => {
      setPulseId('10th');
      t1 = setTimeout(() => setPulseId('12th'), 1650);
      t2 = setTimeout(() => setPulseId('college'), 4050);
      t3 = setTimeout(() => setPulseId(null), 4750);
      loopTimer = setTimeout(run, cycleMs);
    };

    tOff = setTimeout(run, 180);
    return () => {
      clearTimeout(tOff);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(loopTimer);
    };
  }, [isVisible, prefersReduced]);

  const paths = buildCircuitPath(anchorPts);
  const activeId = hoveredId || pulseId;

  return (
    <section
      id="education"
      ref={sectionRef}
      className="relative w-full py-10 lg:py-4 [@media(min-height:820px)]:lg:py-11 scroll-mt-20 overflow-hidden bg-[#040711] text-white"
    >
      {/* Top & bottom subtle hairline dividers matching section rhythm */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#22d3ee]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#fbbf24]/35 to-transparent"
      />

      {/* Ambient radial cyan, violet & warm-gold atmospheric spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] left-[4%] w-[520px] h-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.09) 0%, rgba(167, 139, 250, 0.04) 44%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[6%] right-[4%] w-[560px] h-[560px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(251, 191, 36, 0.11) 0%, rgba(167, 139, 250, 0.04) 46%, transparent 74%)',
        }}
      />

      {/* Delicate coordinate dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 28%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 84% 76% at 50% 50%, #000 28%, transparent 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* 1. Top Center Header (live reversible scroll glide) */}
        <motion.div
          style={prefersReduced ? undefined : { y: headerY, opacity: headerOpacity }}
          className="text-center max-w-2xl mx-auto mb-4 lg:mb-2 [@media(min-height:820px)]:lg:mb-5 flex flex-col items-center will-change-transform"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1 rounded-full bg-white/[0.05] border border-white/[0.12] backdrop-blur-xl text-[11px] font-mono uppercase tracking-[0.22em] text-amber-200 mb-2.5 shadow-[0_0_24px_-8px_rgba(251,191,36,0.4)]">
            <span className="relative flex h-2.5 w-2.5">
              {!prefersReduced && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22d3ee] opacity-75" />
              )}
              <span
                className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22d3ee]"
                style={{ boxShadow: '0 0 12px #22d3ee' }}
              />
            </span>
            Education
          </div>

          <h2 className="font-display font-black tracking-[-0.03em] leading-[1.03] text-4xl sm:text-5xl lg:text-[46px] mb-2">
            <span className="text-white">Academic </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(105deg, #FFFFFF 0%, #FDE68A 58%, #FBBF24 100%)',
              }}
            >
              Journey.
            </span>
          </h2>

          <p className="text-slate-400 text-sm sm:text-base font-medium leading-relaxed">
            From school fundamentals to a Computer Science Engineering degree.
          </p>
        </motion.div>

        {/* DESKTOP PROGRESSIVE CIRCUIT MILESTONE STAGE (lg+) */}
        <div
          ref={stageRef}
          className="hidden lg:grid relative grid-cols-12 gap-4 items-center min-h-[430px]"
        >
          {/* z-10: Continuous Progressive Neon Circuit Path PASSING STRICTLY BEHIND THE CHARACTER */}
          {paths && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
              className="pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
            >
              <defs>
                <linearGradient id="eduStage1Grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
                <linearGradient id="eduStage2Grad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="52%" stopColor="#67e8f9" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
                <linearGradient id="eduFullGrad" x1="15%" y1="0%" x2="88%" y2="80%">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="46%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
                <filter id="eduBeamGlow" x="-15%" y="-15%" width="130%" height="130%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Live Scroll-Drawn Stage 1 Guide (10th -> Violet Junction: Cyan -> Violet) */}
              <motion.path
                d={paths.stage1}
                fill="none"
                stroke="url(#eduStage1Grad)"
                strokeWidth="2.4"
                strokeOpacity="0.58"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={prefersReduced ? undefined : { pathLength: stage1Draw }}
              />

              {/* Live Scroll-Drawn horizontal stub bridging 12th right node directly into the violet junction */}
              <motion.path
                d={paths.stub12}
                fill="none"
                stroke="#a78bfa"
                strokeWidth={activeId === '12th' ? '3' : '2.4'}
                strokeOpacity={activeId === '12th' ? '1' : '0.62'}
                strokeLinecap="round"
                filter={activeId === '12th' ? 'url(#eduBeamGlow)' : undefined}
                style={{
                  transition: 'stroke-width 0.25s ease, stroke-opacity 0.25s ease',
                  ...(prefersReduced ? {} : { pathLength: stub12Draw }),
                }}
              />

              {/* Subtle violet T-junction node beside 12th */}
              <circle
                cx={paths.junction.x}
                cy={paths.junction.y}
                r={activeId === '12th' ? 4.2 : 3}
                fill={activeId === '12th' ? '#FFFFFF' : '#a78bfa'}
                filter="url(#eduBeamGlow)"
                style={{ transition: 'r 0.25s ease, fill 0.25s ease' }}
              />

              {/* Live Scroll-Drawn Stage 2 Guide (12th Junction -> Behind Character -> College: Violet -> Gold) */}
              <motion.path
                d={paths.stage2}
                fill="none"
                stroke="url(#eduStage2Grad)"
                strokeWidth="2.4"
                strokeOpacity="0.58"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={prefersReduced ? undefined : { pathLength: stage2Draw }}
              />

              {/* Continuous Framer Motion Snake-Pulse Traveling 10th -> 12th -> Behind Character -> College */}
              {!prefersReduced && isVisible && (
                <>
                  {/* Luminous gradient tail */}
                  <motion.path
                    d={paths.full}
                    fill="none"
                    stroke="url(#eduFullGrad)"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#eduBeamGlow)"
                    initial={{ pathLength: 0.14, pathOffset: 0, opacity: 0 }}
                    animate={{
                      pathLength: 0.14,
                      pathOffset: [0, 0.86],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 4.6,
                      repeat: Infinity,
                      repeatDelay: 0.6,
                      ease: 'linear',
                    }}
                  />
                  {/* Tip-locked bright white leading spark head */}
                  <motion.path
                    d={paths.full}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#eduBeamGlow)"
                    initial={{ pathLength: 0.032, pathOffset: 0.108, opacity: 0 }}
                    animate={{
                      pathOffset: [0.108, 0.968],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 4.6,
                      repeat: Infinity,
                      repeatDelay: 0.6,
                      ease: 'linear',
                    }}
                  />
                </>
              )}
            </svg>
          )}

          {/* Left Column: Upper-Left (2020 • 10th) & Lower-Left (2022 • 12th) */}
          <div className="col-span-4 relative z-20 flex flex-col justify-between gap-12 py-2 min-w-0">
            <MilestonePanel
              milestone={MILESTONE_10TH}
              side="left"
              active={activeId === '10th'}
              nodeRef={node10Ref}
              onHover={setHoveredId}
              contentStyle={prefersReduced ? undefined : { x: x10, opacity: op10 }}
              HeadingTag={DesktopHeading}
            />

            <MilestonePanel
              milestone={MILESTONE_12TH}
              side="left"
              active={activeId === '12th'}
              nodeRef={node12Ref}
              onHover={setHoveredId}
              contentStyle={prefersReduced ? undefined : { x: x12, opacity: op12 }}
              HeadingTag={DesktopHeading}
            />
          </div>

          {/* Center Column (z-20 Foreground): EXACT Attached Character Cutout with 3D Scroll Parallax */}
          <div className="col-span-4 relative flex flex-col items-center justify-center min-w-0">
            {/* Seamless Ambient Radial Gold & Cyan Spotlight drifting smoothly with scroll (NO hard oval edge!) */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? {
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.16) 0%, rgba(167, 139, 250, 0.10) 26%, rgba(251, 191, 36, 0.12) 44%, transparent 66%)',
                    }
                  : {
                      y: spotlightY,
                      scale: spotlightScale,
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.16) 0%, rgba(167, 139, 250, 0.10) 26%, rgba(251, 191, 36, 0.12) 44%, transparent 66%)',
                    }
              }
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] z-0 will-change-transform"
            />

            {/* Soft ground contact glow under sneakers */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 w-[200px] h-[30px] rounded-full z-0 blur-lg"
              style={{
                background:
                  'radial-gradient(ellipse, rgba(34, 211, 238, 0.28) 0%, rgba(251, 191, 36, 0.22) 48%, transparent 72%)',
              }}
            />

            {/* Outer Scroll Parallax Wrapper (keeps style.y separate from inner animate.y to prevent jitter!) */}
            <motion.div
              style={prefersReduced ? undefined : { y: charParallaxY, scale: charScale }}
              className="relative z-20 will-change-transform flex flex-col items-center"
            >
              {/* Inner Gentle Idle Float Wrapper */}
              <motion.div
                className="flex flex-col items-center will-change-transform"
                animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <img
                  src="/assets/education_character.webp"
                  alt="Ankuj Matre holding laptop representing B.Tech CSE education"
                  width={315}
                  height={925}
                  decoding="async"
                  loading="lazy"
                  className="w-[144px] xl:w-[152px] h-auto select-none pointer-events-none"
                  style={{
                    filter: 'drop-shadow(0 22px 34px rgba(0,0,0,0.68))',
                  }}
                  draggable={false}
                />

                {/* Floating Glass Pill below character */}
                <div className="mt-2.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#060E20]/[0.82] backdrop-blur-xl border border-[#fbbf24]/35 shadow-[0_0_24px_-6px_rgba(251,191,36,0.45)]">
                  <span
                    className="w-2 h-2 rounded-full bg-[#fbbf24]"
                    style={{ boxShadow: '0 0 10px #fbbf24' }}
                  />
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-amber-100 uppercase">
                    B.TECH CSE &bull; 2022–2026
                  </span>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Right Column: Middle-Right (2022–2026 • COLLEGE — Hero Milestone) */}
          <div className="col-span-4 relative z-20 flex items-center min-w-0">
            <div className="w-full">
              <MilestonePanel
                milestone={MILESTONE_COLLEGE}
                side="right"
                isHero
                active={activeId === 'college'}
                nodeRef={nodeCollegeRef}
                onHover={setHoveredId}
                contentStyle={prefersReduced ? undefined : { x: xCol, opacity: opCol }}
                HeadingTag={DesktopHeading}
              />
            </div>
          </div>
        </div>

        {/* MOBILE & TABLET STACK (< 1024px): Header -> Center Character -> B.Tech CSE -> Class 12th -> Class 10th */}
        <div className="lg:hidden flex flex-col items-center gap-10">
          {/* Center Character */}
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px]"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.16) 0%, rgba(167, 139, 250, 0.10) 28%, rgba(251, 191, 36, 0.12) 45%, transparent 66%)',
              }}
            />
            <img
              src="/assets/education_character.webp"
              alt="Ankuj Matre holding laptop representing B.Tech CSE education"
              width={315}
              height={925}
              decoding="async"
              loading="lazy"
              className="relative z-10 w-[160px] sm:w-[180px] h-auto select-none pointer-events-none"
              style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.65))' }}
              draggable={false}
            />
            <div className="relative z-10 mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#060E20]/[0.82] backdrop-blur-xl border border-[#fbbf24]/35 shadow-[0_0_22px_-6px_rgba(251,191,36,0.45)]">
              <span
                className="w-2 h-2 rounded-full bg-[#fbbf24]"
                style={{ boxShadow: '0 0 10px #fbbf24' }}
              />
              <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-amber-100 uppercase">
                B.TECH CSE &bull; 2022–2026
              </span>
            </div>
          </div>

          {/* Open Frameless Stacked Milestones with Live Scroll-Drawn Vertical Neon Spine */}
          <div className="relative w-full max-w-md pl-7 space-y-9">
            <motion.div
              aria-hidden="true"
              className="absolute left-[7px] top-2 bottom-2 w-[2px] rounded-full origin-top will-change-transform"
              style={{
                scaleY: prefersReduced ? 1 : mobileSpineScale,
                background: 'linear-gradient(180deg, #fbbf24 0%, #a78bfa 50%, #22d3ee 100%)',
                boxShadow: '0 0 12px rgba(167, 139, 250, 0.45)',
              }}
            />
            {MOBILE_ORDER.map((m, idx) => {
              const Icon = m.icon;
              const isHero = m.id === 'college';
              return (
                <motion.div
                  key={m.id}
                  initial={prefersReduced ? false : { opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="relative min-w-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-2 w-3.5 h-3.5 rounded-full border-2"
                    style={{
                      backgroundColor: m.accent,
                      borderColor: '#040711',
                      boxShadow: `0 0 14px ${m.glow}`,
                    }}
                  />
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={15} style={{ color: m.accent }} />
                    <span
                      className="font-mono text-[11px] font-bold uppercase tracking-[0.18em]"
                      style={{ color: m.accent }}
                    >
                      {m.year} &bull; {m.label}
                    </span>
                  </div>
                  <div
                    className="h-[1.5px] w-full mb-3 rounded-full"
                    style={{ background: `linear-gradient(90deg, ${m.accent} 0%, transparent 100%)` }}
                  />
                  <MobileHeading className={`font-display font-bold text-white leading-snug ${isHero ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'}`}>
                    {m.title}
                  </MobileHeading>
                  {m.subtitle && (
                    <p className="text-slate-400 text-sm mt-1 leading-relaxed">{m.subtitle}</p>
                  )}
                  {m.tags && (
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {m.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold text-amber-200 bg-[#fbbf24]/[0.08] border border-[#fbbf24]/25"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-3">
                    <span
                      className={`edu-score-pill ${SCORE_PILL_CLASS[m.id] || ''} inline-flex items-center gap-2 px-3.5 py-1 rounded-full font-display font-extrabold text-sm`}
                    >
                      <span className="edu-score-dot w-2 h-2 rounded-full shrink-0" />
                      {m.score}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
