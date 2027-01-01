import { useEffect, useRef, useState } from 'react';
import { FiPlay, FiPause, FiRotateCcw } from 'react-icons/fi';
import { CAT_COLORS, CATEGORIES, ORBIT_SKILLS as SKILLS } from '../../data/skillsData';

const INNER_SKILLS = SKILLS.filter((s) => s.ring === 0);
const OUTER_SKILLS = SKILLS.filter((s) => s.ring === 1);

function easeOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - x, 3);
}

export default function SkillsSnakeStage({
  characterSrc = '/avatar/skills_universe.webp',
  activeCat: controlledCat,
  onCategoryChange,
  externalHoveredSkill = null,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const charWrapRef = useRef(null);
  const nodeRefs = useRef([]);
  const redrawRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(0.8);
  const [internalCat, setInternalCat] = useState('All');
  const [hoveredIdx, setHoveredIdx] = useState(-1);
  const [tooltip, setTooltip] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const activeCat = controlledCat ?? internalCat;
  const setActiveCat = (cat) => {
    if (onCategoryChange) {
      onCategoryChange(cat);
    } else {
      setInternalCat(cat);
    }
  };

  // Resolve index of skill hovered from the bottom Circuit-Tree (if any)
  const externalHoveredIdx = externalHoveredSkill
    ? SKILLS.findIndex((s) => s.name === externalHoveredSkill)
    : -1;
  const effectiveHoveredIdx = externalHoveredIdx !== -1 ? externalHoveredIdx : hoveredIdx;

  const stateRef = useRef({
    paused: false,
    speed: 0.8,
    activeCat: 'All',
    hoveredIdx: -1,
    started: false,
    introT: 0,
    rotInner: 0,
    rotOuter: 0,
    time: 0,
    width: 1120,
    height: 600,
    mobile: false,
    visible: false,
    prefersReduced: false,
  });

  useEffect(() => {
    stateRef.current.paused = paused;
    redrawRef.current?.();
  }, [paused]);

  useEffect(() => {
    stateRef.current.speed = speed;
    redrawRef.current?.();
  }, [speed]);

  useEffect(() => {
    stateRef.current.activeCat = activeCat;
    redrawRef.current?.();
  }, [activeCat]);

  useEffect(() => {
    stateRef.current.hoveredIdx = effectiveHoveredIdx;
    redrawRef.current?.();
  }, [effectiveHoveredIdx]);

  const handleReplay = () => {
    stateRef.current.started = true;
    stateRef.current.introT = stateRef.current.prefersReduced ? 1 : 0;
    stateRef.current.rotInner = 0;
    stateRef.current.rotOuter = 0;
    setPaused(false);
    redrawRef.current?.();
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyReduced = (matches) => {
      stateRef.current.prefersReduced = matches;
      if (matches) {
        stateRef.current.started = true;
        stateRef.current.introT = 1;
      }
    };
    applyReduced(reducedMQ.matches);

    let rafId = null;
    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    // Deterministic luminous cosmic starfield & holographic dust
    const stars = Array.from({ length: 68 }, (_, i) => ({
      x: (Math.sin(i * 127.1) * 0.5 + 0.5),
      y: (Math.cos(i * 311.7) * 0.5 + 0.5),
      r: 0.6 + (i % 4) * 0.45,
      s: 0.35 + (i % 5) * 0.18,
      p: i * 1.13,
      col: i % 3 === 0 ? '34, 211, 238' : i % 3 === 1 ? '139, 92, 246' : '226, 232, 240',
    }));

    const resize = () => {
      // Use clientWidth (unaffected by ScrollRevealStage CSS scale transforms!) so canvas fills 100% edge-to-edge
      const layoutW = container.clientWidth || 1120;
      const mobile = layoutW < 820;
      const w = Math.max(300, layoutW);
      const h = mobile ? 620 : 600;
      stateRef.current.width = w;
      stateRef.current.height = h;
      stateRef.current.mobile = mobile;
      setIsMobile(mobile);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = '100%';
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(true);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          stateRef.current.visible = entry.isIntersecting;
          if (entry.isIntersecting) {
            if (!stateRef.current.started) stateRef.current.started = true;
            kick();
          } else {
            stopLoop();
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    function drawFrame(staticOnly = false) {
      const st = stateRef.current;
      const w = st.width;
      const h = st.height;
      const mobile = st.mobile;
      const prefersReduced = st.prefersReduced;

      if (!staticOnly && !prefersReduced) {
        if (!st.paused && st.hoveredIdx === -1) {
          st.time += 0.016;
          if (st.started && st.introT > 0.2) {
            st.rotInner += 0.0055 * st.speed;
            st.rotOuter -= 0.0034 * st.speed;
          }
        } else {
          st.time += 0.006;
        }
        if (st.started) {
          st.introT = Math.min(1, st.introT + 0.014);
        }
      }

      const introE = easeOutCubic(st.introT);
      const beamP = easeOutCubic(Math.max(0, (st.introT - 0.12) / 0.25));
      const orbitP = easeOutCubic(Math.max(0, (st.introT - 0.22) / 0.65));

      // Orbit geometry — huge planetary centerpiece on desktop, zero-clip tight framing on <820px mobile/tablet
      // Compact desktop (820..1059px, e.g. 1024x768) nudges orbit right & scales cutout slightly to prevent GitHub/Figma overlap
      const compactDesktop = !mobile && w < 1060;
      const cx = mobile
        ? w * 0.5
        : compactDesktop
          ? Math.max(w * 0.675, w - 310)
          : Math.max(w * 0.655, w - 375);
      const cy = mobile ? h * 0.69 : h * 0.50;

      const innerRx = mobile
        ? Math.min(68, w * 0.20)
        : compactDesktop
          ? Math.min(142, w * 0.162)
          : Math.min(138, w * 0.122);
      const innerRy = mobile
        ? Math.min(54, h * 0.092)
        : compactDesktop
          ? Math.min(118, h * 0.205)
          : Math.min(104, h * 0.178);
      const outerRx = mobile
        ? Math.min(114, w * 0.335)
        : compactDesktop
          ? Math.min(248, (w - cx) * 0.85, w * 0.275)
          : Math.min(276, (w - cx) * 0.80, w * 0.245);
      const outerRy = mobile
        ? Math.min(110, h * 0.185)
        : compactDesktop
          ? Math.min(226, h * 0.39)
          : Math.min(212, h * 0.365);

      // Character placement (independent transparent cutout 640x933 -> aspect 0.686)
      const avH = mobile ? 216 : compactDesktop ? Math.min(h * 0.72, 420) : Math.min(h * 0.86, 495);
      const avW = avH * 0.686;
      const floatY = prefersReduced ? 0 : Math.sin(st.time * 1.9) * 5;
      const slideX = (1 - easeOutCubic(Math.min(1, st.introT * 1.9))) * (mobile ? 0 : -28);
      const avX = mobile ? (w - avW) * 0.5 : Math.max(8, w * 0.015) + slideX;
      const avY = mobile ? 20 + floatY : h - avH - 22 + floatY;

      // Exact scanned glowing cyan palm pixel coordinates inside skills_universe.png (0.905, 0.394)
      const palmX = avX + avW * 0.905;
      const palmY = avY + avH * 0.394;

      if (charWrapRef.current) {
        charWrapRef.current.style.transform = `translate3d(${avX.toFixed(1)}px, ${avY.toFixed(1)}px, 0)`;
        charWrapRef.current.style.width = `${avW.toFixed(1)}px`;
        charWrapRef.current.style.height = `${avH.toFixed(1)}px`;
        // Smooth visible entrance (~0.63 -> 1.0) without blank opacity:0 flash on initial paint
        const charAlpha = prefersReduced ? 1 : easeOutCubic(Math.min(1, 0.28 + st.introT * 1.7));
        charWrapRef.current.style.opacity = `${charAlpha.toFixed(3)}`;
      }

      // 1. Deep Obsidian-Midnight Universe Backdrop
      const baseBg = ctx.createLinearGradient(0, 0, w, h);
      baseBg.addColorStop(0, '#02050D');
      baseBg.addColorStop(0.5, '#040917');
      baseBg.addColorStop(1, '#02050E');
      ctx.fillStyle = baseBg;
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric cyan + electric blue + violet nebula glow around planetary system
      const neb1 = ctx.createRadialGradient(cx, cy, 10, cx, cy, outerRx * 1.6);
      neb1.addColorStop(0, `rgba(0, 229, 255, ${(0.20 * introE).toFixed(3)})`);
      neb1.addColorStop(0.32, `rgba(56, 189, 248, ${(0.10 * introE).toFixed(3)})`);
      neb1.addColorStop(0.62, `rgba(139, 92, 246, ${(0.09 * introE).toFixed(3)})`);
      neb1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, w, h);

      // Soft ambient left rim behind character
      const charGlow = ctx.createRadialGradient(avX + avW * 0.5, avY + avH * 0.45, 16, avX + avW * 0.5, avY + avH * 0.45, avW * 1.15);
      charGlow.addColorStop(0, `rgba(45, 212, 191, ${(0.14 * introE).toFixed(3)})`);
      charGlow.addColorStop(0.6, `rgba(56, 189, 248, ${(0.04 * introE).toFixed(3)})`);
      charGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = charGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle 3D Perspective Architectural Floor Grid at Bottom
      ctx.save();
      const horizonY = mobile ? h * 0.88 : h * 0.83;
      const floorGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      floorGrad.addColorStop(0, 'rgba(34, 211, 238, 0.0)');
      floorGrad.addColorStop(0.35, 'rgba(34, 211, 238, 0.09)');
      floorGrad.addColorStop(1, 'rgba(139, 92, 246, 0.14)');
      ctx.strokeStyle = floorGrad;
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        const xTop = cx + i * (mobile ? 28 : 48);
        const xBot = cx + i * (mobile ? 64 : 118);
        ctx.beginPath();
        ctx.moveTo(xTop, horizonY);
        ctx.lineTo(xBot, h);
        ctx.stroke();
      }
      for (let r = 1; r <= 4; r++) {
        const y = horizonY + Math.pow(r / 4, 1.55) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Ground halo beneath Ankuj's sneakers
      ctx.save();
      const shoeG = ctx.createRadialGradient(avX + avW * 0.5, avY + avH * 0.96, 8, avX + avW * 0.5, avY + avH * 0.96, avW * 0.5);
      shoeG.addColorStop(0, 'rgba(45, 212, 191, 0.34)');
      shoeG.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
      shoeG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shoeG;
      ctx.beginPath();
      ctx.ellipse(avX + avW * 0.5, avY + avH * 0.96, avW * 0.46, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Cosmic Starfield & Luminous Particles
      stars.forEach((p) => {
        const sx = p.x * w;
        const sy = ((p.y * h - st.time * 6 * p.s) % h + h) % h;
        const a = 0.18 + Math.sin(st.time * 2.2 + p.p) * 0.14;
        ctx.fillStyle = `rgba(${p.col}, ${Math.max(0.05, a).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Interconnected Planetary Orbital Paths & Holographic Crosshair Arcs
      if (orbitP > 0.01) {
        ctx.save();
        ctx.globalAlpha = orbitP;

        // Subtle outer tilted violet halo ring
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.18 + Math.sin(st.time * 0.35) * 0.03);
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.28)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 9]);
        ctx.beginPath();
        ctx.ellipse(0, 0, outerRx * 1.12, outerRy * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Outer solid subtle guide ellipse
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, outerRx, outerRy, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Outer glowing running neon comet streak
        const outerHead = -st.rotOuter * 1.65;
        ctx.lineCap = 'round';
        for (let s = 0; s < 48; s++) {
          const f = s / 48;
          const a0 = outerHead - (1 - f) * 1.55;
          const a1 = a0 + 0.045;
          ctx.strokeStyle = `rgba(${f > 0.65 ? '34, 211, 238' : '139, 92, 246'}, ${(f * 0.85).toFixed(3)})`;
          ctx.lineWidth = 1.2 + f * 4.5;
          ctx.beginPath();
          ctx.ellipse(cx, cy, outerRx, outerRy, 0, a0, a1);
          ctx.stroke();
        }

        // Inner planetary guide ring (cyan-teal)
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.30)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, innerRx, innerRy, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Inner luminous cyan comet trail
        const innerHead = st.rotInner * 2.1;
        for (let s = 0; s < 38; s++) {
          const f = s / 38;
          const a0 = innerHead - (1 - f) * 1.85;
          const a1 = a0 + 0.055;
          ctx.strokeStyle = `rgba(45, 212, 191, ${(f * 0.92).toFixed(3)})`;
          ctx.lineWidth = 1.4 + f * 4.8;
          ctx.beginPath();
          ctx.ellipse(cx, cy, innerRx, innerRy, 0, a0, a1);
          ctx.stroke();
        }

        // Faint cross-connecting radial energy spokes behind nodes
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.09)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + st.rotInner;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * 44, cy + Math.sin(ang) * 44);
          ctx.lineTo(cx + Math.cos(ang) * innerRx, cy + Math.sin(ang) * innerRy);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 5. Central Energy Reactor Core
      const corePulse = 1 + Math.sin(st.time * 3.4) * 0.08;
      const coreR = (mobile ? 40 : 58) * introE * corePulse;
      if (coreR > 4) {
        const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 1.65);
        cg.addColorStop(0, 'rgba(34, 211, 238, 0.42)');
        cg.addColorStop(0.4, 'rgba(59, 130, 246, 0.22)');
        cg.addColorStop(0.72, 'rgba(139, 92, 246, 0.14)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Dark reactor ring rim
        ctx.save();
        ctx.fillStyle = 'rgba(5, 12, 26, 0.88)';
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, mobile ? 36 : 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Core readout text
        const count =
          st.activeCat === 'All'
            ? SKILLS.length
            : SKILLS.filter((sk) => sk.cat === st.activeCat).length;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5EEAD4';
        ctx.font = mobile ? '700 8px monospace' : '700 9.5px monospace';
        ctx.fillText(st.activeCat === 'All' ? 'UNIVERSE' : st.activeCat.toUpperCase(), cx, cy - (mobile ? 10 : 14));
        ctx.fillStyle = '#FFFFFF';
        ctx.font = mobile ? '800 18px Outfit, sans-serif' : '800 24px Outfit, sans-serif';
        ctx.fillText(`${count}`, cx, cy + (mobile ? 8 : 11));
        ctx.fillStyle = '#94A3B8';
        ctx.font = mobile ? '600 8px Inter, sans-serif' : '600 9.5px Inter, sans-serif';
        ctx.fillText('SKILLS', cx, cy + (mobile ? 21 : 27));
        ctx.restore();
      }

      // 6. Glowing Energy Orb & Flowing Plasma Tether Launching STRAIGHT from Ankuj's Open Palm!
      if (introE > 0.08) {
        const orbPulse = 1 + Math.sin(st.time * 5.2) * 0.16;
        const orbR = (mobile ? 20 : 28) * orbPulse;
        const og = ctx.createRadialGradient(palmX, palmY, 2, palmX, palmY, orbR);
        og.addColorStop(0, `rgba(255,255,255,${0.95 * introE})`);
        og.addColorStop(0.28, `rgba(0,229,255,${0.90 * introE})`);
        og.addColorStop(0.6, `rgba(139,92,246,${0.32 * introE})`);
        og.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(palmX, palmY, orbR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (beamP > 0.02) {
        const targetX = mobile ? cx - outerRx * 0.55 : cx - outerRx;
        const targetY = mobile ? cy - outerRy * 0.78 : cy - 8;
        const ctrlX = mobile ? palmX + 34 : (palmX + targetX) * 0.5;
        const ctrlY = mobile
          ? (palmY + targetY) * 0.5 + 10
          : (palmY + targetY) * 0.5 - 38 + Math.sin(st.time * 3.2) * 12;

        const steps = 38;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          if (t > beamP) break;
          const x = (1 - t) * (1 - t) * palmX + 2 * (1 - t) * t * ctrlX + t * t * targetX;
          const y = (1 - t) * (1 - t) * palmY + 2 * (1 - t) * t * ctrlY + t * t * targetY;
          pts.push({ x, y });
        }

        if (pts.length >= 2) {
          ctx.save();
          ctx.lineCap = 'round';
          // Outer soft neon aura
          ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();

          // Core running plasma stream
          const bg = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y);
          bg.addColorStop(0, '#FFFFFF');
          bg.addColorStop(0.45, '#2DD4BF');
          bg.addColorStop(1, '#8B5CF6');
          ctx.strokeStyle = bg;
          ctx.lineWidth = 2.8;
          ctx.setLineDash([12, 8]);
          ctx.lineDashOffset = -st.time * 58;
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 7. Position all 17 crisp HTML vector-icon floating glass nodes along the two planetary orbits!
      SKILLS.forEach((skill, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;

        const isInner = skill.ring === 0;
        const list = isInner ? INNER_SKILLS : OUTER_SKILLS;
        const localIdx = list.indexOf(skill);
        const angle =
          (localIdx / list.length) * Math.PI * 2 + (isInner ? st.rotInner : st.rotOuter);
        const rx = isInner ? innerRx : outerRx;
        const ry = isInner ? innerRy : outerRy;

        // Subtle orbital harmonic depth
        const px = cx + Math.cos(angle) * rx;
        const py = cy + Math.sin(angle) * ry;
        const depth = Math.sin(angle); // -1 (back) to +1 (front)

        const appear = Math.max(0, Math.min(1, (orbitP - (localIdx / list.length) * 0.45) / 0.25));
        const hasExtHover = st.hoveredIdx !== -1;
        const catMatch = st.activeCat === 'All' || skill.cat === st.activeCat;
        const isHov = st.hoveredIdx === idx;
        const scale =
          (mobile ? 0.72 : 0.98) +
          depth * 0.09 +
          (isHov ? 0.27 : hasExtHover ? -0.06 : catMatch ? 0 : -0.10);
        const alpha = appear * (isHov ? 1 : hasExtHover ? 0.30 : catMatch ? 0.90 + (depth + 1) * 0.05 : 0.24);

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${Math.max(0.5, scale).toFixed(3)})`;
        el.style.opacity = `${Math.max(0, Math.min(1, alpha)).toFixed(3)}`;
        el.style.zIndex = `${isHov ? 40 : Math.round((depth + 1) * 12) + 10}`;
      });
    }

    function loop() {
      rafId = null;
      const st = stateRef.current;
      drawFrame(false);
      if (st.visible && !st.prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    }

    function kick() {
      const st = stateRef.current;
      if (st.prefersReduced) {
        stopLoop();
        drawFrame(true);
        return;
      }
      if (!st.visible) {
        stopLoop();
        drawFrame(true);
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(loop);
      }
    }

    const handleReducedChange = (e) => {
      applyReduced(e.matches);
      kick();
    };

    redrawRef.current = kick;
    reducedMQ.addEventListener?.('change', handleReducedChange);
    resize();

    return () => {
      redrawRef.current = null;
      observer.disconnect();
      resizeObserver.disconnect();
      reducedMQ.removeEventListener?.('change', handleReducedChange);
      stopLoop();
    };
  }, []);

  const showSkillTooltip = (idx, skill, el) => {
    setHoveredIdx(idx);
    const rect = containerRef.current?.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (rect) {
      setTooltip({
        name: skill.name,
        cat: skill.cat,
        color: CAT_COLORS[skill.cat],
        left: Math.min(rect.width - 175, Math.max(12, elRect.left - rect.left + elRect.width / 2 - 75)),
        top: Math.max(12, elRect.top - rect.top - 42),
      });
    }
  };

  const hideSkillTooltip = () => {
    setHoveredIdx(-1);
    setTooltip(null);
  };

  return (
    <div className="relative rounded-[2rem] border border-[#2DD4BF]/25 bg-[#02050D] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.92),0_0_50px_-20px_rgba(34,211,238,0.22)] overflow-hidden">
      {/* Sophisticated Futuristic Control Console */}
      <div className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-white/[0.09] bg-[#060D1E]/90 backdrop-blur-2xl">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter skills by category">
          {CATEGORIES.map((cat) => {
            const active = activeCat === cat;
            const dotColor = cat === 'All' ? '#2DD4BF' : CAT_COLORS[cat];
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCat(cat)}
                className={`flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-3 py-1.5 rounded-full text-[11.5px] sm:text-xs font-semibold transition-[background-color,color,border-color,box-shadow] duration-200 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1E] ${
                  active
                    ? 'bg-[#2DD4BF]/[0.14] text-white border-[#2DD4BF]/65 shadow-[0_0_18px_-4px_rgba(45,212,191,0.5)]'
                    : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white hover:bg-white/[0.09]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: dotColor, boxShadow: active ? `0 0 8px ${dotColor}` : 'none' }}
                />
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <label className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span>Speed</span>
            <input
              type="range"
              min="0.2"
              max="2"
              step="0.1"
              value={speed}
              aria-label="Orbit animation speed"
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-20 min-h-[44px] lg:min-h-0 accent-[#2DD4BF] cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1E]"
            />
            <span className="font-mono text-[11px] text-[#5EEAD4] tabular-nums w-8">
              {speed.toFixed(1)}×
            </span>
          </label>
          <button
            type="button"
            aria-pressed={paused}
            aria-label={paused ? 'Play orbit animation' : 'Pause orbit animation'}
            onClick={() => setPaused((p) => !p)}
            className="flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-3.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs font-semibold transition-colors border border-white/[0.12] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1E]"
          >
            {paused ? <FiPlay size={13} /> : <FiPause size={13} />}
            {paused ? 'Play' : 'Pause'}
          </button>
          <button
            type="button"
            aria-label="Replay orbit animation"
            onClick={handleReplay}
            className="flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-0 lg:min-w-0 px-3.5 py-1.5 rounded-xl bg-[#2DD4BF]/[0.14] hover:bg-[#2DD4BF]/[0.24] text-[#5EEAD4] text-xs font-semibold transition-colors border border-[#2DD4BF]/35 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1E]"
          >
            <FiRotateCcw size={13} /> Replay
          </button>
        </div>
      </div>

      {/* THE DEVELOPER'S UNIVERSE STAGE */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden select-none"
        style={{ height: isMobile ? 620 : 600 }}
      >
        {/* 60fps Planetary Rings, Nebula, Particles, Core Reactor & Palm Energy Beam */}
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Independent Replaceable EXACT User 3D Character Element (ZERO edits / ZERO overlays!) */}
        <div
          ref={charWrapRef}
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
          style={{ opacity: 0.63 }}
        >
          <img
            src={characterSrc}
            alt="Ankuj Matre controlling the developer skills universe"
            width={640}
            height={933}
            decoding="async"
            loading="lazy"
            draggable={false}
            className="w-full h-full object-contain object-bottom select-none"
          />
        </div>

        {/* Crisp Vector-Icon Floating Glass Technology Nodes */}
        {SKILLS.map((skill, idx) => {
          const Icon = skill.icon;
          const catColor = CAT_COLORS[skill.cat];
          const isHov = effectiveHoveredIdx === idx;
          return (
            <button
              key={skill.name}
              type="button"
              aria-label={`${skill.name} — ${skill.cat}`}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              onMouseEnter={(e) => showSkillTooltip(idx, skill, e.currentTarget)}
              onMouseLeave={hideSkillTooltip}
              onFocus={(e) => showSkillTooltip(idx, skill, e.currentTarget)}
              onBlur={hideSkillTooltip}
              style={{
                borderColor: isHov ? catColor : `${catColor}aa`,
                boxShadow: isHov
                  ? `0 0 32px ${catColor}aa, 0 0 12px ${catColor}88, inset 0 1px 0 rgba(255,255,255,0.4)`
                  : `0 12px 30px -10px rgba(0,0,0,0.9), 0 0 22px -6px ${catColor}80, inset 0 1px 0 rgba(255,255,255,0.18)`,
              }}
              className="absolute top-0 left-0 flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#09142E]/[0.92] backdrop-blur-xl border-[1.5px] text-white text-xs sm:text-[13.5px] font-bold tracking-wide whitespace-nowrap cursor-default transition-colors duration-200 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#02050D]"
            >
              <Icon size={isMobile ? 14 : 17} style={{ color: skill.color }} className="shrink-0 drop-shadow-[0_0_6px_rgba(255,255,255,0.22)]" />
              <span>{isMobile ? skill.short : skill.name}</span>
            </button>
          );
        })}

        {/* Floating Hover Tooltip */}
        {tooltip && (
          <div
            className="pointer-events-none absolute z-50 px-3 py-1.5 rounded-xl bg-[#040916]/95 backdrop-blur-xl text-white text-xs font-semibold shadow-2xl border whitespace-nowrap"
            style={{
              left: tooltip.left,
              top: tooltip.top,
              borderColor: `${tooltip.color}99`,
              boxShadow: `0 0 20px ${tooltip.color}44`,
            }}
          >
            <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: tooltip.color }} />
            {tooltip.name}
            <span className="text-slate-400 font-normal ml-1.5">· {tooltip.cat}</span>
          </div>
        )}
      </div>
    </div>
  );
}
