import type { AppRoute, ClubConfig } from '../types/orsc';

export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

/**
 * Signed shortest circular offset from `currentFloat` to `itemIndex` on a ring of size `length`.
 */
export function shortestCircularOffset(
  itemIndex: number,
  currentFloat: number,
  length: number
): number {
  if (length <= 0) return 0;
  let diff = (itemIndex - currentFloat) % length;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
}

export interface ArcTransform {
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotZ: number;
  scale: number;
  brightness: number;
  visible: boolean;
}

/**
 * Computes exact curved-arc 3D position matching arcmarumo.com's VHS tape carousel:
 * - Center tape upright at (0, 0, 0.55)
 * - Immediate left/right tapes tilted outward, slightly lowered on an arc, recessed in Z, and dimmed
 * - Far-edge tapes peeking cleanly near viewport edges
 */
export function computeArcCardTransform(relativeOffset: number): ArcTransform {
  const absOff = Math.abs(relativeOffset);
  const clamped = Math.max(-3.2, Math.min(3.2, relativeOffset));

  // Arc spacing tuned for 16:9 CRT frame so 3 primary tapes + 2 peeking edges match reference
  const x = clamped * 2.55;
  const y = -Math.pow(Math.abs(clamped), 1.85) * 0.28;
  const z = 0.6 - Math.pow(Math.abs(clamped), 1.5) * 0.72;

  // Outward tilt like a fan / VHS carousel arc
  const rotZ = clamped === 0 ? 0 : -clamped * 0.19;
  const rotY = clamped === 0 ? 0 : -clamped * 0.14;

  // Center tape is largest & crispest; sides scale down slightly and dim
  const scale = Math.max(0.74, 1.0 - absOff * 0.085);
  const brightness = Math.max(0.18, 1.0 - Math.pow(absOff, 0.95) * 0.42);
  const visible = absOff < 2.85;

  return { x, y, z, rotY, rotZ, scale, brightness, visible };
}

/**
 * Frame-rate independent exponential damping factor (arcmarumo.com spec: 1 - exp(-8 * dt)).
 */
export function expDamp(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  const factor = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * factor;
}

export function formatSessionTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatAlgiersClock(date: Date): string {
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Algiers',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
    return `${formatted} CET`;
  } catch {
    const hrs = String((date.getUTCHours() + 1) % 24).padStart(2, '0');
    const mins = String(date.getUTCMinutes()).padStart(2, '0');
    return `${hrs}:${mins} CET`;
  }
}

export type SourceOS = 'MAC' | 'WINDOWS' | 'LINUX' | 'ANDROID' | 'IOS';

export function detectSourceOS(userAgent: string, platform = ''): SourceOS {
  const ua = `${userAgent} ${platform}`.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'IOS';
  if (/android/.test(ua)) return 'ANDROID';
  if (/mac os|macintosh|macintel/.test(ua)) return 'MAC';
  if (/win32|win64|windows/.test(ua)) return 'WINDOWS';
  return 'LINUX';
}

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789[]/#*';

/**
 * Deterministic 250ms character-scramble interpolation between two equal/similar strings
 * (e.g. "B&W [OFF]" <-> "B&W [ON]").
 */
export function computeScrambleText(
  from: string,
  to: string,
  progress: number,
  seed = 7
): string {
  const p = Math.max(0, Math.min(1, progress));
  if (p <= 0) return from;
  if (p >= 1) return to;

  const len = Math.max(from.length, to.length);
  let out = '';
  for (let i = 0; i < len; i++) {
    const targetChar = to[i] ?? '';
    const revealThreshold = (i + 1) / (len + 1);
    if (p >= revealThreshold) {
      out += targetChar;
    } else if (targetChar === ' ' || targetChar === '[' || targetChar === ']') {
      out += targetChar;
    } else {
      const idx = Math.abs(Math.floor(p * 37 + i * 11 + seed)) % SCRAMBLE_GLYPHS.length;
      out += SCRAMBLE_GLYPHS[idx];
    }
  }
  return out;
}

export interface TickBarState {
  filledCount: number;
  emptyCount: number;
  percent: number;
  ticks: Array<'filled' | 'dash'>;
}

export function buildTickBar(progress: number, totalTicks = 84): TickBarState {
  const clamped = Math.max(0, Math.min(1, progress));
  const filledCount = Math.round(clamped * totalTicks);
  const emptyCount = Math.max(0, totalTicks - filledCount);
  const ticks: Array<'filled' | 'dash'> = [];
  for (let i = 0; i < totalTicks; i++) {
    ticks.push(i < filledCount ? 'filled' : 'dash');
  }
  return {
    filledCount,
    emptyCount,
    percent: Math.round(clamped * 100),
    ticks,
  };
}

export function parseRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/home') {
    return { name: 'home' };
  }
  if (clean === '/profile') {
    return { name: 'profile' };
  }
  if (clean === '/news-watch') {
    return { name: 'news-watch' };
  }
  if (clean === '/contact' || clean === '/join') {
    return { name: 'contact' };
  }
  if (clean.startsWith('/work/')) {
    const slug = decodeURIComponent(clean.slice('/work/'.length));
    if (slug) return { name: 'work', slug };
  }
  return { name: 'home' };
}

export function routeToPath(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'profile':
      return '/profile';
    case 'news-watch':
      return '/news-watch';
    case 'contact':
      return '/contact';
    case 'work':
      return `/work/${encodeURIComponent(route.slug)}`;
  }
}

export function routeToHudLabel(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return 'HOME';
    case 'profile':
      return 'PROFILE';
    case 'news-watch':
      return 'NEWS WATCH';
    case 'contact':
      return 'CONTACT';
    case 'work':
      return 'ARCHIVE';
  }
}

export function getMailtoHref(email: string): string {
  const trimmed = email.trim();
  if (!trimmed || trimmed.startsWith('[')) {
    return 'mailto:contact@orsc-usthb.org?subject=ORSC%20USTHB%20Inquiry';
  }
  return `mailto:${trimmed}`;
}

export interface IntroDollyState {
  progress: number;
  skyScale: number;
  skyShiftY: number;
  vistaScale: number;
  vistaTranslateX: number;
  vistaTranslateY: number;
  grassScale: number;
  grassPartSpread: number;
  grassShiftY: number;
  menuOpacity: number;
  menuShiftX: number;
  crtFlashOpacity: number;
  isComplete: boolean;
}

/**
 * Multi-plane 2.5D/3D physical dolly push-in choreography (NOT a simple optical zoom).
 * As progress moves 0 -> 1:
 * - Far sky clouds scale gently (1.0 -> 1.18) and drift upward slightly
 * - Midground USTHB Auditorium + CRT shifts smoothly so the right-center CRT aligns into optical center
 * - Foreground grass plane scales strongly (1.0 -> 2.15), parts laterally left/right, and drops beneath the lens
 * - Video game title menu fades smoothly out to the left while the CRT phosphor flash triggers at >= 0.88
 */
export function computeIntroDollyState(rawProgress: number): IntroDollyState {
  const p = Math.max(0, Math.min(1, rawProgress));
  // Smooth cubic ease-in-out curve for physical camera dolly inertia
  const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

  const skyScale = 1 + eased * 0.22;
  const skyShiftY = -eased * 4.5;

  // Optical dolly toward the CRT sitting around (71% X, 57% Y) in the panoramic vista
  const vistaScale = 1 + Math.pow(eased, 1.35) * 3.1;
  const vistaTranslateX = -eased * 19.5;
  const vistaTranslateY = -eased * 5.8;

  // Foreground meadow parts outward & rushes past the bottom of the lens
  const grassScale = 1 + eased * 1.15;
  const grassPartSpread = eased * 18;
  const grassShiftY = eased * 28;

  // Game menu UI retreats gracefully in first 38% of dolly
  const menuProgress = Math.min(1, p / 0.38);
  const menuOpacity = Math.max(0, 1 - menuProgress * 1.15);
  const menuShiftX = -menuProgress * 48;

  // Phosphor match-cut flash ramps in final 15% of dolly
  const crtFlashOpacity = p > 0.84 ? Math.min(1, (p - 0.84) / 0.16) : 0;

  return {
    progress: p,
    skyScale,
    skyShiftY,
    vistaScale,
    vistaTranslateX,
    vistaTranslateY,
    grassScale,
    grassPartSpread,
    grassShiftY,
    menuOpacity,
    menuShiftX,
    crtFlashOpacity,
    isComplete: p >= 0.995,
  };
}

export function normalizeClubConfig(raw: Partial<ClubConfig> | null | undefined): ClubConfig {
  const fallbackClub = {
    name: 'Operations Research Society Club',
    shortName: 'ORSC',
    institution: 'Faculty of Mathematics, USTHB',
    location: 'Bab Ezzouar, Algiers, Algeria',
    tagline: 'Believe in yourself first. The power of math second.',
    bio: 'The student community for Operations Research and Mathematics at USTHB.',
    email: '[Club Contact Email]',
    year: '2026',
    founded: '2018',
    socials: [],
  };
  return {
    club: { ...fallbackClub, ...(raw?.club ?? {}) },
    recruitment: {
      isOpen: false,
      cycleLabel: '[Next Recruitment Window]',
      openCtaText: 'Apply Now',
      formUrl: '[Application Form URL]',
      closedTitle: 'Recruitment Is Currently Closed',
      closedMessage:
        'Applications for this cycle are closed. Follow @orsocietyclub or reach out via Email for the next recruitment window.',
      ...(raw?.recruitment ?? {}),
    },
    stats: Array.isArray(raw?.stats) ? raw.stats : [],
    tapes: Array.isArray(raw?.tapes) ? raw.tapes : [],
    communityHotspots: Array.isArray(raw?.communityHotspots) ? raw.communityHotspots : [],
    activities: Array.isArray(raw?.activities) ? raw.activities : [],
    missionPillars: Array.isArray(raw?.missionPillars) ? raw.missionPillars : [],
    departments: Array.isArray(raw?.departments) ? raw.departments : [],
    achievements: Array.isArray(raw?.achievements) ? raw.achievements : [],
    history: Array.isArray(raw?.history) ? raw.history : [],
    officers: Array.isArray(raw?.officers) ? raw.officers : [],
    newsItems: Array.isArray(raw?.newsItems) ? raw.newsItems : [],
  };
}
