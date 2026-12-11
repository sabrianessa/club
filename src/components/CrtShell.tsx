import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute, ClubConfig } from '../types/orsc';
import {
  computeScrambleText,
  detectSourceOS,
  formatAlgiersClock,
  formatSessionTimer,
  getMailtoHref,
  routeToHudLabel,
} from '../utils/orscLogic';
import { BrainTreeMark } from './BrainTreeMark';

interface CrtShellProps {
  route: AppRoute;
  config: ClubConfig;
  onNavigate: (route: AppRoute) => void;
  showHud: boolean;
  bottomCenterSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const CrtShell: React.FC<CrtShellProps> = ({
  route,
  config,
  onNavigate,
  showHud,
  bottomCenterSlot,
  children,
}) => {
  const [bwMode, setBwMode] = useState(false);
  const [bwLabel, setBwLabel] = useState('B&W [OFF]');
  const [sessionSecs, setSessionSecs] = useState(0);
  const [algiersTime, setAlgiersTime] = useState(() => formatAlgiersClock(new Date()));
  const [sourceOS, setSourceOS] = useState('LINUX');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrambleRafRef = useRef(0);

  useEffect(() => {
    setSourceOS(detectSourceOS(navigator.userAgent, navigator.platform));

    const timer = window.setInterval(() => {
      setSessionSecs((prev) => prev + 1);
      setAlgiersTime(formatAlgiersClock(new Date()));
    }, 1000);

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(scrambleRafRef.current);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route]);

  const handleToggleBw = () => {
    const next = !bwMode;
    setBwMode(next);
    const fromText = next ? 'B&W [OFF]' : 'B&W [ON] ';
    const toText = next ? 'B&W [ON]' : 'B&W [OFF]';
    const start = performance.now();
    const duration = 250;

    cancelAnimationFrame(scrambleRafRef.current);
    const animateScramble = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setBwLabel(computeScrambleText(fromText, toText, p));
      if (p < 1) {
        scrambleRafRef.current = requestAnimationFrame(animateScramble);
      } else {
        setBwLabel(toText);
      }
    };
    scrambleRafRef.current = requestAnimationFrame(animateScramble);
  };

  const activeHudLabel = routeToHudLabel(route);
  const mailtoHref = getMailtoHref(config.club.email);

  const navLinkClass = (isActive: boolean) =>
    `font-mono-hud text-[11px] sm:text-xs tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
      isActive
        ? 'text-[#F5F5F4] underline underline-offset-4 decoration-white/80'
        : 'text-[#8E929B] hover:text-[#F5F5F4]'
    }`;

  return (
    <div className="crt-outer-frame">
      <div
        data-testid="crt-glass"
        data-bw={bwMode ? 'on' : 'off'}
        data-route={route.name}
        className={`tv-glass flex flex-col ${bwMode ? 'is-bw' : ''}`}
      >
        {/* Top Persistent arcmarumo.com HUD */}
        {showHud && (
          <header className="relative z-30 shrink-0 flex items-center justify-between px-5 sm:px-9 md:px-11 pt-5 sm:pt-6 pb-3 select-none">
            {/* Top-Left: Active route with ≡ prefix + live ticking 00:00:00 session timer */}
            <div className="flex items-center gap-5 sm:gap-8 min-w-0">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'home' })}
                className="font-mono-hud text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#F5F5F4] hover:text-[#2DD4BF] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
                aria-label="Go to Home"
              >
                <span aria-hidden="true" className="text-[#D4D4D8] text-sm leading-none">
                  ≡
                </span>
                <span>{activeHudLabel}</span>
              </button>

              <span
                data-testid="session-timer"
                className="hidden sm:inline-block font-mono-hud text-[11px] sm:text-xs tracking-[0.12em] text-[#B8BCC4] tabular-nums whitespace-nowrap shrink-0"
              >
                {formatSessionTimer(sessionSecs)}
              </span>
            </div>

            {/* Top-Center: Small crisp white Brain-Tree + ORSC with thin white underline + YEAR 2026 */}
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="absolute left-1/2 -translate-x-1/2 top-4 sm:top-5 flex flex-col items-center group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
              aria-label="ORSC — Home"
            >
              <div className="flex items-center gap-2 pb-1 border-b border-[#F5F5F4]/80 px-1">
                <BrainTreeMark
                  size={20}
                  variant="white"
                  className="transition-transform duration-200 group-hover:scale-105"
                />
                <span className="font-serif-display text-lg sm:text-[21px] font-semibold tracking-[0.06em] text-[#F5F5F4] leading-none">
                  {config.club.shortName}
                </span>
              </div>
              <div className="flex items-center justify-between w-full gap-4 pt-1 font-mono-hud text-[9px] sm:text-[10px] tracking-[0.18em] text-[#8E929B] uppercase">
                <span>YEAR</span>
                <span className="tabular-nums">{config.club.year}</span>
              </div>
            </button>

            {/* Top-Right: Inline uppercase monospace links (NO [menu] button on desktop!) */}
            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-6 lg:gap-8"
            >
              <button
                type="button"
                onClick={() => onNavigate({ name: 'profile' })}
                className={navLinkClass(route.name === 'profile')}
              >
                {route.name === 'profile' ? '≡ PROFILE' : 'PROFILE'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'news-watch' })}
                className={navLinkClass(route.name === 'news-watch')}
              >
                {route.name === 'news-watch' ? '≡ NEWS WATCH' : 'NEWS WATCH'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'contact' })}
                className={navLinkClass(route.name === 'contact')}
              >
                {route.name === 'contact' ? '≡ CONTACT' : 'CONTACT'}
              </button>
            </nav>

            {/* Mobile (< 768px) Clean Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden flex items-center justify-center w-10 h-10 text-[#F5F5F4] hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </header>
        )}

        {/* Mobile Navigation Overlay (< 768px) */}
        {showHud && mobileMenuOpen && (
          <div className="md:hidden absolute inset-x-0 top-16 z-40 bg-[#111214]/98 border-y border-[#262930] px-6 py-5 flex flex-col gap-3">
            {[
              { label: 'HOME', target: { name: 'home' } as AppRoute },
              { label: 'PROFILE', target: { name: 'profile' } as AppRoute },
              { label: 'NEWS WATCH', target: { name: 'news-watch' } as AppRoute },
              { label: 'CONTACT', target: { name: 'contact' } as AppRoute },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.target)}
                className={`text-left font-mono-hud text-sm tracking-[0.16em] uppercase py-2 border-b border-[#262930]/60 last:border-b-0 ${
                  route.name === item.target.name
                    ? 'text-[#2DD4BF]'
                    : 'text-[#F5F5F4]'
                }`}
              >
                {route.name === item.target.name ? `≡ ${item.label}` : item.label}
              </button>
            ))}
          </div>
        )}

        {/* Main Active Route Viewport */}
        <main className="relative z-10 flex-1 min-h-0 w-full overflow-hidden">
          {children}
        </main>

        {/* Bottom Persistent arcmarumo.com HUD */}
        {showHud && (
          <footer className="relative z-30 shrink-0 flex items-end justify-between gap-4 px-5 sm:px-9 md:px-11 pb-4 sm:pb-6 pt-2 select-none">
            {/* Bottom-Left: Live HH:MM CET + B&W [OFF] toggle (NO SOUND [OFF]) */}
            <div className="flex items-center gap-4 sm:gap-7 shrink-0">
              <span
                data-testid="algiers-clock"
                className="font-mono-hud text-[10px] sm:text-xs tracking-[0.14em] text-[#8E929B] uppercase whitespace-nowrap"
              >
                {algiersTime}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={bwMode}
                aria-label="Toggle black and white display mode"
                onClick={handleToggleBw}
                className="font-mono-hud text-[10px] sm:text-xs tracking-[0.14em] text-[#B8BCC4] hover:text-[#F5F5F4] transition-colors uppercase whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
              >
                {bwLabel}
              </button>
            </div>

            {/* Bottom-Center Slot (Home active tape metadata) */}
            {bottomCenterSlot && (
              <div className="hidden md:flex flex-col items-center text-center max-w-md mx-auto">
                {bottomCenterSlot}
              </div>
            )}

            {/* Bottom-Right: SOURCE: <OS> + EMAIL */}
            <div className="flex items-center gap-4 sm:gap-7 shrink-0">
              <span
                data-testid="source-os"
                className="hidden sm:inline-block font-mono-hud text-[10px] sm:text-xs tracking-[0.14em] text-[#8E929B] uppercase whitespace-nowrap"
              >
                SOURCE: {sourceOS}
              </span>
              <a
                href={mailtoHref}
                className="font-mono-hud text-[10px] sm:text-xs tracking-[0.14em] text-[#B8BCC4] hover:text-[#F5F5F4] transition-colors uppercase whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
              >
                EMAIL
              </a>
            </div>
          </footer>
        )}

        {/* CRT Authentic Optical Layers (Scanlines, Vignette, Upper-Right Glare) */}
        <div className="crt-scanlines" aria-hidden="true" />
        <div className="crt-vignette" aria-hidden="true" />
        <div className="crt-glare" aria-hidden="true" />
      </div>
    </div>
  );
};
