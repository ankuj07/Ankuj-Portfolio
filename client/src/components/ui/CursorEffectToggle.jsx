import { useEffect, useState } from 'react';

/**
 * Slim vertical emoji-only ON/OFF pill switch (30x56px — fits cleanly inside desktop side gutter with zero overlap!).
 * - ON  (top, glowing cyan): ✨ snake trail enabled
 * - OFF (bottom, muted):     🖱️ clean minimal precision cursor
 * Hidden completely on touch/coarse-pointer devices and under prefers-reduced-motion.
 */
export default function CursorEffectToggle({ enabled, onToggle }) {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    const fineMQ = window.matchMedia('(pointer: fine)');
    const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setSupported(fineMQ.matches && !reducedMQ.matches);
    sync();
    fineMQ.addEventListener?.('change', sync);
    reducedMQ.addEventListener?.('change', sync);
    return () => {
      fineMQ.removeEventListener?.('change', sync);
      reducedMQ.removeEventListener?.('change', sync);
    };
  }, []);

  if (!supported) return null;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={enabled ? 'Cursor trail ON — switch to minimal cursor' : 'Cursor trail OFF — switch to snake trail'}
      title={enabled ? 'Snake trail ON (click to turn OFF)' : 'Minimal cursor (click to turn snake trail ON)'}
      onClick={onToggle}
      className={`group relative inline-flex flex-col items-center w-[30px] h-[56px] p-[3px] rounded-full backdrop-blur-xl border transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] focus-visible:ring-offset-2 focus-visible:ring-offset-[#040711] ${
        enabled
          ? 'bg-[#082f49]/85 border-[#22d3ee]/60 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.9),0_0_20px_-6px_rgba(34,211,238,0.6)] hover:border-[#22d3ee]'
          : 'bg-[#060E20]/[0.88] border-white/[0.16] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.85)] hover:border-white/35'
      }`}
    >
      {/* Subtle opposite-end indicator dot */}
      <span
        aria-hidden="true"
        className={`absolute w-1.5 h-1.5 rounded-full transition-all duration-300 ${
          enabled
            ? 'bottom-2.5 bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]'
            : 'top-2.5 bg-slate-500/80'
        }`}
      />

      {/* Sliding circular emoji thumb */}
      <span
        aria-hidden="true"
        className={`relative z-10 flex items-center justify-center w-[22px] h-[22px] rounded-full text-[13px] leading-none select-none transition-transform duration-300 ease-out ${
          enabled
            ? 'translate-y-0 bg-[#22d3ee]/20 ring-1 ring-[#22d3ee]/70 shadow-[0_0_12px_rgba(34,211,238,0.65)]'
            : 'translate-y-[26px] bg-white/[0.08] ring-1 ring-white/20'
        }`}
      >
        {enabled ? '✨' : '🖱️'}
      </span>
    </button>
  );
}
