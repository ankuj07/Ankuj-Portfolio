import { useEffect, useRef } from 'react';

const NODE_COUNT = 22;

function getRibbonColor(t, alpha) {
  let r, g, b;
  if (t < 0.45) {
    const k = t / 0.45;
    r = Math.round(103 + (56 - 103) * k);
    g = Math.round(232 + (189 - 232) * k);
    b = Math.round(249 + (248 - 249) * k);
  } else {
    const k = (t - 0.45) / 0.55;
    r = Math.round(56 + (139 - 56) * k);
    g = Math.round(189 + (92 - 189) * k);
    b = Math.round(248 + (246 - 248) * k);
  }
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="switch"], input, textarea, select, label';

/**
 * Dual-mode Canvas 2D cursor enhancer (keeps real system cursor visible):
 * - mode="snake"   : glowing cyan->blue->violet energy ribbon trail
 * - mode="minimal" : executive precision halo ring with smooth hover morph & press pulse
 * Zero React state updates on pointermove; stops rAF cleanly when idle.
 */
export default function SnakeCursorTrail({ mode = 'snake', enabled = true }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;

    const finePointerMQ = window.matchMedia('(pointer: fine)');
    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointerMQ.matches || reducedMQ.matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const target = { x: -100, y: -100 };
    let initialized = false;
    let lastMoveTime = 0;
    let rafId = null;

    const nodes = Array.from({ length: NODE_COUNT }, () => ({ x: -100, y: -100 }));
    let intensity = 0;

    const ring = { x: -100, y: -100, radius: 12, targetRadius: 12, alpha: 0 };
    let isHoveringInteractive = false;
    let isPointerDown = false;
    let isInsideWindow = false;

    const drawSnake = (now) => {
      const isMovingRecently = now - lastMoveTime < 95;

      nodes[0].x += (target.x - nodes[0].x) * 0.44;
      nodes[0].y += (target.y - nodes[0].y) * 0.44;
      for (let i = 1; i < NODE_COUNT; i++) {
        const follow = Math.max(0.24, 0.38 - i * 0.005);
        nodes[i].x += (nodes[i - 1].x - nodes[i].x) * follow;
        nodes[i].y += (nodes[i - 1].y - nodes[i].y) * follow;
      }

      intensity = isMovingRecently
        ? Math.min(1, intensity + 0.22)
        : Math.max(0, intensity - 0.032);

      if (intensity > 0.01 && initialized) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalCompositeOperation = 'lighter';

        for (let i = 0; i < NODE_COUNT - 1; i++) {
          const t = i / (NODE_COUNT - 1);
          const nextT = (i + 1) / (NODE_COUNT - 1);
          const p0 = nodes[i];
          const p1 = nodes[i + 1];

          const fade = Math.pow(1 - t, 1.35) * intensity;
          const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
          if (segLen < 0.08 && t > 0.25) continue;

          const baseW = (1 - t) * 4.2 + 0.6;

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = getRibbonColor(t, fade * 0.24);
          ctx.lineWidth = baseW * 3.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = getRibbonColor((t + nextT) * 0.5, fade * 0.78);
          ctx.lineWidth = baseW;
          ctx.stroke();
        }

        for (let i = 3; i < NODE_COUNT; i += 4) {
          const t = i / (NODE_COUNT - 1);
          const p = nodes[i];
          const fade = Math.pow(1 - t, 1.4) * intensity;
          const r = Math.max(0.8, (1 - t) * 2.1);
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = getRibbonColor(t, fade * 0.75);
          ctx.fill();
        }

        const head = nodes[0];
        const halo = ctx.createRadialGradient(head.x, head.y, 0.5, head.x, head.y, 13);
        halo.addColorStop(0, `rgba(224, 242, 254, ${(0.88 * intensity).toFixed(3)})`);
        halo.addColorStop(0.35, `rgba(34, 211, 238, ${(0.52 * intensity).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(255, 255, 255, ${(0.95 * intensity).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      const headDist = Math.hypot(target.x - nodes[0].x, target.y - nodes[0].y);
      const tailDist = Math.hypot(
        nodes[0].x - nodes[NODE_COUNT - 1].x,
        nodes[0].y - nodes[NODE_COUNT - 1].y
      );
      return intensity > 0.01 || headDist > 0.5 || tailDist > 0.5;
    };

    const drawMinimal = () => {
      ring.x += (target.x - ring.x) * 0.28;
      ring.y += (target.y - ring.y) * 0.28;

      const baseR = isHoveringInteractive ? 20 : 12;
      const pressScale = isPointerDown ? 0.78 : 1;
      ring.targetRadius = baseR * pressScale;
      ring.radius += (ring.targetRadius - ring.radius) * 0.24;

      const targetAlpha = isInsideWindow && initialized ? 1 : 0;
      ring.alpha += (targetAlpha - ring.alpha) * 0.18;

      if (ring.alpha > 0.01 && initialized) {
        ctx.save();
        if (isHoveringInteractive) {
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(45, 212, 191, ${(0.1 * ring.alpha).toFixed(3)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = isHoveringInteractive
          ? `rgba(45, 212, 191, ${(0.82 * ring.alpha).toFixed(3)})`
          : `rgba(226, 232, 240, ${(0.42 * ring.alpha).toFixed(3)})`;
        ctx.lineWidth = isHoveringInteractive ? 1.5 : 1.15;
        ctx.stroke();

        if (!isHoveringInteractive) {
          ctx.beginPath();
          ctx.arc(target.x, target.y, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(45, 212, 191, ${(0.78 * ring.alpha).toFixed(3)})`;
          ctx.fill();
        }

        ctx.restore();
      }

      const dist = Math.hypot(target.x - ring.x, target.y - ring.y);
      const rDiff = Math.abs(ring.targetRadius - ring.radius);
      const aDiff = Math.abs(targetAlpha - ring.alpha);
      return dist > 0.25 || rDiff > 0.15 || aDiff > 0.01;
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, width, height);
      const keepRunning = mode === 'snake' ? drawSnake(now) : drawMinimal();
      if (keepRunning) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const handleMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      target.x = e.clientX;
      target.y = e.clientY;
      lastMoveTime = performance.now();
      isInsideWindow = true;

      if (mode === 'minimal') {
        const el = e.target;
        isHoveringInteractive = Boolean(el && el.closest && el.closest(INTERACTIVE_SELECTOR));
      }

      if (!initialized) {
        for (let i = 0; i < NODE_COUNT; i++) {
          nodes[i].x = target.x;
          nodes[i].y = target.y;
        }
        ring.x = target.x;
        ring.y = target.y;
        initialized = true;
      }
      startLoop();
    };

    const handleDown = () => {
      if (mode === 'minimal') {
        isPointerDown = true;
        startLoop();
      }
    };

    const handleUp = () => {
      if (mode === 'minimal') {
        isPointerDown = false;
        startLoop();
      }
    };

    const handleLeave = () => {
      lastMoveTime = 0;
      isInsideWindow = false;
      isHoveringInteractive = false;
      startLoop();
    };

    const handleMQChange = () => {
      if (!finePointerMQ.matches || reducedMQ.matches) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    finePointerMQ.addEventListener?.('change', handleMQChange);
    reducedMQ.addEventListener?.('change', handleMQChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('resize', resize);
      finePointerMQ.removeEventListener?.('change', handleMQChange);
      reducedMQ.removeEventListener?.('change', handleMQChange);
    };
  }, [enabled, mode]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9998] pointer-events-none"
    />
  );
}
