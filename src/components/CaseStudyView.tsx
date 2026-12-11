import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Maximize2, MousePointer2, Play, RotateCcw, X } from 'lucide-react';
import type { ClubConfig, TapeProject } from '../types/orsc';
import { buildTickBar } from '../utils/orscLogic';

interface CaseStudyViewProps {
  slug: string;
  config: ClubConfig;
  onNavigateHome: () => void;
  onOpenTape: (slug: string) => void;
}

/**
 * Interactive mathematical focus module tailored per tape so [FOCUS] feels alive and authentic to ORSC.
 */
const FocusAlgorithmLab: React.FC<{ tape: TapeProject }> = ({ tape }) => {
  // Interactive Monte Carlo Pi estimator state
  const [mcPoints, setMcPoints] = useState<Array<{ x: number; y: number; inside: boolean }>>(() => {
    const pts: Array<{ x: number; y: number; inside: boolean }> = [];
    for (let i = 0; i < 140; i++) {
      // Deterministic initial sample using Halton-like sequence
      const x = ((i * 0.6180339887) % 1) * 2 - 1;
      const y = ((i * 0.3819660113 + 0.17) % 1) * 2 - 1;
      pts.push({ x, y, inside: x * x + y * y <= 1 });
    }
    return pts;
  });

  // Interactive IntelliRoute shortest path node selector
  const [routeTarget, setRouteTarget] = useState<number>(5);

  const sampleMoreMc = () => {
    setMcPoints((prev) => {
      const next = [...prev];
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * 2 - 1;
        const y = Math.random() * 2 - 1;
        next.push({ x, y, inside: x * x + y * y <= 1 });
      }
      return next.slice(-420);
    });
  };

  if (tape.algorithmType === 'montecarlo') {
    const insideCount = mcPoints.filter((p) => p.inside).length;
    const piEst = mcPoints.length > 0 ? (4 * insideCount) / mcPoints.length : 3.1416;

    return (
      <div className="flex flex-col h-full justify-between gap-4">
        <div className="relative aspect-[16/10] w-full bg-[#090A0D] border border-white/12 p-3 flex items-center justify-center">
          <svg viewBox="-1.08 -1.08 2.16 2.16" className="w-full h-full max-h-[240px]">
            <rect
              x="-1"
              y="-1"
              width="2"
              height="2"
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.015"
            />
            <circle
              cx="0"
              cy="0"
              r="1"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="0.02"
            />
            {mcPoints.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r="0.022"
                fill={pt.inside ? '#2DD4BF' : '#E0532C'}
                opacity="0.88"
              />
            ))}
          </svg>
        </div>

        <div className="flex items-center justify-between gap-3 font-mono-hud text-xs">
          <div>
            <span className="text-[#8E929B] mr-2">π ESTIMATE:</span>
            <span className="text-[#2DD4BF] font-semibold tabular-nums">
              {piEst.toFixed(4)}
            </span>
            <span className="text-[#8E929B] ml-3">N={mcPoints.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={sampleMoreMc}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F5F4] text-[#111111] hover:bg-[#2DD4BF] transition-colors cursor-pointer uppercase text-[10px] tracking-[0.14em]"
            >
              <Play size={11} />
              <span>+60 Darts</span>
            </button>
            <button
              type="button"
              onClick={() => setMcPoints((p) => p.slice(0, 140))}
              aria-label="Reset Monte Carlo samples"
              className="p-1.5 border border-white/20 text-[#B8BCC4] hover:text-white cursor-pointer"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tape.algorithmType === 'routing') {
    const nodes = [
      { id: 0, label: 'USTHB', x: 55, y: 170 },
      { id: 1, label: 'N1', x: 145, y: 95 },
      { id: 2, label: 'N2', x: 155, y: 215 },
      { id: 3, label: 'N3', x: 265, y: 75 },
      { id: 4, label: 'N4', x: 270, y: 185 },
      { id: 5, label: 'EMS-H', x: 375, y: 120 },
    ];
    const edges: Array<[number, number, number]> = [
      [0, 1, 4],
      [0, 2, 6],
      [1, 2, 3],
      [1, 3, 5],
      [2, 4, 4],
      [3, 4, 2],
      [3, 5, 4],
      [4, 5, 3],
    ];
    const paths: Record<number, number[]> = {
      1: [0, 1],
      2: [0, 2],
      3: [0, 1, 3],
      4: [0, 1, 2, 4],
      5: [0, 1, 3, 5],
    };
    const activePath = paths[routeTarget] ?? [0, 1, 3, 5];
    const isEdgeActive = (a: number, b: number) => {
      for (let i = 0; i < activePath.length - 1; i++) {
        if (
          (activePath[i] === a && activePath[i + 1] === b) ||
          (activePath[i] === b && activePath[i + 1] === a)
        ) {
          return true;
        }
      }
      return false;
    };

    return (
      <div className="flex flex-col h-full justify-between gap-4">
        <div className="relative aspect-[16/10] w-full bg-[#090A0D] border border-white/12 p-3">
          <svg viewBox="0 0 430 260" className="w-full h-full">
            {edges.map(([a, b, w], idx) => {
              const na = nodes[a];
              const nb = nodes[b];
              const active = isEdgeActive(a, b);
              return (
                <g key={idx}>
                  <line
                    x1={na.x}
                    y1={na.y}
                    x2={nb.x}
                    y2={nb.y}
                    stroke={active ? '#2DD4BF' : 'rgba(255,255,255,0.18)'}
                    strokeWidth={active ? 3.5 : 1.5}
                  />
                  <text
                    x={(na.x + nb.x) / 2}
                    y={(na.y + nb.y) / 2 - 6}
                    fill={active ? '#F5F5F4' : '#8E929B'}
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    {w}m
                  </text>
                </g>
              );
            })}
            {nodes.map((n) => {
              const inPath = activePath.includes(n.id);
              const isTarget = n.id === routeTarget;
              return (
                <g
                  key={n.id}
                  onClick={() => n.id > 0 && setRouteTarget(n.id)}
                  style={{ cursor: n.id > 0 ? 'pointer' : 'default' }}
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isTarget ? 15 : 12}
                    fill={
                      isTarget
                        ? '#E0532C'
                        : inPath
                          ? '#112E2C'
                          : '#181A1F'
                    }
                    stroke={inPath ? '#2DD4BF' : '#52525B'}
                    strokeWidth="2"
                  />
                  <text
                    x={n.x}
                    y={n.y + 3.5}
                    fill="#F5F5F4"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="flex items-center justify-between gap-2 font-mono-hud text-[11px] text-[#8E929B]">
          <span>
            ACTIVE A* PATH:{' '}
            <strong className="text-[#2DD4BF]">
              {activePath.map((id) => nodes[id].label).join(' → ')}
            </strong>
          </span>
          <span className="uppercase text-[10px]">Click any node</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full justify-between gap-4">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090A0D] border border-white/12">
        <img
          src={tape.coverImage}
          alt={tape.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="grid grid-cols-3 gap-3 font-mono-hud text-[11px]">
        {tape.focusMetrics.map((m) => (
          <div key={m.label} className="border-t border-white/12 pt-2">
            <div className="text-[#8E929B] text-[9px] tracking-[0.14em] uppercase">
              {m.label}
            </div>
            <div className="mt-0.5 text-[#F5F5F4] truncate">{m.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Route 4: Case Studies (/work/:slug) — Exact arcmarumo.com LTR Horizontal Track
 * - Vertical wheel translates horizontally across the curved CRT glass (falls back to vertical on < 768px)
 * - Sections: [THE BRIEF], [01 · THE COMMUNITY] with Figma cursors, [02 · WHAT WE DO] (40/30/30),
 *   [03 · DEPARTMENTS & BOARD], [FOCUS] interactive lab, [NEXT TAPE]
 * - Full-width dashed -> vertical tick progress bar locked above the bottom HUD
 */
export const CaseStudyView: React.FC<CaseStudyViewProps> = ({
  slug,
  config,
  onNavigateHome,
  onOpenTape,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; caption: string } | null>(null);

  const tape = useMemo(
    () => config.tapes.find((t) => t.slug === slug) ?? config.tapes[0],
    [config.tapes, slug]
  );

  const nextTape = useMemo(
    () =>
      config.tapes.find((t) => t.slug === tape?.nextTapeSlug) ??
      config.tapes[0],
    [config.tapes, tape]
  );

  // Reset horizontal track to start when switching tapes
  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
      setScrollProgress(0);
    }
  }, [slug]);

  // Desktop vertical wheel -> smooth horizontal track scroll + keyboard navigation
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const updateProgress = () => {
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop) {
        const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
        setScrollProgress(Math.max(0, Math.min(1, el.scrollLeft / maxScroll)));
      } else {
        const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
        setScrollProgress(Math.max(0, Math.min(1, el.scrollTop / maxScroll)));
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768) return; // Mobile uses native vertical scroll
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
        updateProgress();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 768) return;
      if (e.key === 'ArrowRight') {
        el.scrollBy({ left: 360, behavior: 'smooth' });
      } else if (e.key === 'ArrowLeft') {
        el.scrollBy({ left: -360, behavior: 'smooth' });
      }
    };

    el.addEventListener('scroll', updateProgress, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', updateProgress);
    updateProgress();

    return () => {
      el.removeEventListener('scroll', updateProgress);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', updateProgress);
    };
  }, [slug]);

  const tickBar = buildTickBar(scrollProgress, 88);

  if (!tape) return null;

  return (
    <section
      aria-label={`Case Study: ${tape.title}`}
      data-testid="case-study-view"
      data-slug={tape.slug}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden"
    >
      {/* Horizontal Scroll Track on Desktop (md+), Clean Vertical Stack on Mobile (< md) */}
      <div
        ref={trackRef}
        data-testid="case-study-track"
        className="crt-scroll flex-1 min-h-0 flex flex-col md:flex-row items-stretch md:items-center gap-6 md:gap-8 px-5 sm:px-9 md:px-11 py-4 overflow-y-auto md:overflow-y-hidden md:overflow-x-auto"
      >
        {/* Panel 0: [THE BRIEF] */}
        <article className="shrink-0 w-full md:w-[440px] lg:w-[480px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/10 p-6 sm:p-8">
          <div>
            <div className="flex items-center justify-between gap-3 mb-5">
              <span className="font-mono-hud text-[11px] tracking-[0.18em] text-[#E0532C] uppercase">
                [THE BRIEF]
              </span>
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-1.5 font-mono-hud text-[10px] tracking-[0.14em] uppercase text-[#8E929B] hover:text-[#F5F5F4] transition-colors cursor-pointer"
              >
                <ArrowLeft size={12} />
                <span>All Tapes</span>
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4 pb-4 border-b border-white/10 font-mono-hud text-[10px]">
              <div>
                <dt className="text-[#8E929B] uppercase">[CLUB]</dt>
                <dd className="text-[#F5F5F4] mt-0.5">{config.club.shortName} · USTHB</dd>
              </div>
              <div>
                <dt className="text-[#8E929B] uppercase">[YEAR]</dt>
                <dd className="text-[#F5F5F4] mt-0.5 tabular-nums">{tape.year}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#8E929B] uppercase">[SERVICES]</dt>
                <dd className="text-[#D4D4D8] mt-0.5">{tape.tags.join(' · ')}</dd>
              </div>
            </dl>

            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] text-[#F5F5F4] leading-[1.08] tracking-tight text-balance">
              {tape.title}
            </h1>

            <p className="mt-4 text-sm text-[#C8CCD4] leading-relaxed">
              {tape.brief}
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 font-mono-hud text-[11px]">
              {tape.focusMetrics.slice(0, 2).map((m) => (
                <div key={m.label}>
                  <div className="text-[9px] text-[#8E929B] tracking-[0.14em]">
                    {m.label}
                  </div>
                  <div className="text-[#F5F5F4]">{m.value}</div>
                </div>
              ))}
            </div>

            {tape.repoUrl && !tape.repoUrl.startsWith('[') && (
              <a
                href={tape.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-hud text-[10px] tracking-[0.16em] uppercase px-3 py-1.5 bg-[#F5F5F4] text-[#111111] hover:bg-[#2DD4BF] transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </article>

        {/* Panel 1: [01 · THE COMMUNITY] with Dark Pill Figma Collaborator Cursors */}
        <article className="shrink-0 w-full md:w-[560px] lg:w-[620px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/10 p-5 sm:p-6">
          <div className="relative flex-1 min-h-[220px] w-full overflow-hidden bg-[#0D0E10] border border-white/10">
            <img
              src="/src/assets/images/orsc_community_workshop_1796989350350.jpg"
              alt="ORSC students collaborating around optimization graphs at USTHB"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

            {/* Interactive Figma-Style Collaborator Cursors from club-config.json */}
            {config.communityHotspots.map((spot) => {
              const isSelected = activeHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() =>
                    setActiveHotspotId(isSelected ? null : spot.id)
                  }
                  style={{
                    left: `${spot.xPercent}%`,
                    top: `${spot.yPercent}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-start cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={`${spot.role}: ${spot.name}`}
                >
                  <MousePointer2
                    size={16}
                    style={{
                      color: spot.cursorColor,
                      fill: spot.cursorColor,
                    }}
                    className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] transition-transform group-hover:scale-110"
                  />
                  <span
                    className="ml-3 -mt-0.5 px-2.5 py-0.5 rounded-sm font-mono-hud text-[10px] tracking-[0.06em] text-[#F5F5F4] bg-[#111214]/95 border border-white/25 whitespace-nowrap shadow-lg"
                    style={{
                      borderColor: isSelected ? spot.cursorColor : undefined,
                    }}
                  >
                    {isSelected ? `${spot.name} · ${spot.role}` : `[${spot.role}]`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-mono-hud text-xs tracking-[0.16em] uppercase text-[#F5F5F4]">
                [01 · THE COMMUNITY]
              </h2>
              <p className="mt-1 font-mono-hud text-[11px] text-[#8E929B] uppercase">
                USTHB CAMPUS LAB · {config.club.institution}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setZoomedImage({
                  src: '/src/assets/images/orsc_community_workshop_1796989350350.jpg',
                  caption: '[01 · THE COMMUNITY] — USTHB Faculty of Mathematics Lab Session',
                })
              }
              aria-label="Zoom into community workshop photograph"
              className="inline-flex items-center gap-1.5 font-mono-hud text-[10px] tracking-[0.14em] uppercase text-[#B8BCC4] hover:text-[#2DD4BF] transition-colors cursor-pointer"
            >
              <Maximize2 size={12} />
              <span>Zoom [ + ]</span>
            </button>
          </div>
        </article>

        {/* Panel 2: [02 · WHAT WE DO] (40% / 30% / 30% Breakdown + Mission Pillars) */}
        <article className="shrink-0 w-full md:w-[560px] lg:w-[600px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/10 p-6 sm:p-7">
          <div>
            <h2 className="font-mono-hud text-xs tracking-[0.16em] uppercase text-[#E0532C] mb-5">
              [02 · WHAT WE DO]
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 border-b border-white/10">
              {config.activities.map((act) => (
                <div key={act.title}>
                  <div className="font-serif-display text-3xl sm:text-4xl text-[#F5F5F4] tabular-nums">
                    {act.metric}
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#F5F5F4]">
                    {act.title}
                  </div>
                  <p className="mt-1.5 text-xs text-[#9CA3AF] leading-relaxed">
                    {act.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.missionPillars.map((pillar) => (
                <div key={pillar.index} className="space-y-1">
                  <div className="font-mono-hud text-[10px] text-[#2DD4BF] tracking-[0.14em]">
                    {pillar.index} · {pillar.title.toUpperCase()}
                  </div>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 font-mono-hud text-[10px] tracking-[0.14em] text-[#8E929B] uppercase">
            “{config.club.tagline}”
          </div>
        </article>

        {/* Panel 3: [03 · DEPARTMENTS & BOARD] */}
        <article className="shrink-0 w-full md:w-[540px] lg:w-[580px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/10 p-6 sm:p-7">
          <div>
            <h2 className="font-mono-hud text-xs tracking-[0.16em] uppercase text-[#2DD4BF] mb-5">
              [03 · DEPARTMENTS &amp; BOARD]
            </h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {config.departments.map((dept) => (
                <div
                  key={dept.code}
                  className="bg-[#111214] border border-white/8 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-hud text-xs font-semibold text-[#F5F5F4]">
                      {dept.code}
                    </span>
                    <span className="font-mono-hud text-[10px] text-[#8E929B]">
                      {dept.members ?? '([Members])'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#D4D4D8]">
                    {dept.fullName}
                  </div>
                  <p className="mt-1 text-[11px] text-[#8E929B] leading-snug">
                    {dept.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#8E929B] uppercase mb-3">
              EXECUTIVE BOARD (CONFIG-DRIVEN)
            </div>
            <div className="grid grid-cols-3 gap-3">
              {config.officers.map((officer) => {
                const initials = officer.role
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={officer.role}
                    className="flex items-center gap-2.5 bg-[#111214] border border-white/8 p-2.5"
                  >
                    <div className="w-8 h-8 shrink-0 flex items-center justify-center bg-[#181A1F] border border-white/15 font-mono-hud text-[11px] text-[#2DD4BF]">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#F5F5F4] truncate">
                        {officer.name}
                      </div>
                      <div className="font-mono-hud text-[9px] text-[#8E929B] uppercase truncate">
                        {officer.role}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        {/* Panel 4: [FOCUS] Interactive Mathematical Simulation / Project Archive */}
        <article className="shrink-0 w-full md:w-[540px] lg:w-[580px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/10 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono-hud text-xs tracking-[0.16em] uppercase text-[#F5F5F4]">
              [FOCUS] PROJECT ARCHIVE
            </h2>
            <span className="font-mono-hud text-[10px] tracking-[0.14em] text-[#8E929B] uppercase">
              {tape.subtitle}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <FocusAlgorithmLab tape={tape} />
          </div>
        </article>

        {/* Panel 5: [NEXT TAPE] Footer Card */}
        {nextTape && (
          <article className="shrink-0 w-full md:w-[340px] md:h-[min(520px,100%)] flex flex-col justify-between bg-[#15171C] border border-white/15 p-6 sm:p-7">
            <div>
              <span className="font-mono-hud text-[11px] tracking-[0.18em] text-[#8E929B] uppercase">
                [NEXT TAPE]
              </span>
              <div className="mt-4 aspect-[4/3] w-full overflow-hidden bg-[#0B0C0E] border border-white/10">
                <img
                  src={nextTape.coverImage}
                  alt={nextTape.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 font-mono-hud text-[10px] tracking-[0.14em] text-[#E0532C] uppercase">
                TAPE {nextTape.catalogNo} · {nextTape.year}
              </div>
              <h3 className="mt-1 font-serif-display text-3xl text-[#F5F5F4]">
                {nextTape.title}
              </h3>
              <p className="mt-2 text-xs text-[#9CA3AF] leading-relaxed">
                {nextTape.summary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenTape(nextTape.slug)}
              className="mt-6 w-full inline-flex items-center justify-between px-4 py-3 bg-[#F5F5F4] text-[#111111] hover:bg-[#2DD4BF] font-mono-hud text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer"
            >
              <span>Load Next Tape</span>
              <ArrowRight size={15} />
            </button>
          </article>
        )}
      </div>

      {/* Full-Width - - - -> ||||||||||||| Dashed Tick Progress Bar Above Bottom HUD */}
      <div className="relative z-20 shrink-0 px-5 sm:px-9 md:px-11 pb-2 pt-1">
        <div className="flex items-center gap-4">
          <div
            aria-label={`Reading progress ${tickBar.percent}%`}
            className="flex-1 flex items-center justify-between gap-[2px] h-3.5 overflow-hidden select-none"
          >
            {tickBar.ticks.map((kind, idx) =>
              kind === 'filled' ? (
                <span
                  key={idx}
                  className="block w-[1.5px] h-3 bg-[#E5E7EB]/85 shrink-0"
                />
              ) : (
                <span
                  key={idx}
                  className="block w-[4px] h-[1px] bg-[#6B7280]/55 shrink-0"
                />
              )
            )}
          </div>
          <span className="font-mono-hud text-[10px] tracking-[0.14em] text-[#8E929B] uppercase whitespace-nowrap shrink-0 tabular-nums">
            [{tape.catalogNo}] · {tickBar.percent}%
          </span>
        </div>
      </div>

      {/* Click-to-Zoom Media Lightbox (arcmarumo.com case study zoom parity) */}
      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed archive photograph"
          onClick={() => setZoomedImage(null)}
          className="absolute inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-6 sm:p-10 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            aria-label="Close zoomed photograph"
            className="self-end mb-3 inline-flex items-center gap-1.5 font-mono-hud text-xs tracking-[0.16em] uppercase text-[#D4D4D8] hover:text-[#2DD4BF] cursor-pointer"
          >
            <span>Close</span>
            <X size={15} />
          </button>
          <img
            src={zoomedImage.src}
            alt={zoomedImage.caption}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[76%] object-contain border border-white/15 shadow-2xl"
          />
          <p className="mt-3 font-mono-hud text-[11px] tracking-[0.14em] text-[#9CA3AF] uppercase">
            {zoomedImage.caption}
          </p>
        </div>
      )}
    </section>
  );
};
