import React, { useEffect, useRef, useState } from 'react';
import type { ClubConfig } from '../types/orsc';
import { computeIntroDollyState, expDamp } from '../utils/orscLogic';
import { IntroPhotoScene } from './IntroPhotoScene';
import { detectSoftwareGl } from '../utils/webgl';

interface ColdOpenProps {
  onEnter: (memberHandle?: string) => void;
  config: ClubConfig;
}

/**
 * Pure Immersive Opening Intro:
 * - ZERO text, ZERO buttons, ZERO HUD, ZERO menus — ONLY the cleaned USTHB Auditorium
 *   sunset vista and the vintage CRT monitor with its low-voltage flickering Brain-Tree logo.
 * - ZERO left/right horizontal mouse shifting (prevents any double-photo seam artifacts).
 * - Literal ultra-smooth forward scroll glide (or click on the CRT / press Enter/ArrowDown)
 *   straight through the 4K close-up CRT glass into the ORSC terminal.
 */
export const ColdOpen: React.FC<ColdOpenProps> = ({ onEnter }) => {
  const [dollyProgress, setDollyProgress] = useState(0);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const autoGlidingRef = useRef(false);
  const completedRef = useRef(false);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  // Silky smooth exponential damping loop driving the forward scroll glide
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let lastEmitted = -1;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.06, (now - lastTime) / 1000);
      lastTime = now;

      if (autoGlidingRef.current) {
        const speed = reducedMotion ? 2.4 : 0.62;
        targetProgressRef.current = Math.min(1, targetProgressRef.current + dt * speed);
      } else if (targetProgressRef.current > 0.78) {
        // Once scrolled past 78% into the CRT glass, glide seamlessly the rest of the way in
        autoGlidingRef.current = true;
      }

      // Silky cinema damping (5.4 rate gives buttery fluid deceleration)
      currentProgressRef.current = reducedMotion
        ? targetProgressRef.current
        : expDamp(currentProgressRef.current, targetProgressRef.current, 5.4, dt);

      const dolly = computeIntroDollyState(currentProgressRef.current);

      if (Math.abs(currentProgressRef.current - lastEmitted) > 0.002) {
        lastEmitted = currentProgressRef.current;
        setDollyProgress(currentProgressRef.current);
      }

      if (dolly.isComplete && !completedRef.current) {
        completedRef.current = true;
        onEnterRef.current();
        return;
      }

      if (isSoftwareGl) {
        timerId = window.setTimeout(() => tick(performance.now()), 50);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, []);

  // Literal vertical scroll wheel, touch swipe, and keyboard entry (zero horizontal drift)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (autoGlidingRef.current) return;
      e.preventDefault();
      // Smooth normalized scroll accumulation (works cleanly on both trackpads & mouse wheels)
      const delta = Math.max(-180, Math.min(180, e.deltaY));
      targetProgressRef.current = Math.max(
        0,
        Math.min(1, targetProgressRef.current + delta * 0.00085)
      );
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (autoGlidingRef.current) return;
      const curY = e.touches[0]?.clientY ?? touchStartY;
      const dy = touchStartY - curY;
      touchStartY = curY;
      targetProgressRef.current = Math.max(
        0,
        Math.min(1, targetProgressRef.current + dy * 0.0024)
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        autoGlidingRef.current = true;
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const dolly = computeIntroDollyState(dollyProgress);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Scroll or click to glide into the ORSC CRT terminal"
      data-testid="cold-open"
      data-dolly={dollyProgress.toFixed(2)}
      onClick={() => {
        autoGlidingRef.current = true;
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          autoGlidingRef.current = true;
        }
      }}
      className="fixed inset-0 z-50 w-screen h-[100svh] overflow-hidden bg-[#090B0E] select-none cursor-pointer focus:outline-none"
    >
      {/* Pure Unobstructed 4K USTHB Auditorium Sunset + Flickering CRT Scene (Zero Text Overlay!) */}
      <IntroPhotoScene dollyProgressRef={currentProgressRef} />

      {/* Final Phosphor Immersion Curtain When Passing Straight Through the CRT Glass */}
      {dolly.crtFlashOpacity > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-[#090B0E]"
          style={{ opacity: dolly.crtFlashOpacity }}
        >
          <div
            className="w-full bg-[#E6FFFA] shadow-[0_0_32px_6px_rgba(45,212,191,0.72)]"
            style={{
              height: `${Math.max(1.5, (1 - dolly.crtFlashOpacity) * 14)}px`,
            }}
          />
        </div>
      )}
    </div>
  );
};
