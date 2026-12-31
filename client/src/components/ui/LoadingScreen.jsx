import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';

// Smooth mechanical pacing: crisp entry, authoritative lock-in, clean hold
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

function clamp01(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function ramp(p, start, end) {
  return clamp01((p - start) / (end - start));
}

function bell(p, start, peak, end) {
  if (p <= start || p >= end) return 0;
  if (p <= peak) return clamp01((p - start) / (peak - start));
  return clamp01((end - p) / (end - peak));
}

// Geometric AM monogram centered mathematically inside octagonal chamber (cx: 257, cy: 130)
const AM_A_PATH = 'M 232 144 L 242.5 116 L 253 144';
const AM_A_BAR = 'M 236.5 135 L 248.5 135';
const AM_M_PATH = 'M 259 144 L 262.5 116 L 270.5 133 L 278.5 116 L 282 144';

// Octagonal beveled armor chamber vertices centered at (257, 130)
const OCT_OUTER = '239,94 275,94 295,114 295,146 275,166 239,166 219,146 219,114';
const OCT_BEVEL = '241,98 273,98 291,116 291,144 273,162 241,162 223,144 223,116';
const OCT_INNER = '243,102 271,102 287,118 287,142 271,158 243,158 227,142 227,118';

// ---- STAGE 2: Deterministic Seeded Branching Lightning Engine (ZERO Math.random) ----
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function subdivideSegment(rng, x1, y1, x2, y2, depth, jitter) {
  if (depth === 0) return [[x1, y1], [x2, y2]];
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const offset = (rng() - 0.5) * 2 * jitter;
  const px = mx + nx * offset;
  const py = my + ny * offset;
  const left = subdivideSegment(rng, x1, y1, px, py, depth - 1, jitter * 0.58);
  const right = subdivideSegment(rng, px, py, x2, y2, depth - 1, jitter * 0.58);
  return left.concat(right.slice(1));
}

function ptsToPath(pts) {
  return pts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`)
    .join(' ');
}

function buildBranchingBolt({ seed, waypoints, depth = 3, jitter = 11, forkCount = 2, reconnect = false }) {
  const rng = mulberry32(seed);
  let trunkPts = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const seg = subdivideSegment(
      rng,
      waypoints[i][0],
      waypoints[i][1],
      waypoints[i + 1][0],
      waypoints[i + 1][1],
      depth,
      jitter
    );
    trunkPts = i === 0 ? seg : trunkPts.concat(seg.slice(1));
  }

  const branches = [];
  const maxIdx = trunkPts.length - 5;
  for (let f = 0; f < forkCount; f++) {
    const frac = (f + 1) / (forkCount + 1);
    const idx = Math.max(2, Math.min(maxIdx, Math.floor(frac * maxIdx + (rng() - 0.5) * 3)));
    const startPt = trunkPts[idx];
    const dirSign = f % 2 === 0 ? -1 : 1;
    let endX;
    let endY;
    if (reconnect && f === 0 && idx + 5 < trunkPts.length) {
      const target = trunkPts[Math.min(trunkPts.length - 2, idx + 5)];
      endX = target[0];
      endY = target[1] + dirSign * (12 + rng() * 10);
      const loopA = subdivideSegment(rng, startPt[0], startPt[1], (startPt[0] + endX) * 0.5, endY, 2, 7);
      const loopB = subdivideSegment(rng, (startPt[0] + endX) * 0.5, endY, target[0], target[1], 2, 6);
      branches.push(ptsToPath(loopA.concat(loopB.slice(1))));
      continue;
    }
    const len = 28 + rng() * 44;
    const angle = dirSign * (0.42 + rng() * 0.55);
    endX = startPt[0] + Math.cos(angle) * len;
    endY = startPt[1] + Math.sin(angle) * len;
    const forkPts = subdivideSegment(rng, startPt[0], startPt[1], endX, endY, 2, 7.5);
    branches.push(ptsToPath(forkPts));
  }

  return { trunk: ptsToPath(trunkPts), branches };
}

// Phase A: 8 radial branching discharge filaments exploding from coupler seam (326, 130)
const CONNECTION_FILAMENTS = [
  { angle: -2.4, len: 52, seed: 101 },
  { angle: -1.65, len: 68, seed: 102 },
  { angle: -0.95, len: 74, seed: 103 },
  { angle: -0.35, len: 82, seed: 104 },
  { angle: 0.32, len: 80, seed: 105 },
  { angle: 0.96, len: 70, seed: 106 },
  { angle: 1.68, len: 66, seed: 107 },
  { angle: 2.45, len: 50, seed: 108 },
].map((f) => {
  const rng = mulberry32(f.seed);
  const ex = 326 + Math.cos(f.angle) * f.len;
  const ey = 130 + Math.sin(f.angle) * f.len;
  const trunk = subdivideSegment(rng, 326, 130, ex, ey, 2, 9);
  const mid = trunk[Math.floor(trunk.length * 0.5)];
  const bAng = f.angle + (f.seed % 2 === 0 ? 0.55 : -0.55);
  const bLen = f.len * 0.45;
  const branch = subdivideSegment(rng, mid[0], mid[1], mid[0] + Math.cos(bAng) * bLen, mid[1] + Math.sin(bAng) * bLen, 1, 5);
  return { id: `cf-${f.seed}`, trunk: ptsToPath(trunk), branch: ptsToPath(branch) };
});

// Phase B: 4 staggered branching primary lightning trunks traveling LEFT -> RIGHT
const TRAVELING_BOLTS = [
  {
    id: 'bolt-upper',
    start: 0.6,
    end: 0.78,
    phase: 0.0,
    haloW: 7.4,
    midW: 3.6,
    coreW: 1.8,
    haloColor: '#0284C7',
    midColor: '#2DD4BF',
    coreColor: '#FFFFFF',
    ...buildBranchingBolt({
      seed: 201,
      waypoints: [[328, 118], [440, 88], [568, 98], [692, 82], [818, 96], [952, 128]],
      depth: 3,
      jitter: 10,
      forkCount: 3,
      reconnect: true,
    }),
  },
  {
    id: 'bolt-lower',
    start: 0.63,
    end: 0.82,
    phase: 0.37,
    haloW: 7.0,
    midW: 3.4,
    coreW: 1.7,
    haloColor: '#0891B2',
    midColor: '#22D3EE',
    coreColor: '#ECFEFF',
    ...buildBranchingBolt({
      seed: 302,
      waypoints: [[330, 142], [456, 172], [588, 160], [716, 178], [834, 162], [950, 132]],
      depth: 3,
      jitter: 10,
      forkCount: 3,
      reconnect: true,
    }),
  },
  {
    id: 'bolt-spine',
    start: 0.66,
    end: 0.85,
    phase: 0.71,
    haloW: 6.4,
    midW: 3.2,
    coreW: 1.9,
    haloColor: '#2DD4BF',
    midColor: '#A5F3FC',
    coreColor: '#FFFFFF',
    ...buildBranchingBolt({
      seed: 403,
      waypoints: [[328, 130], [430, 114], [546, 146], [668, 114], [790, 144], [954, 130]],
      depth: 3,
      jitter: 9.5,
      forkCount: 2,
      reconnect: false,
    }),
  },
  {
    id: 'bolt-outer',
    start: 0.7,
    end: 0.89,
    phase: 0.19,
    haloW: 8.2,
    midW: 3.8,
    coreW: 1.6,
    haloColor: '#2563EB',
    midColor: '#38BDF8',
    coreColor: '#E0F2FE',
    ...buildBranchingBolt({
      seed: 504,
      waypoints: [[340, 102], [468, 62], [612, 74], [752, 58], [872, 86], [954, 128]],
      depth: 3,
      jitter: 12,
      forkCount: 3,
      reconnect: false,
    }),
  },
];

// Phase C: Secondary weapon-anchored electrical arcs (crossguard, emitter, blade edges)
const SECONDARY_ARCS = [
  { id: 'sec-guard-top', seed: 601, x1: 294, y1: 86, x2: 352, y2: 40, start: 0.64, phase: 0.1 },
  { id: 'sec-guard-bot', seed: 602, x1: 294, y1: 174, x2: 352, y2: 220, start: 0.66, phase: 0.5 },
  { id: 'sec-emit-top', seed: 603, x1: 218, y1: 96, x2: 294, y2: 92, start: 0.68, phase: 0.3 },
  { id: 'sec-emit-bot', seed: 604, x1: 218, y1: 164, x2: 294, y2: 168, start: 0.7, phase: 0.8 },
  { id: 'sec-edge-top', seed: 605, x1: 444, y1: 106, x2: 540, y2: 96, start: 0.72, phase: 0.2 },
  { id: 'sec-edge-bot', seed: 606, x1: 520, y1: 154, x2: 632, y2: 166, start: 0.74, phase: 0.6 },
].map((a) => {
  const rng = mulberry32(a.seed);
  const pts = subdivideSegment(rng, a.x1, a.y1, a.x2, a.y2, 2, 7.5);
  return { ...a, d: ptsToPath(pts) };
});

// Phase C/D: 10 restrained deterministic micro-sparks near coupler & blade tip
const DETACHED_SPARKS = [
  { x: 332, y: 102, dx: 18, dy: -28, r: 2.2, start: 0.6, end: 0.82, color: '#FFFFFF' },
  { x: 334, y: 158, dx: 16, dy: 26, r: 2.0, start: 0.61, end: 0.84, color: '#A5F3FC' },
  { x: 468, y: 98, dx: 34, dy: -24, r: 1.9, start: 0.69, end: 0.92, color: '#67E8F9' },
  { x: 612, y: 160, dx: 40, dy: 22, r: 1.8, start: 0.72, end: 0.95, color: '#2DD4BF' },
  { x: 742, y: 96, dx: 44, dy: -20, r: 1.9, start: 0.75, end: 0.97, color: '#ECFEFF' },
  { x: 848, y: 154, dx: 38, dy: 18, r: 1.7, start: 0.78, end: 0.98, color: '#38BDF8' },
  { x: 942, y: 122, dx: 34, dy: -22, r: 2.1, start: 0.8, end: 1.0, color: '#FFFFFF' },
  { x: 946, y: 138, dx: 30, dy: 20, r: 1.9, start: 0.82, end: 1.0, color: '#A5F3FC' },
  { x: 954, y: 128, dx: 36, dy: -6, r: 1.7, start: 0.84, end: 1.0, color: '#67E8F9' },
  { x: 954, y: 132, dx: 28, dy: 12, r: 1.6, start: 0.86, end: 1.0, color: '#FFFFFF' },
];

function TravelingBolt({ bolt, progressMV }) {
  // Progressive travel reveal LEFT -> RIGHT from emitter to blade tip
  const pathLen = useTransform(progressMV, (p) => ramp(p, bolt.start, bolt.end));
  const branchReveal = useTransform(progressMV, (p) => ramp(p, bolt.start + 0.04, bolt.end));
  const activeOpacity = useTransform(progressMV, (p) => {
    if (p < bolt.start) return 0;
    const enter = ramp(p, bolt.start, bolt.start + 0.04);
    // Deterministic crisp electrical flicker (no Math.random)
    const waveA = Math.abs(Math.sin((p * 42 + bolt.phase * 13) * Math.PI));
    const waveB = Math.cos((p * 23 + bolt.phase * 7) * Math.PI);
    const pulse = 0.56 + 0.34 * waveA + 0.1 * (waveB > 0 ? 1 : 0);
    return Math.min(1, enter * pulse);
  });
  const haloOpacity = useTransform(activeOpacity, (v) => v * 0.34);
  const midOpacity = useTransform(activeOpacity, (v) => v * 0.64);
  const branchCoreOpacity = useTransform(activeOpacity, (v) => v * 0.85);
  const branchGlowOpacity = useTransform(activeOpacity, (v) => v * 0.36);

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {/* Outer electric blue/cyan halo */}
      <motion.path
        d={bolt.trunk}
        stroke={bolt.haloColor}
        strokeWidth={bolt.haloW}
        style={{ pathLength: pathLen, opacity: haloOpacity }}
      />
      {/* Mid bright cyan corona */}
      <motion.path
        d={bolt.trunk}
        stroke={bolt.midColor}
        strokeWidth={bolt.midW}
        style={{ pathLength: pathLen, opacity: midOpacity }}
      />
      {/* Hot white-cyan core */}
      <motion.path
        d={bolt.trunk}
        stroke={bolt.coreColor}
        strokeWidth={bolt.coreW}
        style={{ pathLength: pathLen, opacity: activeOpacity }}
      />
      {/* Branching daughter forks */}
      {bolt.branches.map((bd, i) => (
        <g key={i}>
          <motion.path
            d={bd}
            stroke={bolt.midColor}
            strokeWidth={bolt.midW * 0.72}
            style={{ pathLength: branchReveal, opacity: branchGlowOpacity }}
          />
          <motion.path
            d={bd}
            stroke={bolt.coreColor}
            strokeWidth={bolt.coreW * 0.65}
            style={{ pathLength: branchReveal, opacity: branchCoreOpacity }}
          />
        </g>
      ))}
    </g>
  );
}

function SecondaryArc({ arc, progressMV }) {
  const opacity = useTransform(progressMV, (p) => {
    if (p < arc.start) return 0;
    const enter = ramp(p, arc.start, arc.start + 0.05);
    const flicker = 0.25 + 0.75 * Math.pow(Math.abs(Math.sin((p * 37 + arc.phase * 15) * Math.PI)), 2);
    return enter * flicker;
  });
  const glowOpacity = useTransform(opacity, (v) => v * 0.38);

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <motion.path d={arc.d} stroke="#2DD4BF" strokeWidth={4.2} style={{ opacity: glowOpacity }} />
      <motion.path d={arc.d} stroke="#ECFEFF" strokeWidth={1.45} style={{ opacity }} />
    </g>
  );
}

function SparkPoint({ sp, progressMV }) {
  const x = useTransform(progressMV, (p) => ramp(p, sp.start, sp.end) * sp.dx);
  const y = useTransform(progressMV, (p) => ramp(p, sp.start, sp.end) * sp.dy);
  const opacity = useTransform(progressMV, (p) => {
    const t = ramp(p, sp.start, sp.end);
    if (t <= 0 || t >= 1) return 0;
    return Math.sin(t * Math.PI) * 0.96;
  });
  const scale = useTransform(progressMV, (p) => 1.15 - ramp(p, sp.start, sp.end) * 0.62);
  return (
    <motion.circle
      cx={sp.x}
      cy={sp.y}
      r={sp.r}
      fill={sp.color}
      style={{ x, y, opacity, scale, transformOrigin: `${sp.x}px ${sp.y}px` }}
    />
  );
}

// Aggressive tapered futuristic sword blade geometry (left-to-right, tip at x = 954)
const BLADE_OUTER_AURA =
  'M 332 76 L 732 76 Q 868 82 970 130 Q 868 178 732 184 L 332 184 L 320 130 Z';
const BLADE_MID_AURA =
  'M 334 94 L 742 94 Q 866 99 962 130 Q 866 161 742 166 L 334 166 L 326 130 Z';
const BLADE_BODY =
  'M 332 106 L 368 102 L 424 102 L 444 106 L 764 105 Q 876 108 954 130 Q 876 152 764 155 L 444 154 L 424 158 L 368 158 L 332 154 L 326 130 Z';
const BLADE_UPPER_BEVEL =
  'M 332 106 L 368 102 L 424 102 L 444 106 L 764 105 Q 876 108 954 130 L 762 121.5 L 334 121.5 Z';
const BLADE_LOWER_BEVEL =
  'M 332 154 L 368 158 L 424 158 L 444 154 L 764 155 Q 876 152 954 130 L 762 138.5 L 334 138.5 Z';
const BLADE_CORE =
  'M 334 121.5 L 774 122.5 Q 880 124.5 944 130 Q 880 135.5 774 137.5 L 334 138.5 L 330 130 Z';
const BLADE_SPINE_HOT =
  'M 336 126.8 L 782 127.6 Q 884 128.5 940 130 Q 884 131.5 782 132.4 L 336 133.2 Z';

// ---- STAGE 3: Horizontal Slash Branching Filaments (0° exact axis, seeded deterministic) ----
const SLASH_FILAMENTS = [
  { id: 'sf-1', seed: 901, waypoints: [[0, 80], [320, 74], [640, 84], [960, 76], [1280, 82], [1600, 75], [1920, 80]] },
  { id: 'sf-2', seed: 902, waypoints: [[0, 80], [280, 56], [620, 68], [960, 52], [1340, 66], [1660, 58], [1920, 80]] },
  { id: 'sf-3', seed: 903, waypoints: [[0, 80], [340, 102], [700, 92], [1040, 108], [1380, 94], [1690, 102], [1920, 80]] },
].map((sf) => {
  const rng = mulberry32(sf.seed);
  let pts = [];
  for (let i = 0; i < sf.waypoints.length - 1; i++) {
    const seg = subdivideSegment(rng, sf.waypoints[i][0], sf.waypoints[i][1], sf.waypoints[i + 1][0], sf.waypoints[i + 1][1], 2, 11);
    pts = i === 0 ? seg : pts.concat(seg.slice(1));
  }
  return { id: sf.id, d: ptsToPath(pts) };
});

const SEGMENT_COUNT = 12;
const SEGMENT_INDICES = Array.from({ length: SEGMENT_COUNT }, (_, i) => i);

function EnergySegment({ index, progressMV, prefersReduced, fullChargeFlash }) {
  const start = index / SEGMENT_COUNT;
  const end = (index + 1) / SEGMENT_COUNT;

  const fillOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced) return 1;
    return ramp(p, start, end - 0.01);
  });

  const pulseOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced || p >= 1) return 0;
    const isCurrent = p >= start && p < end;
    if (!isCurrent) return 0;
    return 0.55 + 0.45 * Math.sin(p * 48 * Math.PI);
  });

  return (
    <div
      data-segment={index + 1}
      className="relative w-[13px] sm:w-[17px] h-[9px] sm:h-[10px] -skew-x-[22deg] rounded-[1.5px] bg-[#0C1425] border border-slate-700/75 overflow-hidden"
    >
      {/* Progressive cyan-turquoise fill */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          opacity: fillOpacity,
          background:
            index >= 9
              ? 'linear-gradient(135deg, #2DD4BF 0%, #A5F3FC 55%, #FFFFFF 100%)'
              : 'linear-gradient(135deg, #06B6D4 0%, #2DD4BF 62%, #CFFAFE 100%)',
          boxShadow: '0 0 10px rgba(45,212,191,0.75)',
        }}
      />
      {/* Active frontier traveling electrical pulse */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-white"
          style={{ opacity: pulseOpacity }}
        />
      )}
      {/* Synchronized 100% full-charge flash across all 12 segments */}
      {!prefersReduced && fullChargeFlash && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-[#ECFEFF]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.95, 0.35] }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
        />
      )}
    </div>
  );
}

// ---- STAGE 5A: Restrained Hexagonal Energy Grid Layer (tile 48×42px, unique pattern ID) ----
function HexGridLayer({ patternId, anchor, opacity }) {
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 h-[100vh] ${anchor === 'top' ? 'top-0' : 'bottom-0'}`}
      style={{
        opacity,
        maskImage: 'radial-gradient(ellipse 76% 68% at 50% 50%, #000 18%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 76% 68% at 50% 50%, #000 18%, transparent 100%)',
      }}
    >
      <svg className="w-full h-full block" aria-hidden="true">
        <defs>
          <pattern id={patternId} width={48} height={42} patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 48 10.5 L 48 31.5 L 24 42 L 0 31.5 L 0 10.5 Z"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth={0.8}
              strokeOpacity={0.9}
            />
            <path
              d="M 0 10.5 L 24 0 M 48 31.5 L 24 42"
              fill="none"
              stroke="#38BDF8"
              strokeWidth={0.6}
              strokeOpacity={0.55}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </motion.div>
  );
}

// ---- STAGE 5B: Exactly 12 Deterministic Slash Energy Fragments (seeded via mulberry32) ----
const SLASH_FRAGMENTS = (() => {
  const rng = mulberry32(777);
  return Array.from({ length: 12 }, (_, i) => {
    const dir = i % 2 === 0 ? -1 : 1;
    const xPct = 8 + ((i + 0.5) / 12) * 84 + (rng() - 0.5) * 3.5;
    const size = 5 + rng() * 5.5;
    const dx = (rng() - 0.5) * 44;
    const dy = dir * (44 + rng() * 68);
    const rot = dir * (28 + rng() * 72);
    const delay = rng() * 0.05;
    const color = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#67E8F9' : '#2DD4BF';
    return { id: `frag-${i + 1}`, xPct, size, dx, dy, rot, delay, color };
  });
})();

// ---- STAGE 5C: Sword Connection + Continuation Reveal Resonance Audio ----
// 1. /audio/sword_connect.mp3 (user-provided MP3, untouched): peak at 0.292s, triggered at p=0.34 (~1320ms on 3000ms run)
//    so exact impact peak aligns with p≈0.60 (~1612ms) as coupler jaws clamp and both sword parts join.
// 2. /audio/sword_reveal_resonance.wav (2.15s soft cinematic ambient swell, airy breeze & warm metallic tail):
//    plays once on Phase D (Home Page reveal) with smooth fade-in/out into silence.
const SWORD_CONNECT_AUDIO_URL = '/audio/sword_connect.mp3';
const SWORD_REVEAL_AUDIO_URL = '/audio/sword_reveal_resonance.wav';
const CONNECT_AUDIO_TRIGGER_P = 0.34;

// Module-level decoded AudioBuffer cache so repeat reloads/toggles never re-fetch
const swordAudioBufferCache = new Map();

function createSwordAudioEngine() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  let ctx;
  try {
    ctx = new AudioCtx();
  } catch {
    return null;
  }

  const master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);

  const buffers = {
    connect: swordAudioBufferCache.get(SWORD_CONNECT_AUDIO_URL) || null,
    reveal: swordAudioBufferCache.get(SWORD_REVEAL_AUDIO_URL) || null,
  };
  const activeSources = { connect: null, reveal: null };
  const pendingPlayTs = { connect: null, reveal: null };
  const playedOnce = { connect: false, reveal: false };
  let active = true;
  let muted = false;
  let loadingStarted = false;
  let closingTailTimer = null;

  const stopSource = (key) => {
    const src = activeSources[key];
    if (!src) return;
    try {
      src.stop();
      src.disconnect();
    } catch {
      // Ignore already-stopped source
    }
    activeSources[key] = null;
  };

  const finalizeClose = () => {
    if (closingTailTimer) {
      window.clearTimeout(closingTailTimer);
      closingTailTimer = null;
    }
    stopSource('connect');
    stopSource('reveal');
    try {
      master.disconnect();
    } catch {
      // Ignore
    }
    ctx.close().catch(() => {});
  };

  const playBuffer = (key, offsetSec = 0) => {
    const buf = buffers[key];
    if (!active || muted || playedOnce[key] || !buf || ctx.state !== 'running') return;
    if (offsetSec >= buf.duration - 0.02) return;
    playedOnce[key] = true;
    stopSource(key);
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(master);
      activeSources[key] = src;
      src.onended = () => {
        if (activeSources[key] === src) {
          activeSources[key] = null;
        }
        try {
          src.disconnect();
        } catch {
          // Ignore
        }
        if (key === 'reveal' && !active) {
          finalizeClose();
        }
      };
      src.start(0, Math.max(0, offsetSec));
    } catch {
      // Non-blocking audio error
    }
  };

  const loadOne = (key, url) => {
    if (buffers[key]) return;
    fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((arr) => (arr && active ? ctx.decodeAudioData(arr) : null))
      .then((decoded) => {
        if (!decoded) return;
        swordAudioBufferCache.set(url, decoded);
        if (!active) return;
        buffers[key] = decoded;

        if (pendingPlayTs[key] !== null) {
          const ageSec = (performance.now() - pendingPlayTs[key]) / 1000;
          pendingPlayTs[key] = null;
          if (!muted && ageSec < 0.45) {
            playBuffer(key, ageSec);
          }
        }
      })
      .catch(() => {
        // Non-blocking asset load failure
      });
  };

  const loadAssets = () => {
    if (loadingStarted || !active) return;
    loadingStarted = true;
    loadOne('connect', SWORD_CONNECT_AUDIO_URL);
    loadOne('reveal', SWORD_REVEAL_AUDIO_URL);
  };

  return {
    resume() {
      if (!active) return;
      muted = false;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(1.0, t, 0.015);
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      loadAssets();
    },
    mute() {
      muted = true;
      pendingPlayTs.connect = null;
      pendingPlayTs.reveal = null;
      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
        master.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
      } catch {
        master.gain.value = 0.0001;
      }
      stopSource('connect');
      stopSource('reveal');
    },
    playConnection() {
      if (!active || muted || playedOnce.connect) return;
      if (buffers.connect && ctx.state === 'running') {
        playBuffer('connect', 0);
      } else {
        pendingPlayTs.connect = performance.now();
      }
    },
    playReveal() {
      if (!active || muted || playedOnce.reveal) return;
      if (buffers.reveal && ctx.state === 'running') {
        playBuffer('reveal', 0);
      } else {
        pendingPlayTs.reveal = performance.now();
      }
    },
    dispose({ letRevealTailFinish = false } = {}) {
      if (!active) return;
      active = false;
      pendingPlayTs.connect = null;
      pendingPlayTs.reveal = null;
      if (letRevealTailFinish && !muted && activeSources.reveal) {
        // Allow the metallic energy echo tail to dissolve naturally into silence
        closingTailTimer = window.setTimeout(finalizeClose, 2400);
        return;
      }
      finalizeClose();
    },
  };
}

export default function LoadingScreen({ onRevealStart, onComplete, durationMs = 3000 }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(prefersReduced ? 100 : 0);
  // 'idle' -> 'compress' -> 'slash' -> 'split'
  const [slashPhase, setSlashPhase] = useState('idle');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isMobileVp, setIsMobileVp] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const audioEngineRef = useRef(null);
  const soundEnabledRef = useRef(false);
  const connectionFiredRef = useRef(false);
  const revealFiredRef = useRef(false);

  // Keep ref synchronized across React StrictMode simulated remounts
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Clean up Web Audio resources safely on unmount (allows reveal echo tail to finish cleanly)
  useEffect(() => {
    return () => {
      if (audioEngineRef.current) {
        audioEngineRef.current.dispose({ letRevealTailFinish: revealFiredRef.current });
        audioEngineRef.current = null;
      }
    };
  }, []);

  const handleToggleSound = () => {
    if (prefersReduced) return;
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);

    if (next) {
      // Never replay already-passed cues late if unmuted mid-animation
      if (progressMV.get() >= CONNECT_AUDIO_TRIGGER_P) {
        connectionFiredRef.current = true;
      }
      if (slashPhase === 'split') {
        revealFiredRef.current = true;
      }
      if (!audioEngineRef.current) {
        audioEngineRef.current = createSwordAudioEngine();
      }
      audioEngineRef.current?.resume();
    } else {
      audioEngineRef.current?.mute();
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobileVp(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const progressMV = useMotionValue(prefersReduced ? 1 : 0);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const lastPctRef = useRef(prefersReduced ? 100 : 0);

  const fireRevealStart = useRef(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    onRevealStart?.();
  });
  const fireComplete = useRef(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  });

  useEffect(() => {
    fireRevealStart.current = () => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      onRevealStart?.();
    };
  }, [onRevealStart]);

  useEffect(() => {
    fireComplete.current = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete?.();
    };
  }, [onComplete]);

  // Lock page scroll while loader is mounted
  useEffect(() => {
    if (!visible) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  // Single authoritative timeline driven over durationMs (StrictMode-safe)
  useEffect(() => {
    let cancelled = false;
    let rafId = null;
    const timers = [];
    const schedule = (fn, ms) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
      timers.push(id);
      return id;
    };

    if (prefersReduced) {
      progressMV.set(1);
      lastPctRef.current = 100;
      setProgress(100);
      schedule(() => {
        fireRevealStart.current();
        setVisible(false);
      }, 180);
      return () => {
        cancelled = true;
        timers.forEach((id) => window.clearTimeout(id));
      };
    }

    const startTime = performance.now();

    const tick = (now) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / durationMs);
      const eased = easeInOutCubic(rawT);

      progressMV.set(eased);

      // Play user-provided sword connection audio exactly once when the two components join
      if (
        soundEnabledRef.current &&
        audioEngineRef.current &&
        eased >= CONNECT_AUDIO_TRIGGER_P &&
        !connectionFiredRef.current
      ) {
        connectionFiredRef.current = true;
        audioEngineRef.current.playConnection();
      }

      const nextPct = Math.min(100, Math.round(eased * 100));
      if (nextPct !== lastPctRef.current) {
        lastPctRef.current = nextPct;
        setProgress(nextPct);
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        progressMV.set(1);
        if (lastPctRef.current !== 100) {
          lastPctRef.current = 100;
          setProgress(100);
        }
        // Phase B: Final Energy Compression (all 12 segments flash, sword compresses)
        setSlashPhase('compress');

        // Phase C: Pure 0° Horizontal Sword Slash + full-width branching cut trail (silent)
        schedule(() => {
          setSlashPhase('slash');
        }, 220);

        // Phase D: Split-Shutter Homepage Reveal (sword's metallic energy resonance releases into silence)
        schedule(() => {
          setSlashPhase('split');
          if (soundEnabledRef.current && audioEngineRef.current && !revealFiredRef.current) {
            revealFiredRef.current = true;
            audioEngineRef.current.playReveal();
          }
          fireRevealStart.current();
        }, 460);

        // Unmount cleanly after both shutters fully clear the viewport
        schedule(() => {
          setVisible(false);
        }, 1060);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [durationMs, prefersReduced, progressMV]);

  // ---- STAGE 1: Mechanical Assembly MotionValues (zero per-frame React state) ----
  // Alignment guide hairline along centerline y = 130 (visible briefly during docking)
  const guideOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.0, 0.16, 0.66) * 0.45
  );
  const guideScaleX = useTransform(progressMV, (p) => (prefersReduced ? 0 : easeOutCubic(ramp(p, 0.0, 0.24))));

  // 1. Emitter housing enters from LEFT/CENTER (holds empty octagonal socket for AM chamber)
  const emitterOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.04, 0.2)));
  const emitterX = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.04, 0.3))) * -38
  );
  const emitterY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.04, 0.3))) * -22
  );
  const emitterScale = useTransform(progressMV, (p) =>
    prefersReduced ? 1 : 0.93 + easeOutQuart(ramp(p, 0.04, 0.3)) * 0.07
  );

  // 2. Pommel + segmented grip enters from LEFT (-X)
  const hiltOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.08, 0.22)));
  const hiltX = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.08, 0.36))) * -145
  );

  // 3. Octagonal AM chamber descends independently into emitter bay and seats
  const chamberOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.18, 0.3)));
  const chamberY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.18, 0.44))) * -52
  );
  const chamberScale = useTransform(progressMV, (p) =>
    prefersReduced ? 1 : 1.14 - easeOutQuart(ramp(p, 0.18, 0.44)) * 0.14
  );

  // 4. Upper & lower aggressive crossguard fins enter separately from ABOVE and BELOW
  const guardOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.22, 0.36)));
  const guardTopY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.22, 0.48))) * -78
  );
  const guardBotY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.22, 0.48))) * 78
  );
  const guardSlideX = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.22, 0.48))) * -22
  );

  // 5. Mechanical coupler with layered locking rings slides onto emitter snout, then clamps
  const couplerOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.26, 0.4)));
  const couplerX = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.26, 0.52))) * 46
  );
  const jawTopY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.56, 0.66))) * -10
  );
  const jawBotY = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.56, 0.66))) * 10
  );

  // 6. Blade assembly enters from RIGHT (+X) and docks into coupler
  const bladeOpacity = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.32, 0.46)));
  const bladeEntryX = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : (1 - easeOutQuart(ramp(p, 0.32, 0.62))) * 195
  );

  // 7. Heavy mechanical snap-lock recoil across the entire assembled weapon on docking
  const assemblyLockX = useTransform(progressMV, (p) => {
    if (prefersReduced) return 0;
    if (p < 0.6 || p > 0.74) return 0;
    const t = (p - 0.6) / 0.14;
    return -Math.sin(t * Math.PI) * 5.2 * (1 - t * 0.42);
  });

  // 8. Stage 2: Full-power plasma core & internal channels (brighter surge at lock-in)
  const plasmaOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 1 : 0.22 + ramp(p, 0.58, 0.88) * 0.78
  );
  const auraOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced) return 0.92;
    const base = ramp(p, 0.58, 0.88) * 0.9;
    const surge = ramp(p, 0.84, 1.0) * 0.14;
    return Math.min(1, base + surge);
  });
  const channelOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0.92 : 0.28 + ramp(p, 0.54, 0.84) * 0.72
  );

  // 9. Octagonal AM chamber & monogram illumination + Phase A pulse
  const amPathLength = useTransform(progressMV, (p) => (prefersReduced ? 1 : ramp(p, 0.56, 0.82)));
  const amGlowOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced) return 1;
    return Math.min(1, ramp(p, 0.58, 0.86) + bell(p, 0.56, 0.62, 0.72) * 0.45);
  });
  const amBloomOpacity = useTransform(amGlowOpacity, (v) => v * 0.56);
  const amStrokeOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 1 : 0.3 + ramp(p, 0.54, 0.8) * 0.7
  );
  const amPulseOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : Math.min(1, bell(p, 0.56, 0.61, 0.74) * 0.9 + bell(p, 0.82, 0.9, 1.0) * 0.55)
  );
  const amPulseScale = useTransform(progressMV, (p) => {
    if (p < 0.75) return 0.92 + ramp(p, 0.56, 0.74) * 0.34;
    return 0.96 + ramp(p, 0.82, 1.0) * 0.28;
  });

  // 10. Phase A: Connection discharge starburst, branching filaments & metal bevel flash at (326, 130)
  const dischargeOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.55, 0.6, 0.74)
  );
  const dischargeScale = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : 0.45 + easeOutCubic(ramp(p, 0.55, 0.68)) * 0.85
  );
  const filamentReveal = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : easeOutCubic(ramp(p, 0.56, 0.65))
  );
  const filamentOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.55, 0.61, 0.78)
  );
  const filamentGlowOpacity = useTransform(filamentOpacity, (v) => v * 0.4);
  const metalFlashOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.56, 0.61, 0.72) * 0.68
  );

  // 11. Phase D: Blade tip concentrated energy flare & full-power overcharge core
  const tipFlareOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : ramp(p, 0.78, 0.92) * (0.85 + 0.15 * Math.sin(p * 30 * Math.PI))
  );
  const tipFlareScale = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : 0.55 + ramp(p, 0.78, 0.95) * 0.55
  );
  const overchargeGlowOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : ramp(p, 0.76, 0.96) * 0.52
  );

  // Restrained ambient obsidian cyan halo (gently strengthened at full power)
  const ambientOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0.78 : Math.min(0.98, 0.26 + ramp(p, 0.48, 0.9) * 0.72)
  );

  // ---- STAGE 5A: AM Reactor Core + Hex Grid + Single Scan Line ----
  const reactorOuterRot = useTransform(progressMV, (p) => (prefersReduced ? 0 : p * 240));
  const reactorInnerRot = useTransform(progressMV, (p) => (prefersReduced ? 0 : -180 + p * 180));
  const reactorRingOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0.62 : 0.22 + ramp(p, 0.36, 0.86) * 0.72
  );
  const reactorCoreGlowOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced) return 0.48;
    return Math.min(0.92, ramp(p, 0.42, 0.9) * 0.7 + bell(p, 0.56, 0.62, 0.74) * 0.32);
  });

  // Subtle hex grid (resting 0.055 -> brief discharge lift -> settled 0.09)
  const gridOpacity = useTransform(progressMV, (p) => {
    if (prefersReduced) return 0.06;
    return 0.055 + bell(p, 0.55, 0.62, 0.76) * 0.09 + ramp(p, 0.78, 0.96) * 0.032;
  });

  // Single horizontal cyan scan line sweeping top -> bottom once during assembly (GPU transform y)
  const scanY = useTransform(progressMV, (p) => `${ramp(p, 0.04, 0.84) * 100}vh`);
  const scanOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.04, 0.25, 0.86) * 0.58
  );

  // ---- STAGE 5B: Screen Impact (shockwave, blade ripple, light reflection, damped shake) ----
  const lockShockScale = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : 0.2 + easeOutCubic(ramp(p, 0.56, 0.74)) * 3.6
  );
  const lockShockOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.56, 0.59, 0.75) * 0.72
  );
  const rippleX = useTransform(progressMV, (p) => 316 + ramp(p, 0.59, 0.8) * 650);
  const rippleOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.59, 0.67, 0.81) * 0.58
  );
  const reflectionX = useTransform(progressMV, (p) => `${-120 + ramp(p, 0.56, 0.73) * 260}%`);
  const reflectionOpacity = useTransform(progressMV, (p) =>
    prefersReduced ? 0 : bell(p, 0.56, 0.64, 0.74) * 0.135
  );
  const lockAmp = isMobileVp ? 2.2 : 3.4;
  const slashAmp = isMobileVp ? 2.4 : 4.2;
  const lockShakeX = useTransform(progressMV, (p) => {
    if (prefersReduced || p < 0.56 || p >= 0.66) return 0;
    const t = (p - 0.56) / 0.1;
    return Math.sin(t * Math.PI * 6) * lockAmp * (1 - t);
  });
  const lockShakeY = useTransform(progressMV, (p) => {
    if (prefersReduced || p < 0.56 || p >= 0.66) return 0;
    const t = (p - 0.56) / 0.1;
    return Math.cos(t * Math.PI * 5) * lockAmp * 0.55 * (1 - t);
  });

  // Derived sword stage animation targets for Phases B, C & D
  const isCompress = !prefersReduced && slashPhase === 'compress';
  const isSlash = !prefersReduced && slashPhase === 'slash';
  const isSplit = !prefersReduced && slashPhase === 'split';
  const fullChargeFlash = !prefersReduced && slashPhase !== 'idle';

  const stageAnimate = isSplit
    ? { opacity: 0, scaleY: 0.72, x: '22%' }
    : isSlash
      ? { opacity: 1, scaleX: 1.06, scaleY: 0.86, x: '18%' }
      : isCompress
        ? { opacity: 1, scaleX: 1.03, scaleY: 0.9, x: 0 }
        : { opacity: 1, scaleX: 1, scaleY: 1, x: 0 };

  const stageTransition = isSplit
    ? { duration: 0.16, ease: 'easeOut' }
    : isSlash
      ? { duration: 0.2, ease: [0.12, 0.9, 0.24, 1] }
      : { duration: 0.2, ease: [0.22, 1, 0.36, 1] };

  return (
    <AnimatePresence onExitComplete={() => fireComplete.current()}>
      {visible && (
        <motion.div
          key="electric-sword-loader"
          role="progressbar"
          aria-label="Loading portfolio"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          data-slash-phase={slashPhase}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.15 : 0.02 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-transparent overflow-hidden select-none"
        >
          {/* PHASE D: UPPER & LOWER SPLIT SHUTTERS wrapped in subtle recoil container */}
          <motion.div
            id="sw-shutter-recoil"
            aria-hidden="true"
            initial={{ scaleX: 1, scaleY: 1 }}
            animate={
              isSlash
                ? { scaleX: [1, 1.016, 1], scaleY: [1, 0.992, 1] }
                : { scaleX: 1, scaleY: 1 }
            }
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
          >
            <motion.div
              id="sw-shutter-top"
              aria-hidden="true"
              initial={{ y: '0%' }}
              animate={isSplit ? { y: '-104%' } : { y: '0%' }}
              transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
              className="pointer-events-none absolute top-0 inset-x-0 h-[50.2%] bg-[#04060C] overflow-hidden will-change-transform"
            >
              <HexGridLayer patternId="esHexGridTop" anchor="top" opacity={gridOpacity} />
              {isSplit && (
                <div
                  className="absolute bottom-0 inset-x-0 h-[2px]"
                  style={{
                    background: 'linear-gradient(90deg, rgba(6,182,212,0.5) 0%, #ECFEFF 50%, rgba(6,182,212,0.5) 100%)',
                    boxShadow: '0 0 18px 2px rgba(45,212,191,0.9)',
                  }}
                />
              )}
            </motion.div>

            <motion.div
              id="sw-shutter-bot"
              aria-hidden="true"
              initial={{ y: '0%' }}
              animate={isSplit ? { y: '104%' } : { y: '0%' }}
              transition={{ duration: 0.56, ease: [0.76, 0, 0.24, 1] }}
              className="pointer-events-none absolute bottom-0 inset-x-0 h-[50.2%] bg-[#04060C] overflow-hidden will-change-transform"
            >
              <HexGridLayer patternId="esHexGridBot" anchor="bottom" opacity={gridOpacity} />
              {isSplit && (
                <div
                  className="absolute top-0 inset-x-0 h-[2px]"
                  style={{
                    background: 'linear-gradient(90deg, rgba(6,182,212,0.5) 0%, #ECFEFF 50%, rgba(6,182,212,0.5) 100%)',
                    boxShadow: '0 0 18px 2px rgba(45,212,191,0.9)',
                  }}
                />
              )}
            </motion.div>
          </motion.div>

          {/* STAGE 5B: Brief Diagonal Cyan-White Light Reflection (max opacity <= 0.135) */}
          {!prefersReduced && !isSplit && (
            <motion.div
              id="sw-light-reflection"
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-[-10%] left-0 w-[34vw] -skew-x-[24deg] will-change-transform"
              style={{
                x: reflectionX,
                opacity: reflectionOpacity,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(165,243,252,0.9) 50%, transparent 100%)',
              }}
            />
          )}

          {/* Single Horizontal Cyan Scanning Line (moves once during assembly, hidden on reduced motion & split) */}
          {!prefersReduced && !isSplit && (
            <motion.div
              id="sw-scan-line"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1px] will-change-transform"
              style={{
                y: scanY,
                opacity: scanOpacity,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(45,212,191,0.55) 24%, rgba(224,242,254,0.85) 50%, rgba(45,212,191,0.55) 76%, transparent 100%)',
              }}
            />
          )}

          {/* Deep Obsidian Ambient Vignette (fades cleanly as shutters split) */}
          <motion.div
            aria-hidden="true"
            animate={isSplit ? { opacity: 0 } : undefined}
            transition={{ duration: 0.14 }}
            style={{
              opacity: ambientOpacity,
              background:
                'radial-gradient(ellipse 64% 34% at 52% 49%, rgba(45,212,191,0.20) 0%, rgba(14,165,233,0.09) 40%, rgba(4,6,12,0) 76%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Dedicated Parent Micro Screen-Shake Wrappers (never overwrite assemblyLockX or chamber transforms) */}
          <motion.div
            id="sw-shake-wrapper"
            className="relative z-10 w-full flex items-center justify-center will-change-transform"
            style={prefersReduced ? undefined : { x: lockShakeX, y: lockShakeY }}
          >
            <motion.div
              id="sw-slash-shake"
              className="w-full flex items-center justify-center will-change-transform"
              animate={
                !prefersReduced && isSlash
                  ? {
                      x: [0, -slashAmp, slashAmp * 0.72, -slashAmp * 0.35, 0],
                      y: [0, slashAmp * 0.55, -slashAmp * 0.38, slashAmp * 0.16, 0],
                    }
                  : { x: 0, y: 0 }
              }
              transition={isSlash ? { duration: 0.22, ease: 'easeOut' } : { duration: 0.08 }}
            >
              {/* Centered Modular Sword Assembly (sword centerline locked to exact 50vh cut axis) */}
              <motion.div
                animate={stageAnimate}
                transition={stageTransition}
                className="relative flex flex-col items-center justify-center w-full px-3 sm:px-6 will-change-transform"
              >
            <div className="relative w-[min(94vw,900px)] flex items-center justify-center">
              <svg
                viewBox="0 0 1000 260"
                className="w-full h-auto block overflow-hidden"
                aria-hidden="true"
              >
                <defs>
                  {/* Titanium & brushed silver metallic gradients */}
                  <linearGradient id="esTitBody" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#64748B" />
                    <stop offset="16%" stopColor="#334155" />
                    <stop offset="44%" stopColor="#162032" />
                    <stop offset="76%" stopColor="#0B111E" />
                    <stop offset="100%" stopColor="#050811" />
                  </linearGradient>

                  <linearGradient id="esTitDark" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#334155" />
                    <stop offset="38%" stopColor="#111827" />
                    <stop offset="100%" stopColor="#04070F" />
                  </linearGradient>

                  <linearGradient id="esTitEdge" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.92" />
                    <stop offset="45%" stopColor="#64748B" stopOpacity="0.72" />
                    <stop offset="82%" stopColor="#334155" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#67E8F9" stopOpacity="0.6" />
                  </linearGradient>

                  <linearGradient id="esGuardFin" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#94A3B8" />
                    <stop offset="28%" stopColor="#334155" />
                    <stop offset="68%" stopColor="#121B2B" />
                    <stop offset="100%" stopColor="#060A13" />
                  </linearGradient>

                  <linearGradient id="esPlasmaBounce" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#0F172A" stopOpacity="0" />
                    <stop offset="68%" stopColor="#0E7490" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.52" />
                  </linearGradient>

                  <linearGradient id="esGripMetal" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2B3548" />
                    <stop offset="26%" stopColor="#0E1525" />
                    <stop offset="62%" stopColor="#070B14" />
                    <stop offset="100%" stopColor="#1E293B" />
                  </linearGradient>

                  {/* Feathered plasma blade gradients (zero hard horizontal stripes) */}
                  <linearGradient id="esOuterAura" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0" />
                    <stop offset="24%" stopColor="#0891B2" stopOpacity="0.14" />
                    <stop offset="50%" stopColor="#2DD4BF" stopOpacity="0.34" />
                    <stop offset="76%" stopColor="#0891B2" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
                  </linearGradient>

                  <linearGradient id="esMidAura" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
                    <stop offset="24%" stopColor="#2DD4BF" stopOpacity="0.22" />
                    <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.56" />
                    <stop offset="76%" stopColor="#2DD4BF" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
                  </linearGradient>

                  <linearGradient id="esAuraMaskGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                    <stop offset="58%" stopColor="#FFFFFF" stopOpacity="0.72" />
                    <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.36" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                  <mask id="esAuraFadeMask" maskUnits="userSpaceOnUse" x={300} y={56} width={690} height={148}>
                    <rect x={300} y={56} width={690} height={148} fill="url(#esAuraMaskGrad)" />
                  </mask>

                  <linearGradient id="esBladeBody" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#99F6E4" stopOpacity="0.94" />
                    <stop offset="18%" stopColor="#14B8A6" stopOpacity="0.88" />
                    <stop offset="68%" stopColor="#0891B2" stopOpacity="0.82" />
                    <stop offset="92%" stopColor="#38BDF8" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                  </linearGradient>

                  <linearGradient id="esBladeUpper" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ECFEFF" stopOpacity="0.92" />
                    <stop offset="58%" stopColor="#67E8F9" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.06" />
                  </linearGradient>

                  <linearGradient id="esBladeLower" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#0E7490" stopOpacity="0.08" />
                    <stop offset="56%" stopColor="#0E7490" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.72" />
                  </linearGradient>

                  <linearGradient id="esBladeCore" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="52%" stopColor="#ECFEFF" stopOpacity="0.98" />
                    <stop offset="88%" stopColor="#CFFAFE" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                  </linearGradient>

                  <radialGradient id="esLockGlint" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="40%" stopColor="#67E8F9" stopOpacity="0.75" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
                  </radialGradient>

                  <radialGradient id="esBladeHalo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.32" />
                    <stop offset="55%" stopColor="#06B6D4" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#04060C" stopOpacity="0" />
                  </radialGradient>

                  {/* Stage 5A: AM Reactor Core radial glow & inner octagonal clip */}
                  <radialGradient id="esReactorCoreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ECFEFF" stopOpacity="0.52" />
                    <stop offset="42%" stopColor="#2DD4BF" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#03060E" stopOpacity="0" />
                  </radialGradient>
                  <clipPath id="esOctInnerClip">
                    <polygon points={OCT_INNER} />
                  </clipPath>
                  {/* Stage 5B: Blade ripple clip */}
                  <clipPath id="esBladeBodyClip">
                    <path d={BLADE_BODY} />
                  </clipPath>
                  <linearGradient id="esRippleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0" />
                    <stop offset="50%" stopColor="#ECFEFF" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Faint Precision Alignment Hairline (during assembly only) */}
                <motion.line
                  x1={54}
                  y1={130}
                  x2={960}
                  y2={130}
                  stroke="#2DD4BF"
                  strokeWidth={0.85}
                  strokeDasharray="6 8"
                  style={{ opacity: guideOpacity, scaleX: guideScaleX, transformOrigin: '500px 130px' }}
                />

                {/* Master Assembled Weapon Group (executes snap-lock recoil together) */}
                <motion.g style={{ x: assemblyLockX }}>
                  {/* ======================================================== */}
                  {/* COMPONENT 4: BLADE & TANG ASSEMBLY (slides from RIGHT)   */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-blade"
                    style={{ opacity: bladeOpacity, x: bladeEntryX }}
                  >
                    {/* Soft elongated halo behind blade */}
                    <motion.ellipse
                      cx={640}
                      cy={130}
                      rx={335}
                      ry={72}
                      fill="url(#esBladeHalo)"
                      style={{ opacity: auraOpacity }}
                    />

                    {/* Feathered outer & middle plasma envelopes */}
                    <motion.g mask="url(#esAuraFadeMask)" style={{ opacity: auraOpacity }}>
                      <path d={BLADE_OUTER_AURA} fill="url(#esOuterAura)" />
                      <path d={BLADE_MID_AURA} fill="url(#esMidAura)" />
                    </motion.g>

                    {/* Tapered geometric plasma blade body */}
                    <motion.g style={{ opacity: plasmaOpacity }}>
                      <path d={BLADE_BODY} fill="url(#esBladeBody)" />
                      <path d={BLADE_UPPER_BEVEL} fill="url(#esBladeUpper)" />
                      <path d={BLADE_LOWER_BEVEL} fill="url(#esBladeLower)" />
                    </motion.g>

                    {/* Unlit metallic-edge blade frame visible even while entering */}
                    <path
                      d={BLADE_BODY}
                      fill="#0E2233"
                      fillOpacity={0.32}
                      stroke="#67E8F9"
                      strokeOpacity={0.55}
                      strokeWidth={1.15}
                    />

                    {/* Internal recessed energy channels along blade */}
                    <motion.g style={{ opacity: channelOpacity }}>
                      <line x1={382} y1={115.5} x2={758} y2={115} stroke="#CFFAFE" strokeWidth={1.1} strokeOpacity={0.78} />
                      <line x1={382} y1={144.5} x2={758} y2={145} stroke="#2DD4BF" strokeWidth={1.0} strokeOpacity={0.68} />
                      {/* Stepped mechanical conduit notches along ricasso */}
                      {[454, 488, 522].map((nx) => (
                        <g key={nx}>
                          <line x1={nx} y1={115.5} x2={nx - 10} y2={106} stroke="#67E8F9" strokeWidth={0.9} strokeOpacity={0.62} />
                          <line x1={nx} y1={144.5} x2={nx - 10} y2={154} stroke="#2DD4BF" strokeWidth={0.9} strokeOpacity={0.55} />
                        </g>
                      ))}
                    </motion.g>

                    {/* Crisp upper & lower razor edge highlights */}
                    <path
                      d="M 332 106 L 368 102 L 424 102 L 444 106 L 764 105 Q 876 108 954 130"
                      fill="none"
                      stroke="#ECFEFF"
                      strokeOpacity={0.92}
                      strokeWidth={1.25}
                    />
                    <path
                      d="M 332 154 L 368 158 L 424 158 L 444 154 L 764 155 Q 876 152 954 130"
                      fill="none"
                      stroke="#38BDF8"
                      strokeOpacity={0.8}
                      strokeWidth={1.1}
                    />

                    {/* Central bright white-cyan core */}
                    <motion.g style={{ opacity: plasmaOpacity }}>
                      <path d={BLADE_CORE} fill="url(#esBladeCore)" />
                      <path d={BLADE_SPINE_HOT} fill="#FFFFFF" fillOpacity={0.98} />
                    </motion.g>

                    {/* Forged dark-titanium blade root / ricasso collar armor */}
                    <path
                      d="M 326 104 L 372 99 L 404 105 L 386 116 L 336 118 Z"
                      fill="url(#esTitBody)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.15}
                      strokeLinejoin="round"
                    />
                    <path
                      d="M 326 156 L 372 161 L 404 155 L 386 144 L 336 142 Z"
                      fill="url(#esTitDark)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.15}
                      strokeLinejoin="round"
                    />
                    {/* Machined locking key notches on tang */}
                    <rect x={346} y={108} width={10} height={3.5} rx={0.8} fill="#2DD4BF" opacity={0.82} />
                    <rect x={346} y={148.5} width={10} height={3.5} rx={0.8} fill="#2DD4BF" opacity={0.82} />
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 1: POMMEL & SEGMENTED GRIP (slides from LEFT)  */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-hilt"
                    style={{ opacity: hiltOpacity, x: hiltX }}
                  >
                    {/* Sharp Angular Pommel Counterweight Spike */}
                    <path
                      d="M 46 130 L 72 110 L 106 108 L 106 152 L 72 150 Z"
                      fill="url(#esTitBody)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.35}
                      strokeLinejoin="round"
                    />
                    <path d="M 52 130 L 74 114 L 103 112 L 103 122 L 74 124 Z" fill="#94A3B8" fillOpacity={0.22} />
                    <line x1={74} y1={118} x2={96} y2={118} stroke="#2DD4BF" strokeWidth={1.5} strokeLinecap="round" opacity={0.78} />
                    <line x1={74} y1={142} x2={96} y2={142} stroke="#2DD4BF" strokeWidth={1.5} strokeLinecap="round" opacity={0.78} />
                    <polygon points="50,130 64,124 64,136" fill="#2DD4BF" opacity={0.85} />

                    {/* Upper & Lower Hydraulic Stabilizer Rails */}
                    <rect x={104} y={110} width={102} height={5} rx={1} fill="#334155" stroke="#94A3B8" strokeOpacity={0.45} strokeWidth={0.7} />
                    <rect x={104} y={145} width={102} height={5} rx={1} fill="#1E293B" stroke="#64748B" strokeOpacity={0.45} strokeWidth={0.7} />

                    {/* Segmented Mechanical Carbon-Titanium Grip */}
                    <rect
                      x={106}
                      y={114.5}
                      width={98}
                      height={31}
                      rx={2}
                      fill="url(#esGripMetal)"
                      stroke="#475569"
                      strokeWidth={1}
                    />
                    {[121, 139, 157, 175, 193].map((gx) => (
                      <g key={gx}>
                        {/* Angled armored grip rib */}
                        <path
                          d={`M ${gx - 8} 116 L ${gx + 2} 116 L ${gx - 3} 144 L ${gx - 13} 144 Z`}
                          fill="#1E293B"
                          stroke="#475569"
                          strokeOpacity={0.62}
                          strokeWidth={0.8}
                        />
                        <line x1={gx - 7} y1={117} x2={gx + 1} y2={117} stroke="#CBD5E1" strokeOpacity={0.38} strokeWidth={0.7} />
                      </g>
                    ))}
                    {/* Central glowing power conduit */}
                    <motion.line
                      x1={106}
                      y1={130}
                      x2={204}
                      y2={130}
                      stroke="#2DD4BF"
                      strokeWidth={1.8}
                      style={{ opacity: channelOpacity }}
                    />

                    {/* Rear Mechanical Coupling Joint Flange */}
                    <path
                      d="M 196 104 L 210 96 L 212 164 L 196 156 Z"
                      fill="url(#esTitBody)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.2}
                      strokeLinejoin="round"
                    />
                    <circle cx={204} cy={112} r={1.8} fill="#0F172A" stroke="#CBD5E1" strokeWidth={0.6} />
                    <circle cx={204} cy={148} r={1.8} fill="#0F172A" stroke="#CBD5E1" strokeWidth={0.6} />
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 3A: UPPER ANGULAR CROSSGUARD (drops from -Y)   */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-guard-top"
                    style={{ opacity: guardOpacity, y: guardTopY, x: guardSlideX }}
                  >
                    <path
                      d="M 268 96 L 298 46 L 356 36 L 324 88 L 336 106 L 284 104 Z"
                      fill="url(#esGuardFin)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.4}
                      strokeLinejoin="round"
                    />
                    {/* Dual-plane armor facet */}
                    <path d="M 278 92 L 303 52 L 342 44 L 314 86 Z" fill="#0F172A" fillOpacity={0.55} />
                    {/* Brushed silver outer bevel */}
                    <path
                      d="M 272 93 L 300 49 L 352 38.5"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeOpacity={0.72}
                      strokeWidth={1}
                      strokeLinecap="round"
                    />
                    {/* Embedded cyan energy channel */}
                    <motion.path
                      d="M 284 92 L 307 58 L 340 49"
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth={2}
                      strokeLinecap="round"
                      style={{ opacity: channelOpacity }}
                    />
                    <circle cx={292} cy={95} r={2} fill="#0F172A" stroke="#94A3B8" strokeWidth={0.7} />
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 3B: LOWER ANGULAR CROSSGUARD (rises from +Y)   */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-guard-bot"
                    style={{ opacity: guardOpacity, y: guardBotY, x: guardSlideX }}
                  >
                    <path
                      d="M 268 164 L 298 214 L 356 224 L 324 172 L 336 154 L 284 156 Z"
                      fill="url(#esGuardFin)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.4}
                      strokeLinejoin="round"
                    />
                    <path d="M 278 168 L 303 208 L 342 216 L 314 174 Z" fill="#070B14" fillOpacity={0.65} />
                    <path
                      d="M 272 167 L 300 211 L 352 221.5"
                      fill="none"
                      stroke="#94A3B8"
                      strokeOpacity={0.65}
                      strokeWidth={1}
                      strokeLinecap="round"
                    />
                    <motion.path
                      d="M 284 168 L 307 202 L 340 211"
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth={2}
                      strokeLinecap="round"
                      style={{ opacity: channelOpacity }}
                    />
                    <circle cx={292} cy={165} r={2} fill="#0F172A" stroke="#94A3B8" strokeWidth={0.7} />
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 2: EMITTER HOUSING (with empty AM bay socket)  */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-emitter"
                    style={{
                      opacity: emitterOpacity,
                      x: emitterX,
                      y: emitterY,
                      scale: emitterScale,
                      transformOrigin: '257px 130px',
                    }}
                  >
                    {/* Main heavy armored emitter chassis */}
                    <path
                      d="M 200 94 L 222 86 L 294 86 L 318 102 L 318 158 L 294 174 L 222 174 L 200 166 Z"
                      fill="url(#esTitBody)"
                      stroke="url(#esTitEdge)"
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                    />
                    {/* Cool plasma light bounce along right side of emitter */}
                    <path
                      d="M 270 86 L 294 86 L 318 102 L 318 158 L 294 174 L 270 174 Z"
                      fill="url(#esPlasmaBounce)"
                    />
                    {/* Upper & lower brushed-silver armor plates */}
                    <path d="M 224 88 L 292 88 L 304 96 L 214 96 Z" fill="#94A3B8" fillOpacity={0.28} />
                    <line x1={224} y1={88.5} x2={292} y2={88.5} stroke="#E2E8F0" strokeOpacity={0.65} strokeWidth={0.85} />
                    <path d="M 224 172 L 292 172 L 304 164 L 214 164 Z" fill="#020617" fillOpacity={0.82} />

                    {/* Angled machined cooling louvers on left/right cheeks */}
                    {[208, 213].map((lx) => (
                      <g key={lx}>
                        <motion.line x1={lx} y1={108} x2={lx + 3} y2={116} stroke="#2DD4BF" strokeWidth={1.6} strokeLinecap="round" style={{ opacity: channelOpacity }} />
                        <motion.line x1={lx} y1={152} x2={lx + 3} y2={144} stroke="#2DD4BF" strokeWidth={1.6} strokeLinecap="round" style={{ opacity: channelOpacity }} />
                      </g>
                    ))}
                    {[298, 304, 310].map((vx) => (
                      <g key={vx}>
                        <motion.line x1={vx} y1={98} x2={vx} y2={108} stroke="#2DD4BF" strokeWidth={2} strokeLinecap="round" style={{ opacity: channelOpacity }} />
                        <motion.line x1={vx} y1={152} x2={vx} y2={162} stroke="#2DD4BF" strokeWidth={2} strokeLinecap="round" style={{ opacity: channelOpacity }} />
                      </g>
                    ))}

                    {/* Corner titanium hex bolts */}
                    {[
                      [218, 96],
                      [294, 96],
                      [218, 164],
                      [294, 164],
                    ].map(([bx, by]) => (
                      <g key={`${bx}-${by}`}>
                        <circle cx={bx} cy={by} r={2.2} fill="#0F172A" stroke="#94A3B8" strokeWidth={0.7} />
                        <circle cx={bx - 0.5} cy={by - 0.5} r={0.6} fill="#E2E8F0" fillOpacity={0.85} />
                      </g>
                    ))}

                    {/* Empty dark recessed octagonal socket receiving the AM chamber */}
                    <polygon points={OCT_OUTER} fill="#02050B" stroke="#334155" strokeWidth={1} strokeLinejoin="round" />
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 3: OCTAGONAL AM CHAMBER (descends & locks)     */}
                  {/* ======================================================== */}
                  <motion.g
                    id="sw-am-chamber"
                    style={{
                      opacity: chamberOpacity,
                      y: chamberY,
                      scale: chamberScale,
                      transformOrigin: '257px 130px',
                    }}
                  >
                    <polygon points={OCT_OUTER} fill="#1E293B" stroke="#CBD5E1" strokeWidth={1.35} strokeLinejoin="round" />
                    <polygon points={OCT_BEVEL} fill="#090F1B" stroke="#475569" strokeWidth={1} strokeLinejoin="round" />
                    <polygon points={OCT_INNER} fill="#03060E" stroke="#1E293B" strokeWidth={1.1} strokeLinejoin="round" />
                    {/* Cyan illuminated inner octagonal rim */}
                    <motion.polygon
                      points={OCT_INNER}
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth={1.4}
                      strokeLinejoin="round"
                      style={{ opacity: amGlowOpacity }}
                    />
                    <motion.polygon
                      points={OCT_BEVEL}
                      fill="none"
                      stroke="#67E8F9"
                      strokeWidth={0.75}
                      strokeOpacity={0.5}
                      strokeLinejoin="round"
                      style={{ opacity: amGlowOpacity }}
                    />

                    {/* STAGE 5A: Concentric Counter-Rotating Reactor Core (behind stationary AM, clipped inside OCT_INNER) */}
                    <g id="sw-am-reactor" clipPath="url(#esOctInnerClip)">
                      <motion.circle
                        cx={257}
                        cy={130}
                        r={27}
                        fill="url(#esReactorCoreGlow)"
                        style={{ opacity: reactorCoreGlowOpacity }}
                      />
                      <motion.circle
                        cx={257}
                        cy={130}
                        r={21}
                        fill="none"
                        stroke="#2DD4BF"
                        strokeWidth={1.6}
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                        style={{
                          opacity: reactorRingOpacity,
                          rotate: reactorOuterRot,
                          transformOrigin: '257px 130px',
                        }}
                      />
                      <motion.circle
                        cx={257}
                        cy={130}
                        r={15.5}
                        fill="none"
                        stroke="#A5F3FC"
                        strokeWidth={1.25}
                        strokeDasharray="2 5"
                        strokeLinecap="round"
                        style={{
                          opacity: reactorRingOpacity,
                          rotate: reactorInnerRot,
                          transformOrigin: '257px 130px',
                        }}
                      />
                    </g>

                    {/* Crisp Geometric AM Monogram (stationary, top layer) */}
                    <g fill="none" stroke="#334155" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
                      <path d={AM_A_PATH} />
                      <path d={AM_A_BAR} />
                      <path d={AM_M_PATH} />
                    </g>
                    <motion.g
                      fill="none"
                      stroke="#2DD4BF"
                      strokeWidth={5.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ opacity: amBloomOpacity }}
                    >
                      <path d={AM_A_PATH} />
                      <path d={AM_A_BAR} />
                      <path d={AM_M_PATH} />
                    </motion.g>
                    <motion.g
                      fill="none"
                      stroke="#ECFEFF"
                      strokeWidth={2.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ opacity: amStrokeOpacity }}
                    >
                      <motion.path d={AM_A_PATH} style={{ pathLength: amPathLength }} />
                      <motion.path d={AM_A_BAR} style={{ pathLength: amPathLength }} />
                      <motion.path d={AM_M_PATH} style={{ pathLength: amPathLength }} />
                    </motion.g>
                  </motion.g>

                  {/* ======================================================== */}
                  {/* COMPONENT 5: MECHANICAL COUPLER + LAYERED LOCKING RINGS  */}
                  {/* ======================================================== */}
                  <motion.g id="sw-coupler" style={{ opacity: couplerOpacity, x: couplerX }}>
                    {/* Layered titanium locking rings around blade-emitter interface */}
                    <rect x={312} y={100} width={7} height={60} rx={1.5} fill="#334155" stroke="#94A3B8" strokeWidth={0.9} />
                    <rect x={320} y={104} width={6} height={52} rx={1} fill="#1E293B" stroke="#64748B" strokeWidth={0.8} />
                    <rect x={327} y={108} width={5} height={44} rx={1} fill="#0F172A" stroke="#2DD4BF" strokeOpacity={0.75} strokeWidth={0.8} />
                    {/* Upper locking jaw clamps down onto blade tang */}
                    <motion.g style={{ y: jawTopY }}>
                      <path
                        d="M 308 102 L 348 104 L 352 114 L 316 116 L 308 112 Z"
                        fill="url(#esTitBody)"
                        stroke="url(#esTitEdge)"
                        strokeWidth={1.15}
                        strokeLinejoin="round"
                      />
                      <line x1={314} y1={105} x2={346} y2={106.5} stroke="#E2E8F0" strokeOpacity={0.62} strokeWidth={0.8} />
                    </motion.g>
                    {/* Lower locking jaw clamps up onto blade tang */}
                    <motion.g style={{ y: jawBotY }}>
                      <path
                        d="M 308 158 L 348 156 L 352 146 L 316 144 L 308 148 Z"
                        fill="url(#esTitDark)"
                        stroke="url(#esTitEdge)"
                        strokeWidth={1.15}
                        strokeLinejoin="round"
                      />
                      <line x1={314} y1={155} x2={346} y2={153.5} stroke="#64748B" strokeOpacity={0.6} strokeWidth={0.8} />
                    </motion.g>
                    {/* Muzzle energy aperture bar */}
                    <motion.rect
                      x={319}
                      y={114}
                      width={4}
                      height={32}
                      rx={1.5}
                      fill="#ECFEFF"
                      style={{ opacity: channelOpacity }}
                    />
                  </motion.g>

                  {/* Brief Metallic Seam Glint + Stage 2 Electric Connection Discharge */}
                  {!prefersReduced && (
                    <>
                      {/* Brief metallic specular flash across emitter/coupler titanium */}
                      <motion.path
                        d="M 200 94 L 222 86 L 294 86 L 318 102 L 318 158 L 294 174 L 222 174 L 200 166 Z"
                        fill="#ECFEFF"
                        fillOpacity={0.28}
                        style={{ opacity: metalFlashOpacity }}
                      />
                      {/* AM Chamber energy pulse ring */}
                      <motion.polygon
                        points={OCT_OUTER}
                        fill="none"
                        stroke="#67E8F9"
                        strokeWidth={2.4}
                        style={{
                          opacity: amPulseOpacity,
                          scale: amPulseScale,
                          transformOrigin: '257px 130px',
                        }}
                      />

                      {/* Phase B: 4 Staggered Traveling Branching Lightning Bolts (LEFT -> RIGHT) */}
                      <g id="sw-lightning-main">
                        {TRAVELING_BOLTS.map((bolt) => (
                          <TravelingBolt key={bolt.id} bolt={bolt} progressMV={progressMV} />
                        ))}
                      </g>

                      {/* Phase C: Secondary Weapon-Anchored Electrical Arcs */}
                      <g id="sw-lightning-secondary">
                        {SECONDARY_ARCS.map((arc) => (
                          <SecondaryArc key={arc.id} arc={arc} progressMV={progressMV} />
                        ))}
                      </g>

                      {/* Phase A: Explosive Coupler Connection Discharge Spark + 8 Branching Filaments */}
                      <motion.g id="sw-connection-discharge">
                        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                          {CONNECTION_FILAMENTS.map((f) => (
                            <g key={f.id}>
                              <motion.path
                                d={f.trunk}
                                stroke="#2DD4BF"
                                strokeWidth={4.8}
                                style={{ pathLength: filamentReveal, opacity: filamentGlowOpacity }}
                              />
                              <motion.path
                                d={f.trunk}
                                stroke="#FFFFFF"
                                strokeWidth={1.85}
                                style={{ pathLength: filamentReveal, opacity: filamentOpacity }}
                              />
                              <motion.path
                                d={f.branch}
                                stroke="#67E8F9"
                                strokeWidth={1.2}
                                style={{ pathLength: filamentReveal, opacity: filamentOpacity }}
                              />
                            </g>
                          ))}
                        </g>
                        <motion.g
                          style={{
                            opacity: dischargeOpacity,
                            scale: dischargeScale,
                            transformOrigin: '326px 130px',
                          }}
                        >
                          <circle cx={326} cy={130} r={42} fill="url(#esLockGlint)" />
                          <path
                            d="M 326 84 L 329.5 124 L 368 128 L 329.5 135 L 326 176 L 322.5 135 L 284 128 L 322.5 124 Z"
                            fill="#ECFEFF"
                          />
                          <circle cx={326} cy={130} r={6.2} fill="#FFFFFF" />
                        </motion.g>
                      </motion.g>

                      {/* STAGE 5B: Expanding Assembly-Lock Shockwave & Secondary Blade Ripple */}
                      <motion.circle
                        id="sw-lock-shockwave"
                        cx={326}
                        cy={130}
                        r={24}
                        fill="none"
                        stroke="#67E8F9"
                        strokeWidth={2.2}
                        style={{
                          opacity: lockShockOpacity,
                          scale: lockShockScale,
                          transformOrigin: '326px 130px',
                        }}
                      />
                      <g clipPath="url(#esBladeBodyClip)">
                        <motion.rect
                          id="sw-blade-ripple"
                          x={0}
                          y={98}
                          width={48}
                          height={64}
                          fill="url(#esRippleGrad)"
                          style={{ x: rippleX, opacity: rippleOpacity }}
                        />
                      </g>

                      {/* Phase C/D: Detached Micro-Sparks Near Coupler & Blade Tip */}
                      <g id="sw-sparks">
                        {DETACHED_SPARKS.map((sp, i) => (
                          <SparkPoint key={i} sp={sp} progressMV={progressMV} />
                        ))}
                      </g>

                      {/* Phase D: Concentrated Full-Power Core Boost & Tip Star Highlight */}
                      <motion.ellipse
                        cx={650}
                        cy={130}
                        rx={310}
                        ry={22}
                        fill="url(#esBladeHalo)"
                        style={{ opacity: overchargeGlowOpacity }}
                      />
                      <motion.g
                        style={{
                          opacity: tipFlareOpacity,
                          scale: tipFlareScale,
                          transformOrigin: '954px 130px',
                        }}
                      >
                        <circle cx={954} cy={130} r={24} fill="url(#esLockGlint)" />
                        <path
                          d="M 954 106 L 956.2 127.8 L 978 130 L 956.2 132.2 L 954 154 L 951.8 132.2 L 930 130 L 951.8 127.8 Z"
                          fill="#FFFFFF"
                        />
                        <circle cx={954} cy={130} r={3.6} fill="#FFFFFF" />
                      </motion.g>
                    </>
                  )}
                </motion.g>
              </svg>
            </div>

            {/* PHASE A: Compact 12-Segment Machined Energy Progress Meter (anchored below sword so blade stays at exact 50vh) */}
            <div className="absolute top-full mt-5 sm:mt-6 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div
                id="sw-energy-rail"
                className="relative flex items-center gap-[4px] sm:gap-[6px] px-2.5 py-1.5 rounded-[3px] bg-[#070B15]/90 border border-slate-700/75 shadow-[0_0_22px_-8px_rgba(45,212,191,0.55),inset_0_1px_0_rgba(203,213,225,0.18)]"
              >
                {SEGMENT_INDICES.map((idx) => (
                  <EnergySegment
                    key={idx}
                    index={idx}
                    progressMV={progressMV}
                    prefersReduced={prefersReduced}
                    fullChargeFlash={fullChargeFlash}
                  />
                ))}
              </div>
              <span
                className="mt-2 font-mono font-semibold tabular-nums text-xs sm:text-[13px] tracking-[0.24em] pl-[0.24em] text-[#CFFAFE]"
                style={{ textShadow: '0 0 10px rgba(45,212,191,0.52)' }}
              >
                {progress}%
              </span>
            </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* PHASE C: PURE 0° HORIZONTAL SWORD SLASH + CHROMATIC EDGES + BRIEF IMPACT FLASH */}
          {!prefersReduced && (isSlash || isSplit) && (
            <div
              id="sw-horizontal-slash"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center overflow-hidden"
            >
              {/* Brief controlled white-cyan cutting-band flash (no full-screen whiteout) */}
              <motion.div
                id="sw-slash-flash"
                initial={{ opacity: 0 }}
                animate={isSplit ? { opacity: 0 } : { opacity: [0, 0.28, 0] }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-32 sm:h-44"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(165,243,252,0.45) 42%, rgba(255,255,255,0.9) 50%, rgba(165,243,252,0.45) 58%, transparent 100%)',
                }}
              />
              {/* Crisp wide cyan-white horizontal energy cutting beam with tapered leading edge */}
              <motion.div
                initial={{ scaleX: 0, opacity: 0.9, scaleY: 0.45 }}
                animate={
                  isSplit
                    ? { scaleX: 1, opacity: 0, scaleY: 1.65 }
                    : { scaleX: 1, opacity: 1, scaleY: 1.0 }
                }
                transition={{ duration: isSplit ? 0.24 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-16 sm:h-24 origin-left will-change-transform"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(14,165,233,0.18) 26%, rgba(45,212,191,0.72) 44%, #FFFFFF 50%, rgba(45,212,191,0.72) 56%, rgba(14,165,233,0.18) 74%, transparent 100%)',
                  maskImage: 'linear-gradient(90deg, #000 0%, #000 92%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 92%, transparent 100%)',
                }}
              />
              {/* Parallel upper cyan chromatic edge line (exact 0° horizontal) */}
              <motion.div
                id="sw-chroma-top"
                initial={{ scaleX: 0, opacity: 0.85 }}
                animate={isSplit ? { scaleX: 1, opacity: 0 } : { scaleX: 1, opacity: 0.72 }}
                transition={{ duration: isSplit ? 0.2 : 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-0 h-[1.5px] origin-left bg-[#22D3EE] will-change-transform"
                style={{ top: 'calc(50% - 4.5px)', mixBlendMode: 'screen' }}
              />
              {/* Parallel lower cyan/sapphire chromatic edge line (exact 0° horizontal) */}
              <motion.div
                id="sw-chroma-bot"
                initial={{ scaleX: 0, opacity: 0.85 }}
                animate={isSplit ? { scaleX: 1, opacity: 0 } : { scaleX: 1, opacity: 0.72 }}
                transition={{ duration: isSplit ? 0.2 : 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-0 h-[1.5px] origin-left bg-[#38BDF8] will-change-transform"
                style={{ top: 'calc(50% + 3px)', mixBlendMode: 'screen', boxShadow: '0 0 6px rgba(99,102,241,0.75)' }}
              />
              {/* Razor-sharp central horizontal white cutting line */}
              <motion.div
                initial={{ scaleX: 0, opacity: 1 }}
                animate={isSplit ? { scaleX: 1, opacity: 0 } : { scaleX: 1, opacity: 1 }}
                transition={{ duration: isSplit ? 0.22 : 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] origin-left bg-white will-change-transform"
                style={{ boxShadow: '0 0 24px 6px rgba(45,212,191,0.95), 0 0 8px 2px #FFFFFF' }}
              />
              {/* Branching horizontal slash lightning across full viewport width */}
              <svg
                viewBox="0 0 1920 160"
                preserveAspectRatio="none"
                className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-24 sm:h-32 overflow-hidden"
              >
                {SLASH_FILAMENTS.map((sf) => (
                  <g key={sf.id} fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <motion.path
                      d={sf.d}
                      stroke="#2DD4BF"
                      strokeWidth={6}
                      initial={{ pathLength: 0, opacity: 0.7 }}
                      animate={isSplit ? { pathLength: 1, opacity: 0 } : { pathLength: 1, opacity: 0.6 }}
                      transition={{ duration: isSplit ? 0.22 : 0.18, ease: 'easeOut' }}
                    />
                    <motion.path
                      d={sf.d}
                      stroke="#FFFFFF"
                      strokeWidth={2.2}
                      initial={{ pathLength: 0, opacity: 1 }}
                      animate={isSplit ? { pathLength: 1, opacity: 0 } : { pathLength: 1, opacity: 1 }}
                      transition={{ duration: isSplit ? 0.22 : 0.16, ease: 'easeOut' }}
                    />
                  </g>
                ))}
              </svg>
            </div>
          )}

          {/* STAGE 5B: Exactly 12 Deterministic Energy Fragments peeling outward on split */}
          {!prefersReduced && isSplit && (
            <div
              id="sw-slash-fragments"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
            >
              {SLASH_FRAGMENTS.map((frag) => (
                <motion.svg
                  key={frag.id}
                  data-fragment={frag.id}
                  viewBox="0 0 12 12"
                  initial={{ x: 0, y: 0, rotate: 0, opacity: 0.92, scale: 1 }}
                  animate={{ x: frag.dx, y: frag.dy, rotate: frag.rot, opacity: 0, scale: 0.35 }}
                  transition={{ duration: 0.36, delay: frag.delay, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-1/2 -translate-y-1/2 will-change-transform"
                  style={{
                    left: `${frag.xPct}%`,
                    width: frag.size,
                    height: frag.size,
                  }}
                >
                  <polygon points="6,0 11,6 6,12 1,6" fill={frag.color} />
                </motion.svg>
              ))}
            </div>
          )}
          {/* STAGE 5C: Compact Accessible Mute/Unmute Toggle (OFF by default, top-right safe-area, 44x44px) */}
          {!prefersReduced && !isSplit && (
            <button
              id="sw-audio-toggle"
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className={`absolute z-30 top-[max(1rem,env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] w-11 h-11 rounded-full flex items-center justify-center border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060C] ${
                soundEnabled
                  ? 'bg-[#082026]/85 border-[#2DD4BF]/80 text-[#ECFEFF] shadow-[0_0_16px_-4px_rgba(45,212,191,0.75)]'
                  : 'bg-[#070B15]/80 border-slate-700/80 text-slate-300 hover:border-[#2DD4BF]/65 hover:text-[#CFFAFE]'
              }`}
            >
              {soundEnabled ? (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              )}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
