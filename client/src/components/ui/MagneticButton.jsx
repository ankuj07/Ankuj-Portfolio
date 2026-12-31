import { useEffect, useRef } from 'react';

/**
 * Reusable proximity-based Magnetic CTA wrapper using requestAnimationFrame spring physics.
 * - Zero React state updates during pointer movement.
 * - Subtracts current translation when reading center to prevent feedback jitter/oscillation.
 * - Clamps displacement strictly within `maxOffset` px (default 10px) and scales subtly (~1.02).
 * - Automatically disabled on touch/coarse-pointer devices and under prefers-reduced-motion.
 */
export default function MagneticButton({
  children,
  className = 'inline-flex',
  maxOffset = 10,
  fieldPadding = 56,
  hoverScale = 1.02,
  enabled = true,
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    if (!enabled) {
      el.style.transform = '';
      el.style.willChange = 'auto';
      return undefined;
    }

    const fineMQ = window.matchMedia('(pointer: fine)');
    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

    let active = fineMQ.matches && !reducedMQ.matches;

    let x = 0;
    let y = 0;
    let scale = 1;
    let vx = 0;
    let vy = 0;
    let vs = 0;
    let targetX = 0;
    let targetY = 0;
    let targetScale = 1;
    let rafId = null;

    const springStep = () => {
      const stiffness = 0.16;
      const damping = 0.72;

      vx = (vx + (targetX - x) * stiffness) * damping;
      vy = (vy + (targetY - y) * stiffness) * damping;
      vs = (vs + (targetScale - scale) * 0.18) * 0.7;

      x += vx;
      y += vy;
      scale += vs;

      const settled =
        Math.abs(targetX - x) < 0.04 &&
        Math.abs(targetY - y) < 0.04 &&
        Math.abs(targetScale - scale) < 0.0008 &&
        Math.abs(vx) < 0.04 &&
        Math.abs(vy) < 0.04;

      if (settled) {
        x = targetX;
        y = targetY;
        scale = targetScale;
        vx = 0;
        vy = 0;
        vs = 0;
        if (x === 0 && y === 0 && scale === 1) {
          el.style.transform = '';
          el.style.willChange = 'auto';
        } else {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        }
        rafId = null;
        return;
      }

      el.style.willChange = 'transform';
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      rafId = requestAnimationFrame(springStep);
    };

    const kick = () => {
      if (rafId === null) rafId = requestAnimationFrame(springStep);
    };

    const reset = () => {
      targetX = 0;
      targetY = 0;
      targetScale = 1;
      kick();
    };

    const handleMove = (e) => {
      if (!active) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      const rect = el.getBoundingClientRect();
      // Recover untransformed resting box by subtracting current translation
      const restLeft = rect.left - x;
      const restTop = rect.top - y;
      const restW = rect.width / (scale || 1);
      const restH = rect.height / (scale || 1);

      // Distance from pointer to resting button rectangle (0 when inside)
      const dxBox = Math.max(restLeft - e.clientX, 0, e.clientX - (restLeft + restW));
      const dyBox = Math.max(restTop - e.clientY, 0, e.clientY - (restTop + restH));
      const boxDist = Math.hypot(dxBox, dyBox);

      if (boxDist > fieldPadding) {
        if (targetX !== 0 || targetY !== 0 || targetScale !== 1) reset();
        return;
      }

      const centerX = restLeft + restW / 2;
      const centerY = restTop + restH / 2;
      const relX = e.clientX - centerX;
      const relY = e.clientY - centerY;

      // Smooth attraction falloff: strongest near/inside button, smoothly 0 at field edge
      const falloff = boxDist === 0 ? 1 : Math.pow(1 - boxDist / fieldPadding, 1.35);

      // Normalize pointer direction relative to half-size so wide buttons stay balanced
      const nx = Math.max(-1, Math.min(1, relX / Math.max(restW * 0.5 + fieldPadding, 1)));
      const ny = Math.max(-1, Math.min(1, relY / Math.max(restH * 0.5 + fieldPadding, 1)));

      let tx = nx * maxOffset * falloff;
      let ty = ny * maxOffset * falloff;

      // Strict radial clamp <= maxOffset
      const mag = Math.hypot(tx, ty);
      if (mag > maxOffset) {
        tx = (tx / mag) * maxOffset;
        ty = (ty / mag) * maxOffset;
      }

      targetX = tx;
      targetY = ty;
      targetScale = boxDist === 0 ? hoverScale : 1 + (hoverScale - 1) * falloff * 0.6;
      kick();
    };

    const handleLeave = () => reset();

    const handleScroll = () => {
      if (targetX !== 0 || targetY !== 0 || targetScale !== 1) reset();
    };

    const handleMQ = () => {
      active = fineMQ.matches && !reducedMQ.matches;
      if (!active) {
        targetX = 0;
        targetY = 0;
        targetScale = 1;
        x = 0;
        y = 0;
        scale = 1;
        vx = 0;
        vy = 0;
        vs = 0;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        el.style.transform = '';
        el.style.willChange = 'auto';
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    fineMQ.addEventListener?.('change', handleMQ);
    reducedMQ.addEventListener?.('change', handleMQ);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('scroll', handleScroll);
      fineMQ.removeEventListener?.('change', handleMQ);
      reducedMQ.removeEventListener?.('change', handleMQ);
      el.style.transform = '';
      el.style.willChange = 'auto';
    };
  }, [maxOffset, fieldPadding, hoverScale, enabled]);

  return (
    <span ref={wrapRef} className={`${className} items-center`}>
      {children}
    </span>
  );
}
