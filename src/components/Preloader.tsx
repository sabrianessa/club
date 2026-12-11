import React, { useEffect, useState } from 'react';
import { buildTickBar } from '../utils/orscLogic';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Exact arcmarumo.com Preloader:
 * - LOADING bottom-left, 0 -> 100 (tabular-nums) bottom-right over 1400ms ease-out
 * - Full-width dashed line (- - -) filling left-to-right into vertical tick bars (|||||||)
 */
export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 280 : 1400;
    const start = performance.now();
    let rafId = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const linear = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - linear, 3);
      setProgress(eased);

      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(onComplete, 180);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const bar = buildTickBar(progress, 92);

  return (
    <div
      data-testid="preloader"
      role="status"
      aria-live="polite"
      aria-label={`Loading, ${bar.percent}%`}
      className="absolute inset-0 z-30 flex flex-col justify-end px-6 sm:px-12 pb-8 sm:pb-11 bg-[#111111]"
    >
      <div className="w-full flex items-center justify-between mb-3 font-mono-hud text-[11px] sm:text-xs tracking-[0.18em] text-[#B8BCC4]">
        <span>LOADING</span>
        <span className="tabular-nums text-[#F5F5F4]">{bar.percent}</span>
      </div>

      {/* Exact full-width vertical ticks filling left-to-right over dashes */}
      <div
        aria-hidden="true"
        className="w-full flex items-center justify-between gap-[2px] h-4 overflow-hidden select-none"
      >
        {bar.ticks.map((kind, idx) =>
          kind === 'filled' ? (
            <span
              key={idx}
              className="block w-[1.5px] h-3.5 bg-[#E5E7EB]/85 shrink-0"
            />
          ) : (
            <span
              key={idx}
              className="block w-[4px] h-[1px] bg-[#6B7280]/60 shrink-0"
            />
          )
        )}
      </div>
    </div>
  );
};
