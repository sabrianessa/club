import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ClubConfig } from '../types/orsc';
import { expDamp, getMailtoHref } from '../utils/orscLogic';
import {
  createCompositeVHSTapeMesh,
  createVHSBackCoverTexture,
  createVHSSpineTexture,
  detectSoftwareGl,
  paintVHSSleeveCanvas,
  scheduleAfterDraw,
} from '../utils/webgl';

interface ProfileViewProps {
  config: ClubConfig;
}

/**
 * Route 2: Profile (/profile) — Reactive Non-Blocking 3D VHS Choreography
 * - Top-center VHS thumbnail cleanly above the centered off-white editorial serif bio
 * - As you scroll down OR click "Inspect 3D Tape ↻", the 3D VHS smoothly glides into a
 *   dedicated LEFT stage lane (showing the aged "ORSC · Home Video" spine + "Now Playing"
 *   back cover with teal status sticker) while the typography dynamically reacts and shifts
 *   smoothly into the open RIGHT reading lane so the 3D VHS NEVER blocks or covers any writing.
 */
export const ProfileView: React.FC<ProfileViewProps> = ({ config }) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const vhsCanvasMountRef = useRef<HTMLDivElement | null>(null);

  const [scrollDepth, setScrollDepth] = useState(0); // 0 = top thumbnail, 1 = zoomed left-stage 3D VHS
  const [tapePulled, setTapePulled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  const scrollTargetRef = useRef(0);
  const pulledRef = useRef(false);
  pulledRef.current = tapePulled;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Infinite vertical scroll loop + smooth reactive depth curve
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const handleScroll = () => {
      const singleBlockH = blockRef.current?.offsetHeight ?? 920;
      if (singleBlockH <= 0) return;

      // Seamless infinite loop across the triplicated blocks
      if (el.scrollTop >= singleBlockH * 2) {
        el.scrollTop -= singleBlockH;
      }

      const cyclePos = (el.scrollTop % singleBlockH) / singleBlockH;
      // Smoothly engages as user begins scrolling and holds cleanly while reading lists
      const wave = Math.sin(Math.min(1, cyclePos) * Math.PI);
      const depth = Math.min(1, Math.max(0, wave * 1.45));
      scrollTargetRef.current = depth;
      setScrollDepth(depth);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  // Dedicated 3D VHS Box WebGL Stage
  useEffect(() => {
    const container = vhsCanvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.48;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xfff0d6, 1.72);
    keyLight.position.set(4.2, 5.4, 5.8);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0b0c10, 0.48);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.95);
    rimLight.position.set(-4.5, -1, 3.2);
    scene.add(rimLight);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const frontCanvas = document.createElement('canvas');
    frontCanvas.width = 640;
    frontCanvas.height = 960;

    const profileTape = config.tapes[0] ?? config.tapes[config.tapes.length - 1];
    if (profileTape) {
      paintVHSSleeveCanvas(frontCanvas, profileTape, null);
    }
    const frontTex = new THREE.CanvasTexture(frontCanvas);
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = maxAniso;

    if (profileTape) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const applyCover = () => {
        if (img.naturalWidth > 0) {
          paintVHSSleeveCanvas(frontCanvas, profileTape, img);
          frontTex.needsUpdate = true;
        }
      };
      img.onload = applyCover;
      img.src = profileTape.coverImage;
      if (img.complete && img.naturalWidth > 0) {
        applyCover();
      }
    }

    const spineTex = createVHSSpineTexture('ORSC · Home Video', '#E0532C', maxAniso);
    const backTex = createVHSBackCoverTexture(config, maxAniso);

    const vhs = createCompositeVHSTapeMesh(frontTex, spineTex, backTex, '#2DD4BF');
    scene.add(vhs.group);

    let disposed = false;
    let frameHandle = 0;
    let lastTime = performance.now();
    let currentDepth = 0;
    let currentPull = 0;

    const REST_CASSETTE_Y = 3.04 * 0.5 - 0.16;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now * 0.001;

      const targetDepth = pulledRef.current ? 1 : scrollTargetRef.current;
      currentDepth = reducedMotion
        ? targetDepth
        : expDamp(currentDepth, targetDepth, 7, dt);
      currentPull = reducedMotion
        ? pulledRef.current
          ? 1
          : 0
        : expDamp(currentPull, pulledRef.current ? 1 : 0, 8, dt);

      const viewW = container.clientWidth || 1200;
      const isCompact = viewW < 768;

      const posZ = -0.35 + currentDepth * (isCompact ? 0.45 : 1.15);
      const dist = camera.position.z - posZ;
      const visHalfH = dist * Math.tan((camera.fov * Math.PI) / 360);
      const visHalfW = visHalfH * camera.aspect;

      if (isCompact) {
        // Mobile: dock cleanly in upper-right corner so text column below stays 100% unobstructed
        const s = 0.21 + (0.34 - 0.21) * currentDepth;
        const posX = visHalfW * 0.56 * currentDepth;
        const posY = visHalfH * 0.72 - currentDepth * 0.12;
        vhs.group.position.set(posX, posY, posZ);
        vhs.group.scale.setScalar(s);
      } else {
        // Desktop: glide smoothly from centered top thumbnail -> dedicated LEFT stage lane (~19% from left)
        // Guarantees ~10% clear breathing room before the reactive RIGHT reading lane!
        const baseScale = 0.23;
        const zoomedScale = Math.min(0.88, Math.max(0.68, visHalfW * 0.24));
        const s = baseScale + (zoomedScale - baseScale) * currentDepth;

        const startY = visHalfH * 0.76;
        const endY = -0.02;
        const posY = startY + (endY - startY) * currentDepth;
        const posX = -visHalfW * 0.62 * currentDepth;

        vhs.group.position.set(posX, posY, posZ);
        vhs.group.scale.setScalar(s);
      }

      // Rotate smoothly from front cover -> dramatic 3/4 view showing ORSC spine + Now Playing back cover
      const rotY =
        currentDepth * (Math.PI * 0.82) +
        (!reducedMotion ? Math.sin(elapsed * 0.85) * 0.055 * currentDepth : 0);
      const rotZ = currentDepth * 0.08;
      const rotX = currentDepth * -0.06;
      vhs.group.rotation.set(rotX, rotY, rotZ);

      // Pop vintage ribbed black plastic VHS cassette top out when inspected or scrolled deep
      const cassetteLift = Math.max(currentPull * 0.38, currentDepth * 0.16);
      vhs.cassetteTop.position.y = REST_CASSETTE_Y + cassetteLift;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          frameHandle = id;
        });
      } else {
        frameHandle = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameHandle);
      clearTimeout(frameHandle);
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      frontTex.dispose();
      spineTex.dispose();
      backTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config]);

  const mailtoHref = getMailtoHref(config.club.email);
  // Active focus unifies scroll motion & manual inspect toggle so typography ALWAYS yields to the 3D VHS!
  const activeFocus = tapePulled ? 1 : scrollDepth;

  const renderProfileBlock = (blockIndex: number) => {
    // On desktop, smoothly clear the left 38% stage lane for the rotating 3D VHS box
    // and give each section a subtle kinetic horizontal reaction without EVER obscuring text.
    const reactivePadLeft = isDesktop ? `${(activeFocus * 38).toFixed(2)}%` : '0%';
    const bioShiftX = isDesktop ? activeFocus * 12 : 0;
    const row1ShiftX = isDesktop ? activeFocus * 18 : 0;
    const row2ShiftX = isDesktop ? activeFocus * 10 : 0;

    return (
      <div
        key={blockIndex}
        ref={blockIndex === 0 ? blockRef : undefined}
        aria-hidden={blockIndex > 0 ? true : undefined}
        className="w-full max-w-[1340px] mx-auto px-6 sm:px-10 md:px-12 pt-36 sm:pt-44 pb-24 transition-[padding] duration-300 ease-out"
        style={{
          paddingLeft: isDesktop ? `calc(3rem + ${reactivePadLeft})` : undefined,
        }}
      >
        <div className="max-w-3xl mx-auto">
          {/* Editorial Serif Bio — reacts fluidly rightward around the 3D VHS */}
          <p
            className="font-serif-display text-2xl sm:text-4xl md:text-[40px] leading-[1.24] tracking-[-0.01em] text-[#F5F5F4] text-balance transition-all duration-300 ease-out"
            style={{
              textAlign: isDesktop && activeFocus > 0.35 ? 'left' : 'center',
              transform: `translate3d(${bioShiftX.toFixed(1)}px, 0, 0)`,
            }}
          >
            {config.club.bio}
          </p>

          {/* Sub-stats row from club-config.json */}
          <div
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 font-mono-hud text-[11px] uppercase tracking-[0.14em] text-[#8E929B] transition-all duration-300 ease-out"
            style={{
              justifyContent: isDesktop && activeFocus > 0.35 ? 'flex-start' : 'center',
              transform: `translate3d(${(bioShiftX * 0.85).toFixed(1)}px, 0, 0)`,
            }}
          >
            {config.stats.map((st, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-[#F5F5F4]">{st.value}</span>
                <span>{st.label}</span>
              </div>
            ))}
          </div>

          {/* Hairline Divider */}
          <div className="my-12 sm:my-14 h-px w-full bg-white/14" />

          {/* Two-Column Bracketed Monospace Lists Row 1: [DEPARTMENTS] & [ACHIEVEMENTS] */}
          <div
            className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${row1ShiftX.toFixed(1)}px, 0, 0)`,
            }}
          >
            <div>
              <h2 className="font-mono-hud text-xs tracking-[0.18em] uppercase text-[#8E929B] mb-5">
                [DEPARTMENTS]
              </h2>
              <ul className="space-y-3.5 font-mono-hud text-xs sm:text-[13px] tracking-[0.06em]">
                {config.departments.map((dept) => (
                  <li
                    key={dept.code}
                    className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-2.5"
                  >
                    <div>
                      <span className="text-[#F5F5F4] font-semibold mr-2.5">
                        {dept.code}
                      </span>
                      <span className="text-[#C7CBD4]">{dept.fullName}</span>
                    </div>
                    <span className="text-[#8E929B] shrink-0">
                      {dept.members ?? '([Members])'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono-hud text-xs tracking-[0.18em] uppercase text-[#8E929B] mb-5">
                [ACHIEVEMENTS]
              </h2>
              <ul className="space-y-3.5 font-mono-hud text-xs sm:text-[13px] tracking-[0.06em] uppercase text-[#F0F1F3]">
                {config.achievements.map((ach, idx) => (
                  <li
                    key={idx}
                    className="border-b border-white/10 pb-2.5 leading-relaxed"
                  >
                    {ach}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Two-Column Bracketed Monospace Lists Row 2: [HISTORY] & [SOCIALS] */}
          <div
            className="mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${row2ShiftX.toFixed(1)}px, 0, 0)`,
            }}
          >
            <div>
              <h2 className="font-mono-hud text-xs tracking-[0.18em] uppercase text-[#8E929B] mb-5">
                [HISTORY]
              </h2>
              <ul className="space-y-3.5 font-mono-hud text-xs sm:text-[13px] tracking-[0.04em]">
                {config.history.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="text-[#F5F5F4] whitespace-nowrap">
                      {item.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex-1 border-b border-dashed border-white/20"
                    />
                    <span className="text-[#8E929B] whitespace-nowrap tabular-nums">
                      {item.period}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono-hud text-xs tracking-[0.18em] uppercase text-[#8E929B] mb-5">
                [SOCIALS]
              </h2>
              <ul className="space-y-3.5 font-mono-hud text-xs sm:text-[13px] tracking-[0.08em] uppercase">
                {config.club.socials.map((soc) => (
                  <li key={soc.label} className="border-b border-white/10 pb-2.5">
                    <a
                      href={soc.url.startsWith('[') ? '#' : soc.url}
                      target={soc.url.startsWith('http') ? '_blank' : undefined}
                      rel={soc.url.startsWith('http') ? 'noreferrer' : undefined}
                      className="inline-flex items-center gap-2 text-[#F5F5F4] hover:text-[#2DD4BF] transition-colors"
                    >
                      <span>{soc.label}</span>
                      <span className="text-[#8E929B]">[ ← ]</span>
                    </a>
                  </li>
                ))}
                <li className="border-b border-white/10 pb-2.5">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 text-[#F5F5F4] hover:text-[#2DD4BF] transition-colors"
                  >
                    <span>Email</span>
                    <span className="text-[#8E929B]">[ ← ]</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="ORSC Profile"
      data-testid="profile-view"
      data-vhs-zoom={activeFocus.toFixed(2)}
      className="relative w-full h-full overflow-hidden"
    >
      {/* Scrollable Infinite Vertical Loop Typography Layer — always unobstructed */}
      <div
        ref={scrollContainerRef}
        data-testid="profile-scroll-container"
        className="crt-scroll relative z-20 w-full h-full overflow-y-auto"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 9%, black 91%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 9%, black 91%, transparent 100%)',
        }}
      >
        {renderProfileBlock(0)}
        {renderProfileBlock(1)}
        {renderProfileBlock(2)}
      </div>

      {/* Dedicated 3D VHS Box WebGL Layer — glides into clear LEFT lane on desktop */}
      <div
        ref={vhsCanvasMountRef}
        data-testid="profile-vhs-canvas"
        className="pointer-events-none absolute inset-0 z-10 w-full h-full"
      />

      {/* Interactive VHS Inspect / Flip Control */}
      <div className="absolute bottom-4 right-6 sm:right-10 z-30">
        <button
          type="button"
          onClick={() => setTapePulled((v) => !v)}
          className="font-mono-hud text-[10px] sm:text-[11px] tracking-[0.16em] uppercase px-3 py-1.5 bg-[#111214]/92 hover:bg-[#181A1F] text-[#F5F5F4] border border-white/20 rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
        >
          {tapePulled ? 'Return Tape ↑' : 'Inspect 3D Tape ↻'}
        </button>
      </div>
    </section>
  );
};
