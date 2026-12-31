import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';

/**
 * Scroll-linked silky opening reveal (reversible on scroll up, zero opacity:0 traps).
 * Moves smoothly with scroll speed using spring-damped GPU transforms & opacity.
 */
export default function ScrollRevealStage({
  children,
  direction = 'up',
  distance = 42,
  className = '',
  startScale = 0.94,
  endOffset = 'start 58%',
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 96%', endOffset],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.35,
    restDelta: 0.001,
  });

  const opacity = useTransform(smooth, [0, 0.85, 1], [0.18, 0.96, 1]);
  const scale = useTransform(smooth, [0, 1], [startScale, 1]);
  const y = useTransform(smooth, [0, 1], [direction === 'up' ? distance : direction === 'scale' ? 24 : 18, 0]);
  const x = useTransform(
    smooth,
    [0, 1],
    [direction === 'left' ? -distance : direction === 'right' ? distance : 0, 0]
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ opacity, x, y, scale }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
