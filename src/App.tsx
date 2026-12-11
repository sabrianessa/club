import React, { useCallback, useEffect, useState } from 'react';
import fallbackConfigRaw from '../public/club-config.json';
import type { AppRoute, ClubConfig } from './types/orsc';
import {
  normalizeClubConfig,
  parseRoute,
  routeToPath,
  wrapIndex,
} from './utils/orscLogic';
import { ColdOpen } from './components/ColdOpen';
import { Preloader } from './components/Preloader';
import { CrtShell } from './components/CrtShell';
import { HomeCarousel } from './components/HomeCarousel';
import { ProfileView } from './components/ProfileView';
import { NewsWatchView } from './components/NewsWatchView';
import { CaseStudyView } from './components/CaseStudyView';
import { ContactSplitCard } from './components/ContactSplitCard';

type Stage = 'cold-open' | 'preloader' | 'ready';

function getInitialStage(): Stage {
  if (typeof window === 'undefined') return 'ready';
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  // Direct deep-link routes or ?autostart=1 skip the Cold Open cleanly
  if (autostart) return 'ready';
  if (path !== '/' && path !== '/home') return 'preloader';
  return 'cold-open';
}

export default function App() {
  const [config, setConfig] = useState<ClubConfig>(() =>
    normalizeClubConfig(fallbackConfigRaw as unknown as Partial<ClubConfig>)
  );
  const [stage, setStage] = useState<Stage>(() => getInitialStage());
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseRoute(window.location.pathname)
      : { name: 'home' }
  );
  const [activeTapeIndex, setActiveTapeIndex] = useState(0);

  // Runtime fetch of /club-config.json so officers can edit names/counts/recruitment without rebuilding
  useEffect(() => {
    let cancelled = false;
    fetch('/club-config.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json) {
          setConfig(normalizeClubConfig(json));
        }
      })
      .catch(() => {
        // Keep embedded normalized fallback config silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Browser back/forward synchronization
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const nextPath = routeToPath(nextRoute);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
  }, []);

  const openTape = useCallback(
    (slug: string) => {
      const idx = config.tapes.findIndex((t) => t.slug === slug);
      if (idx >= 0) setActiveTapeIndex(idx);
      navigate({ name: 'work', slug });
    },
    [config.tapes, navigate]
  );

  const handleColdOpenEnter = useCallback((memberHandle?: string) => {
    if (memberHandle && typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem('orsc_member_handle', memberHandle);
      } catch {
        // Ignore storage restrictions inside sandboxed iframes
      }
    }
    setStage('preloader');
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setStage('ready');
  }, []);

  const activeTape =
    config.tapes[wrapIndex(activeTapeIndex, config.tapes.length)] ??
    config.tapes[0];

  // Exact arcmarumo.com Bottom-Center metadata slot on Home route
  const homeBottomCenterSlot =
    route.name === 'home' && activeTape ? (
      <div className="flex flex-col items-center gap-0.5">
        <button
          type="button"
          onClick={() => openTape(activeTape.slug)}
          className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.16em] text-[#8E929B] hover:text-[#2DD4BF] uppercase transition-colors cursor-pointer"
        >
          {activeTape.shortTitle}
        </button>
        <button
          type="button"
          onClick={() => openTape(activeTape.slug)}
          className="font-mono-hud text-[11px] sm:text-xs tracking-[0.06em] text-[#F5F5F4] hover:text-[#2DD4BF] uppercase leading-snug line-clamp-2 max-w-md transition-colors cursor-pointer"
        >
          {activeTape.summary}
        </button>
        <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#8E929B] uppercase">
          {activeTape.tags.join(' • ')}
        </div>
      </div>
    ) : undefined;

  return (
    <div className="relative w-full h-full bg-black overflow-hidden">
      {/* Opening Cinematic Video-Game Title Screen & Sign-In / Join Intro */}
      {stage === 'cold-open' && (
        <ColdOpen onEnter={handleColdOpenEnter} config={config} />
      )}

      {/* Persistent CRT Shell Housing Preloader & All 4 arcmarumo.com Routes */}
      {stage !== 'cold-open' && (
        <CrtShell
          route={route}
          config={config}
          onNavigate={navigate}
          showHud={stage === 'ready'}
          bottomCenterSlot={stage === 'ready' ? homeBottomCenterSlot : undefined}
        >
          {stage === 'preloader' ? (
            <Preloader onComplete={handlePreloaderComplete} />
          ) : (
            <>
              {route.name === 'home' && (
                <HomeCarousel
                  tapes={config.tapes}
                  activeIndex={activeTapeIndex}
                  onActiveIndexChange={setActiveTapeIndex}
                  onOpenTape={openTape}
                />
              )}

              {route.name === 'profile' && <ProfileView config={config} />}

              {route.name === 'news-watch' && (
                <NewsWatchView config={config} onOpenTape={openTape} />
              )}

              {route.name === 'work' && (
                <CaseStudyView
                  slug={route.slug}
                  config={config}
                  onNavigateHome={() => navigate({ name: 'home' })}
                  onOpenTape={openTape}
                />
              )}

              {route.name === 'contact' && <ContactSplitCard config={config} />}
            </>
          )}
        </CrtShell>
      )}
    </div>
  );
}
