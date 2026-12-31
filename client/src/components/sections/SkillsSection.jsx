import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { SKILL_TREES } from '../../data/skillsData';
import SkillsSnakeStage from '../ui/SkillsSnakeStage';
import ScrollRevealStage from '../ui/ScrollRevealStage';

const ROW_HEIGHT = 48; // Exact px pitch so SVG branches and skill rows align millimeter-perfectly

// Build a smooth rounded 90° SVG branch path from trunk top (x=16, y=0) into skill row idx center
function buildBranchPath(idx) {
  const targetY = idx * ROW_HEIGHT + ROW_HEIGHT / 2;
  const r = 12;
  return `M 16 0 L 16 ${targetY - r} Q 16 ${targetY} ${16 + r} ${targetY} L 40 ${targetY}`;
}

/**
 * 4-Way Horizontal-to-Vertical Glowing Power Splitter Bus SVG
 * Eliminates empty vertical gap by directly wiring the orbit bottom-center node into all 4 columns.
 */
function PowerSplitterBridge({ isVisible, prefersReduced }) {
  const bridgeRef = useRef(null);
  const [busW, setBusW] = useState(0);

  useLayoutEffect(() => {
    const el = bridgeRef.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setBusW((prev) => (prev === w ? prev : w));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Exact dead-center X coordinates for lg:grid-cols-4 gap-10 (gap = 40px)
  const gap = 40;
  const safeBusW = busW > 0 ? busW : 1;
  const colW = (safeBusW - gap * 3) / 4;
  const centers = [0, 1, 2, 3].map((i) => i * (colW + gap) + colW / 2);
  const midX = safeBusW / 2;
  const r = 14;
  const busY = 42;
  const h = 90;

  const makeRoute = (tx) => {
    const dir = tx < midX ? -1 : 1;
    return `M ${midX} 0 L ${midX} ${busY - r} Q ${midX} ${busY} ${midX + dir * r} ${busY} L ${tx - dir * r} ${busY} Q ${tx} ${busY} ${tx} ${busY + r} L ${tx} ${h}`;
  };

  const routes = [
    { d: makeRoute(centers[0]), x: centers[0], color: '#22d3ee', delay: 0 },
    { d: makeRoute(centers[1]), x: centers[1], color: '#22d3ee', delay: 0.28 },
    { d: makeRoute(centers[2]), x: centers[2], color: '#a78bfa', delay: 0.56 },
    { d: makeRoute(centers[3]), x: centers[3], color: '#a78bfa', delay: 0.84 },
  ];

  return (
    <div
      ref={bridgeRef}
      aria-hidden="true"
      className="relative w-full h-24 -mt-1 z-20 pointer-events-none"
    >
      {/* Glowing source node flush against bottom-center of the orbit stage */}
      <span
        className="absolute top-[-5px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#22d3ee]"
        style={{ boxShadow: '0 0 20px 5px rgba(34,211,238,0.9), 0 0 7px #ffffff' }}
      />

      {/* Desktop 4-way splitter bus (rendered only once real container width is measured) */}
      {busW > 0 && (
        <svg
          viewBox={`0 0 ${busW} ${h}`}
          preserveAspectRatio="none"
          className="hidden lg:block w-full h-full overflow-visible"
        >
        <defs>
          <filter id="busGlow" x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle shared center trunk line from node down to horizontal bus */}
        <line
          x1={midX}
          y1="0"
          x2={midX}
          y2={busY}
          stroke="#22d3ee"
          strokeWidth="1.6"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />

        {routes.map((rt, i) => (
          <g key={i}>
            {/* Base wire guide */}
            <path
              d={rt.d}
              fill="none"
              stroke={rt.color}
              strokeWidth="1.6"
              strokeOpacity="0.28"
              strokeLinecap="round"
            />
            {/* Continuous snake energy tail racing from center node down into each column */}
            {!prefersReduced && (
              <>
                <motion.path
                  d={rt.d}
                  fill="none"
                  stroke={rt.color}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  filter="url(#busGlow)"
                  initial={{ pathLength: 0.2, pathOffset: 0, opacity: 0 }}
                  animate={
                    isVisible
                      ? { pathLength: 0.2, pathOffset: [0, 0.8], opacity: [0, 1, 1, 0] }
                      : { opacity: 0 }
                  }
                  transition={{
                    duration: 2.35,
                    repeat: Infinity,
                    repeatDelay: 0.75,
                    delay: rt.delay,
                    ease: 'easeInOut',
                  }}
                />
                <motion.path
                  d={rt.d}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.04, pathOffset: 0.16, opacity: 0 }}
                  animate={
                    isVisible
                      ? { pathOffset: [0.16, 0.96], opacity: [0, 1, 1, 0] }
                      : { opacity: 0 }
                  }
                  transition={{
                    duration: 2.35,
                    repeat: Infinity,
                    repeatDelay: 0.75,
                    delay: rt.delay,
                    ease: 'easeInOut',
                  }}
                />
              </>
            )}
          </g>
        ))}

        {/* Small central split junction node at y=42 */}
        <circle
          cx={midX}
          cy={busY}
          r="2.6"
          fill="#22d3ee"
          filter="url(#busGlow)"
        />

        {/* 4 column landing dots aligned dead-center atop each column laser bar */}
        {routes.map((rt) => (
          <circle
            key={rt.x}
            cx={rt.x}
            cy={h - 1}
            r="3.5"
            fill={rt.color}
            filter="url(#busGlow)"
          />
        ))}
      </svg>
      )}

      {/* Mobile simple center vertical drop */}
      <div className="lg:hidden relative w-[1.5px] h-full mx-auto bg-gradient-to-b from-[#22d3ee] via-[#38bdf8]/65 to-[#a78bfa]/25 overflow-hidden">
        {!prefersReduced && isVisible && (
          <motion.span
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[3px] h-8 rounded-full bg-gradient-to-b from-transparent via-[#22d3ee] to-white will-change-transform"
            animate={{ y: [-28, 96] }}
            transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
          />
        )}
      </div>
    </div>
  );
}

function CircuitTreeColumn({
  group,
  colIndex,
  inView,
  isVisible,
  prefersReduced,
  activeCat,
  onSelectCategory,
  hoveredSkill,
  onHoverSkill,
}) {
  const GroupIcon = group.icon;
  const isCatSelected = activeCat === group.filterId;
  const count = group.items.length;
  const svgHeight = count * ROW_HEIGHT;
  const filterId = `snakeGlow-${colIndex}`;

  // Sequential skill charging index synchronized to snake pulse timing (paused off-screen!)
  const [chargedIdx, setChargedIdx] = useState(-1);

  useEffect(() => {
    if (!isVisible || prefersReduced) {
      setChargedIdx((prev) => (prev === -1 ? prev : -1));
      return undefined;
    }
    const stepMs = 560; // Each skill powers on cleanly in sequence
    const cyclePauseMs = 950;
    let stepTimer = null;
    let startTimer = null;

    const runCycle = () => {
      let idx = 0;
      const tick = () => {
        if (idx < count) {
          setChargedIdx(idx);
          idx += 1;
          stepTimer = setTimeout(tick, stepMs);
        } else {
          setChargedIdx(-1);
          stepTimer = setTimeout(runCycle, cyclePauseMs);
        }
      };
      tick();
    };

    startTimer = setTimeout(runCycle, 350 + group.colOffsetMs);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(stepTimer);
    };
  }, [isVisible, prefersReduced, count, group.colOffsetMs]);

  return (
    <div className="relative flex flex-col min-w-0">
      {/* Top 1.5px Horizontal Neon Laser Divider Line */}
      <div className="relative mb-5">
        <motion.div
          initial={prefersReduced ? false : { scaleX: 0 }}
          animate={inView || prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.6, delay: colIndex * 0.08, ease: [0.16, 1, 0.3, 1] }}
          style={{
            transformOrigin: '50% 50%',
            background: group.laserGrad,
            boxShadow: `0 2px 18px 0 ${group.glow}`,
          }}
          className="h-[1.5px] w-full rounded-full"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none block h-3 w-full opacity-40 blur-md -mt-1"
          style={{ background: group.laserGrad }}
        />
      </div>

      {/* Clickable Frameless Category Header (Filters Orbit Above!) */}
      <button
        type="button"
        aria-pressed={isCatSelected}
        onClick={() => onSelectCategory(isCatSelected ? 'All' : group.filterId)}
        className="group/hdr relative flex items-center gap-3 text-left mb-1 min-h-[44px] lg:min-h-0 rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711]"
        title={isCatSelected ? 'Show all skills in orbit' : `Filter orbit to ${group.category}`}
      >
        <div
          className="relative z-10 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform duration-300 group-hover/hdr:scale-110"
          style={{
            background: isCatSelected ? `${group.color}2e` : `${group.color}16`,
            boxShadow: isCatSelected
              ? `0 0 22px ${group.glow}`
              : `0 0 12px -4px ${group.glow}`,
          }}
        >
          <GroupIcon size={17} style={{ color: group.color }} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3
              className={`font-display font-bold text-[17px] leading-tight tracking-tight transition-colors duration-200 ${
                isCatSelected ? 'text-white' : 'text-slate-100 group-hover/hdr:text-white'
              }`}
            >
              {group.category}
            </h3>
            {isCatSelected && (
              <span
                className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: group.color, boxShadow: `0 0 10px ${group.color}` }}
              />
            )}
          </div>
          <p className="text-[11px] font-mono text-slate-400 mt-0.5 tracking-wide">
            {group.subtitle}
          </p>
        </div>
      </button>

      {/* SVG SNAKE-GAME STYLE CIRCUIT TREE + SEQUENTIAL CHARGING SKILLS */}
      <div className="relative" style={{ height: svgHeight }}>
        {/* Precision SVG Trunk + Smooth Rounded 90° Branch Paths */}
        <svg
          aria-hidden="true"
          viewBox={`0 0 46 ${svgHeight}`}
          className="pointer-events-none absolute left-0 top-0 h-full w-[46px] overflow-visible"
        >
          <defs>
            <filter id={filterId} x="-60%" y="-20%" width="220%" height="140%">
              <feGaussianBlur stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {group.items.map((item, idx) => {
            const d = buildBranchPath(idx);
            const isHovered = hoveredSkill === item.name;
            const isCharged = chargedIdx === idx && hoveredSkill === null;
            const lit = isHovered || isCharged;
            const branchDelay = group.colOffsetMs / 1000 + idx * 0.56;

            return (
              <g key={item.name}>
                {/* Subtle Always-On Circuit Guide Path */}
                <path
                  d={d}
                  fill="none"
                  stroke={group.color}
                  strokeWidth="1.5"
                  strokeOpacity={isHovered ? 0.95 : 0.24}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Full Illuminated Wire on Hover (pathLength: 1) */}
                <motion.path
                  d={d}
                  fill="none"
                  stroke={group.color}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={`url(#${filterId})`}
                  initial={false}
                  animate={{
                    pathLength: isHovered ? 1 : 0,
                    opacity: isHovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                />

                {/* Continuous "Snake-Game Style" Luminous Energy Tail + Bright White Head */}
                {!prefersReduced && isVisible && !isHovered && (
                  <>
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={group.color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter={`url(#${filterId})`}
                      initial={{ pathLength: 0.24, pathOffset: 0, opacity: 0 }}
                      animate={{
                        pathLength: [0.16, 0.28, 0.14],
                        pathOffset: [0, 0.88],
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        duration: 1.15,
                        repeat: Infinity,
                        repeatDelay: Math.max(1.2, (count * 0.56 + 0.95) - 1.15),
                        delay: branchDelay,
                        ease: 'easeInOut',
                      }}
                    />
                    <motion.path
                      d={d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0.05, pathOffset: 0, opacity: 0 }}
                      animate={{
                        pathOffset: [0, 0.95],
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        duration: 1.15,
                        repeat: Infinity,
                        repeatDelay: Math.max(1.2, (count * 0.56 + 0.95) - 1.15),
                        delay: branchDelay,
                        ease: 'easeInOut',
                      }}
                    />
                  </>
                )}

                {/* Branch End Junction Dot (lights up on snake charge OR hover!) */}
                <circle
                  cx="40"
                  cy={idx * ROW_HEIGHT + ROW_HEIGHT / 2}
                  r={lit ? 4.2 : 2.8}
                  fill={lit ? '#FFFFFF' : group.color}
                  filter={lit ? `url(#${filterId})` : undefined}
                  style={{ transition: 'r 0.22s ease, fill 0.22s ease' }}
                />
              </g>
            );
          })}
        </svg>

        {/* Frameless Skill Rows (Clean: Junction Dot -> Brand Icon -> Skill Name ONLY, NO far-right dots!) */}
        <ul className="relative flex flex-col">
          {group.items.map((item, idx) => {
            const ItemIcon = item.icon;
            const isHovered = hoveredSkill === item.name;
            const isCharged = chargedIdx === idx && hoveredSkill === null;
            const isPowered = isHovered || isCharged;
            const isDimmed = hoveredSkill !== null && !isHovered;

            return (
              <motion.li
                key={item.name}
                initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                animate={
                  inView || prefersReduced ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }
                }
                transition={{
                  duration: 0.42,
                  delay: colIndex * 0.08 + 0.2 + idx * 0.075,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ height: ROW_HEIGHT }}
                className="flex items-center"
              >
                <button
                  type="button"
                  onMouseEnter={() => onHoverSkill(item.name)}
                  onMouseLeave={() => onHoverSkill(null)}
                  onFocus={() => onHoverSkill(item.name)}
                  onBlur={() => onHoverSkill(null)}
                  className={`relative ml-12 flex items-center gap-3 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 py-1.5 pr-3 rounded-lg text-left cursor-default transition-[transform,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711] ${
                    isHovered
                      ? 'translate-x-1.5 scale-105 opacity-100'
                      : isCharged
                        ? 'scale-105 opacity-100'
                        : isDimmed
                          ? 'opacity-40'
                          : 'opacity-90'
                  }`}
                >
                  {/* Subtle Radial Light Bloom Behind Powered / Hovered Skill */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-3 -inset-y-1 rounded-full transition-opacity duration-200"
                    style={{
                      opacity: isPowered ? 1 : 0,
                      background: `radial-gradient(ellipse at 30% 50%, ${group.bloom} 0%, transparent 72%)`,
                    }}
                  />

                  <ItemIcon
                    size={18}
                    style={{
                      color: item.color,
                      filter: isPowered
                        ? `brightness(1.35) drop-shadow(0 0 10px ${group.color})`
                        : 'none',
                    }}
                    className="relative z-10 shrink-0 transition-[filter] duration-200"
                  />

                  <span
                    style={{
                      textShadow: isPowered ? `0 0 14px ${group.glow}` : 'none',
                    }}
                    className={`relative z-10 text-[15px] font-semibold tracking-wide truncate transition-[color,text-shadow,filter] duration-200 ${
                      isPowered ? 'text-white brightness-125' : 'text-slate-200'
                    }`}
                  >
                    {item.name}
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function SkillsSection() {
  const [activeCat, setActiveCat] = useState('All');
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const treeRef = useRef(null);
  const treeInView = useInView(treeRef, { once: true, amount: 0.12 });
  const treeVisible = useInView(treeRef, { once: false, amount: 0.05 });
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="skills"
      className="relative w-full py-14 lg:py-16 scroll-mt-20 overflow-hidden bg-[#040711]"
    >
      {/* Ambient Deep-Universe Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[6%] left-[18%] w-[640px] h-[640px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 211, 238, 0.11) 0%, rgba(56, 189, 248, 0.04) 44%, transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[2%] right-[-6%] w-[620px] h-[620px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(167, 139, 250, 0.13) 0%, rgba(99, 102, 241, 0.05) 42%, transparent 72%)',
        }}
      />

      {/* Subtle Coordinate Dot Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.13]"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse 84% 78% at 50% 50%, #000 26%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 84% 78% at 50% 50%, #000 26%, transparent 100%)',
        }}
      />

      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Centered Header Pill + Large Title + Subtitle */}
        <ScrollRevealStage direction="up" distance={30} className="text-center mb-7 flex flex-col items-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-24 md:w-36 bg-gradient-to-r from-transparent to-[#2DD4BF]/50"
            />
            <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#061124]/90 backdrop-blur-xl border border-[#2DD4BF]/40 shadow-[0_0_26px_-6px_rgba(45,212,191,0.55)]">
              <span className="relative flex h-2.5 w-2.5">
                {!prefersReduced && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2DD4BF] opacity-75" />
                )}
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#2DD4BF] shadow-[0_0_12px_#2DD4BF]" />
              </span>
              <span className="font-display font-bold text-sm sm:text-base tracking-wide text-white">
                Skills
              </span>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-24 md:w-36 bg-gradient-to-l from-transparent to-[#2DD4BF]/50"
            />
          </div>

          <h2 className="font-display font-black tracking-[-0.03em] leading-[1.02] text-4xl sm:text-5xl lg:text-6xl mb-3">
            <span className="text-white">Modern </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  'linear-gradient(100deg, #2DD4BF 0%, #22D3EE 46%, #8B5CF6 100%)',
              }}
            >
              Tech Stack.
            </span>
          </h2>

          <p className="text-slate-400 font-medium max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed">
            The languages, frameworks, and tools I use to turn ideas into reality.
          </p>
        </ScrollRevealStage>

        {/* Main Interactive Planetary Orbit Stage (zero extra bottom margin!) */}
        <ScrollRevealStage direction="scale" startScale={0.94} endOffset="start 54%">
          <SkillsSnakeStage
            characterSrc="/avatar/skills_universe.webp"
            activeCat={activeCat}
            onCategoryChange={setActiveCat}
            externalHoveredSkill={hoveredSkill}
          />
        </ScrollRevealStage>

        {/* 4-Way Glowing Power Splitter Bus Bridge (ZERO empty vertical gap!) */}
        <div ref={treeRef} className="pt-0">
          <PowerSplitterBridge isVisible={treeVisible} prefersReduced={prefersReduced} />

          {/* FRAMELESS 4-COLUMN "SNAKE-GAME STYLE" ENERGY CIRCUIT TREE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 -mt-1">
            {SKILL_TREES.map((group, colIndex) => (
              <CircuitTreeColumn
                key={group.category}
                group={group}
                colIndex={colIndex}
                inView={treeInView}
                isVisible={treeVisible}
                prefersReduced={prefersReduced}
                activeCat={activeCat}
                onSelectCategory={setActiveCat}
                hoveredSkill={hoveredSkill}
                onHoverSkill={setHoveredSkill}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
