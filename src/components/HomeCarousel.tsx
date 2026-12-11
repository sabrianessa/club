import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { TapeProject } from '../types/orsc';
import {
  computeArcCardTransform,
  expDamp,
  shortestCircularOffset,
  wrapIndex,
} from '../utils/orscLogic';
import {
  createCompositeVHSTapeMesh,
  createVHSSpineTexture,
  detectSoftwareGl,
  paintVHSSleeveCanvas,
  scheduleAfterDraw,
} from '../utils/webgl';

interface HomeCarouselProps {
  tapes: TapeProject[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onOpenTape: (slug: string) => void;
}

type TapeTransitionPhase = 'idle' | 'pop' | 'cover';

/**
 * Route 1: Home (/) — Curved 3D Arc of Aged Archival ORSC Core Pillar VHS Tapes
 * - Shows ONLY the 5 core ORSC pillars (Overview, Projects, Workshops, Hackathons, Community)
 * - Authentic weathered cardboard grain, worn edges, & ribbed black plastic cassette top
 * - Reactive cassette pop-up + tactile [PLAY TAPE] button on center hover/focus
 * - Signature magnetic VHS tape-ribbon pop-out & full-screen cover transition on play
 */
export const HomeCarousel: React.FC<HomeCarouselProps> = ({
  tapes,
  activeIndex,
  onActiveIndexChange,
  onOpenTape,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cursorHint, setCursorHint] = useState<{
    visible: boolean;
    x: number;
    y: number;
    label: string;
  }>({ visible: false, x: 0, y: 0, label: '[SCROLL/DRAG]' });

  const [centerHovered, setCenterHovered] = useState(false);
  const [playingTape, setPlayingTape] = useState<TapeProject | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<TapeTransitionPhase>('idle');

  const callbacksRef = useRef({ onActiveIndexChange, onOpenTape });
  callbacksRef.current = { onActiveIndexChange, onOpenTape };

  const tapesRef = useRef(tapes);
  tapesRef.current = tapes;

  const isTransitioningRef = useRef(false);
  const transitionTimersRef = useRef<number[]>([]);
  const buttonHoverRef = useRef(false);

  // Imperative bridge so buttons & keyboard can step or trigger tape play cleanly
  const stepCarouselRef = useRef<(delta: number) => void>(() => {});
  const triggerPlayRef = useRef<(tape?: TapeProject) => void>(() => {});

  const startMagneticTapeTransition = useCallback((tape: TapeProject) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPlayingTape(tape);
    setCursorHint((prev) => ({ ...prev, visible: false }));

    if (reducedMotion) {
      setTransitionPhase('cover');
      const t = window.setTimeout(() => {
        callbacksRef.current.onOpenTape(tape.slug);
      }, 110);
      transitionTimersRef.current.push(t);
      return;
    }

    // Phase 1: Dark magnetic tape band pops vertically out of the centered VHS sleeve
    setTransitionPhase('pop');

    // Phase 2: Magnetic tape smoothly expands horizontally to cover 100% of the CRT screen
    const tCover = window.setTimeout(() => {
      setTransitionPhase('cover');
    }, 210);

    // Phase 3: Seamless hand-off to target pillar page while screen is fully covered
    const tNav = window.setTimeout(() => {
      callbacksRef.current.onOpenTape(tape.slug);
    }, 590);

    transitionTimersRef.current.push(tCover, tNav);
  }, []);

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach((id) => clearTimeout(id));
      transitionTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || tapesRef.current.length === 0) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const itemList = tapesRef.current;
    const count = itemList.length;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.14, width < 768 ? 10.6 : 8.45);
    camera.lookAt(0, -0.02, 0);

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

    // Studio environment map for subtle PBR specular highlights across worn cardboard & plastic shell
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.48;
    pmrem.dispose();

    // Sculpted 3-point raking light rig so cardboard fiber bump & worn edges read physically
    const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.72);
    keyLight.position.set(3.8, 5.6, 5.4);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0b0c10, 0.44);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.92);
    rimLight.position.set(-5.2, 2.8, -3.8);
    scene.add(rimLight);

    const warmGlow = new THREE.PointLight(0xe0532c, 0.88, 12);
    warmGlow.position.set(0, -1.7, 2.6);
    scene.add(warmGlow);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    const tapeEntries: Array<{
      index: number;
      tape: TapeProject;
      group: THREE.Group;
      hitProxy: THREE.Mesh;
      frontMaterial: THREE.MeshStandardMaterial;
      cassetteTop: THREE.Group;
      frontTexture: THREE.CanvasTexture;
      spineTexture: THREE.CanvasTexture;
    }> = [];

    const hitProxies: THREE.Mesh[] = [];
    const disposableTextures: THREE.Texture[] = [envTex];
    const loadedImages: HTMLImageElement[] = [];

    itemList.forEach((tape, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 960;
      paintVHSSleeveCanvas(canvas, tape, null);

      const frontTex = new THREE.CanvasTexture(canvas);
      frontTex.colorSpace = THREE.SRGBColorSpace;
      frontTex.anisotropy = maxAniso;
      disposableTextures.push(frontTex);

      const spineTex = createVHSSpineTexture(
        `${tape.shortTitle} · ORSC`,
        tape.accent,
        maxAniso
      );
      disposableTextures.push(spineTex);

      const built = createCompositeVHSTapeMesh(frontTex, spineTex, null, tape.accent);
      built.hitProxy.userData = { tapeIndex: idx, slug: tape.slug };
      carouselGroup.add(built.group);
      hitProxies.push(built.hitProxy);

      tapeEntries.push({
        index: idx,
        tape,
        group: built.group,
        hitProxy: built.hitProxy,
        frontMaterial: built.frontMaterial,
        cassetteTop: built.cassetteTop,
        frontTexture: frontTex,
        spineTexture: spineTex,
      });

      const img = new Image();
      img.crossOrigin = 'anonymous';
      const applyCover = () => {
        if (img.naturalWidth > 0) {
          paintVHSSleeveCanvas(canvas, tape, img);
          frontTex.needsUpdate = true;
        }
      };
      img.onload = applyCover;
      img.src = tape.coverImage;
      if (img.complete && img.naturalWidth > 0) {
        applyCover();
      }
      loadedImages.push(img);
    });

    const state = {
      targetFloat: activeIndex,
      currentFloat: activeIndex,
      reportedIndex: wrapIndex(activeIndex, count),
      pointerX: 0,
      pointerY: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartFloat: activeIndex,
      dragMoved: false,
      hoveredIndex: -1,
      ejectingIndex: -1,
    };

    const snapTween = { tween: null as gsap.core.Tween | null };
    let wheelSnapTimer = 0;

    const snapToNearest = () => {
      if (isTransitioningRef.current) return;
      const nearest = Math.round(state.targetFloat);
      if (snapTween.tween) snapTween.tween.kill();
      if (reducedMotion) {
        state.targetFloat = nearest;
        state.currentFloat = nearest;
      } else {
        snapTween.tween = gsap.to(state, {
          targetFloat: nearest,
          duration: 0.65,
          ease: 'power3.out',
        });
      }
      const wrapped = wrapIndex(nearest, count);
      if (wrapped !== state.reportedIndex) {
        state.reportedIndex = wrapped;
        callbacksRef.current.onActiveIndexChange(wrapped);
      }
    };

    const stepBy = (delta: number) => {
      if (isTransitioningRef.current) return;
      const next = Math.round(state.targetFloat) + delta;
      if (snapTween.tween) snapTween.tween.kill();
      if (reducedMotion) {
        state.targetFloat = next;
        state.currentFloat = next;
      } else {
        snapTween.tween = gsap.to(state, {
          targetFloat: next,
          duration: 0.65,
          ease: 'power3.out',
        });
      }
      const wrapped = wrapIndex(next, count);
      if (wrapped !== state.reportedIndex) {
        state.reportedIndex = wrapped;
        callbacksRef.current.onActiveIndexChange(wrapped);
      }
    };

    const triggerPlay = (explicitTape?: TapeProject) => {
      if (isTransitioningRef.current) return;
      const idx = explicitTape
        ? itemList.findIndex((t) => t.slug === explicitTape.slug)
        : wrapIndex(Math.round(state.targetFloat), count);
      const resolvedIdx = idx >= 0 ? idx : wrapIndex(Math.round(state.targetFloat), count);
      const tape = explicitTape ?? itemList[resolvedIdx];
      if (!tape) return;
      state.ejectingIndex = resolvedIdx;
      startMagneticTapeTransition(tape);
    };

    stepCarouselRef.current = stepBy;
    triggerPlayRef.current = triggerPlay;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const _tint = new THREE.Color();

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isTransitioningRef.current) return;
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartFloat = state.targetFloat;
      state.dragMoved = false;
      if (snapTween.tween) snapTween.tween.kill();
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (isTransitioningRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      state.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      state.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (state.isDragging) {
        const dx = e.clientX - state.dragStartX;
        if (Math.abs(dx) > 6) state.dragMoved = true;
        state.targetFloat = state.dragStartFloat - dx / 260;
        const nearest = wrapIndex(Math.round(state.targetFloat), count);
        if (nearest !== state.reportedIndex) {
          state.reportedIndex = nearest;
          callbacksRef.current.onActiveIndexChange(nearest);
        }
        return;
      }

      const now = performance.now();
      if (now - lastHoverCheck > 40) {
        lastHoverCheck = now;
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitProxies, false);
        const hitIdx = hits.length > 0 ? (hits[0].object.userData.tapeIndex as number) : -1;
        state.hoveredIndex = hitIdx;

        const isCenterHovered = hitIdx === state.reportedIndex;
        setCenterHovered(isCenterHovered);
        setCursorHint({
          visible: true,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          label: isCenterHovered ? '[PLAY TAPE]' : '[SCROLL/DRAG]',
        });
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!state.isDragging) return;
      state.isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);

      if (isTransitioningRef.current) return;

      if (!state.dragMoved) {
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hitProxies, false);
        if (hits.length > 0) {
          const clickedIndex = hits[0].object.userData.tapeIndex as number;
          const offset = shortestCircularOffset(clickedIndex, state.targetFloat, count);
          if (Math.abs(offset) < 0.35) {
            triggerPlay(itemList[clickedIndex]);
          } else {
            stepBy(Math.round(offset));
          }
          return;
        }
      }
      snapToNearest();
    };

    const onPointerLeave = () => {
      state.hoveredIndex = -1;
      setCenterHovered(false);
      setCursorHint((prev) => ({ ...prev, visible: false }));
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (isTransitioningRef.current) return;
      if (snapTween.tween) snapTween.tween.kill();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      state.targetFloat += delta * 0.0022;
      const nearest = wrapIndex(Math.round(state.targetFloat), count);
      if (nearest !== state.reportedIndex) {
        state.reportedIndex = nearest;
        callbacksRef.current.onActiveIndexChange(nearest);
      }
      clearTimeout(wheelSnapTimer);
      wheelSnapTimer = window.setTimeout(snapToNearest, 140);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTransitioningRef.current) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === 'Enter') {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        if (tag !== 'button' && tag !== 'a' && tag !== 'input') {
          e.preventDefault();
          triggerPlay();
        }
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 10.6 : 8.45;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointerleave', onPointerLeave);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    let disposed = false;
    let frameHandle = 0;
    let lastTime = performance.now();

    const REST_CASSETTE_Y = 3.04 * 0.5 - 0.16;

    const renderFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now * 0.001;

      state.currentFloat = reducedMotion
        ? state.targetFloat
        : expDamp(state.currentFloat, state.targetFloat, 8, dt);

      const targetCamX = state.pointerX * 0.2;
      const targetCamY = 0.14 - state.pointerY * 0.12;
      camera.position.x = expDamp(camera.position.x, targetCamX, 5, dt);
      camera.position.y = expDamp(camera.position.y, targetCamY, 5, dt);
      camera.lookAt(0, -0.02, 0);

      for (let i = 0; i < tapeEntries.length; i++) {
        const entry = tapeEntries[i];
        const rel = shortestCircularOffset(entry.index, state.currentFloat, count);
        const arc = computeArcCardTransform(rel);
        const isCenter = Math.abs(rel) < 0.35;
        const isEjecting = state.ejectingIndex === entry.index;
        const isFocusedCenter =
          isCenter && (entry.index === state.hoveredIndex || buttonHoverRef.current || isEjecting);

        const hoverLiftZ = isEjecting ? 0.52 : isFocusedCenter ? 0.24 : 0;
        const hoverLiftY = isEjecting ? 0.16 : isFocusedCenter ? 0.08 : 0;

        entry.group.visible = arc.visible;
        entry.group.position.set(
          arc.x,
          arc.y + hoverLiftY + (isCenter && !reducedMotion && !isEjecting ? Math.sin(elapsed * 1.4) * 0.03 : 0),
          arc.z + hoverLiftZ
        );
        entry.group.rotation.set(
          isCenter ? (isEjecting ? -0.06 : state.pointerY * 0.045) : 0.03,
          arc.rotY + (isCenter && !isEjecting ? state.pointerX * 0.085 : 0),
          arc.rotZ
        );
        entry.group.scale.setScalar(arc.scale * (isEjecting ? 1.06 : 1));

        // Authentic ribbed black plastic VHS cassette pops noticeably upward when centered/hovered,
        // and ejects high out of the weathered cardboard sleeve when clicked!
        let cassettePop = 0;
        if (isEjecting) {
          cassettePop = 0.92;
        } else if (isFocusedCenter) {
          cassettePop = 0.36;
        } else if (isCenter) {
          cassettePop = 0.15;
        }

        entry.cassetteTop.position.y = expDamp(
          entry.cassetteTop.position.y,
          REST_CASSETTE_Y + cassettePop,
          isEjecting ? 12 : 9,
          dt
        );

        _tint.setScalar(isFocusedCenter ? 1.04 : arc.brightness);
        entry.frontMaterial.color.copy(_tint);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, renderFrame, (id) => {
          frameHandle = id;
        });
      } else {
        frameHandle = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameHandle);
      clearTimeout(frameHandle);
      clearTimeout(wheelSnapTimer);
      if (snapTween.tween) snapTween.tween.kill();

      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);
      canvasEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);

      loadedImages.forEach((im) => {
        im.onload = null;
      });
      disposableTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [startMagneticTapeTransition]);

  const currentTape = tapes[wrapIndex(activeIndex, tapes.length)] ?? tapes[0];

  return (
    <section
      aria-label="ORSC Core Archive Carousel"
      data-testid="home-carousel"
      data-active-slug={currentTape?.slug ?? ''}
      data-transition-phase={transitionPhase}
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* Dedicated Isolated WebGL Container (No backdrop-filter overlays on top!) */}
      <div
        ref={mountRef}
        data-testid="vhs-webgl-canvas"
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Custom Floating [SCROLL/DRAG] / [PLAY TAPE] Cursor Cue (Desktop Hover) */}
      {cursorHint.visible && transitionPhase === 'idle' && (
        <div
          aria-hidden="true"
          className={`pointer-events-none hidden md:flex items-center gap-1.5 absolute z-20 font-mono-hud text-[10px] tracking-[0.18em] uppercase px-2.5 py-1 border transition-colors duration-150 ${
            centerHovered
              ? 'text-[#111214] bg-[#F5F5F4] border-[#F5F5F4]'
              : 'text-[#F5F5F4] bg-[#111214]/90 border-white/20'
          }`}
          style={{
            transform: `translate3d(${cursorHint.x + 16}px, ${cursorHint.y + 14}px, 0)`,
            left: 0,
            top: 0,
          }}
        >
          {cursorHint.label}
        </div>
      )}

      {/* Reactive Pop-Up [PLAY TAPE] Hardware Action Cue anchored cleanly below center VHS (Desktop) */}
      {currentTape && transitionPhase === 'idle' && (
        <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex-col items-center">
          <button
            type="button"
            data-testid="play-tape-button"
            onClick={() => triggerPlayRef.current(currentTape)}
            onMouseEnter={() => {
              buttonHoverRef.current = true;
              setCenterHovered(true);
            }}
            onMouseLeave={() => {
              buttonHoverRef.current = false;
              setCenterHovered(false);
            }}
            onFocus={() => {
              buttonHoverRef.current = true;
              setCenterHovered(true);
            }}
            onBlur={() => {
              buttonHoverRef.current = false;
              setCenterHovered(false);
            }}
            aria-label={`Play tape ${currentTape.title}`}
            className="group relative flex items-center gap-2.5 font-mono-hud text-[11px] tracking-[0.22em] uppercase px-4 py-2 border transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
            style={{
              backgroundColor: centerHovered ? '#F5F5F4' : 'rgba(17, 18, 20, 0.92)',
              color: centerHovered ? '#111214' : '#F5F5F4',
              borderColor: centerHovered ? '#F5F5F4' : 'rgba(255,255,255,0.22)',
              transform: centerHovered
                ? 'translate3d(0, -8px, 0) scale(1.04)'
                : 'translate3d(0, 0, 0) scale(1)',
              boxShadow: centerHovered
                ? `0 10px 28px -8px ${currentTape.accent}80`
                : '0 6px 16px rgba(0,0,0,0.45)',
            }}
          >
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
              style={{ backgroundColor: currentTape.accent }}
            />
            <Play size={11} className="fill-current" />
            <span>[PLAY TAPE]</span>
            <span className="opacity-55 text-[10px] tracking-[0.14em]">
              {currentTape.catalogNo}
            </span>
          </button>
        </div>
      )}

      {/* Subtle Accessible Left/Right Carousel Controls */}
      <div className="pointer-events-none absolute inset-x-4 sm:inset-x-8 top-1/2 -translate-y-1/2 z-20 flex items-center justify-between">
        <button
          type="button"
          onClick={() => stepCarouselRef.current(-1)}
          aria-label="Previous VHS tape"
          className="pointer-events-auto w-10 h-10 flex items-center justify-center text-[#8E929B] hover:text-[#F5F5F4] bg-[#111214]/75 hover:bg-[#181A1F] border border-white/12 rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => stepCarouselRef.current(1)}
          aria-label="Next VHS tape"
          className="pointer-events-auto w-10 h-10 flex items-center justify-center text-[#8E929B] hover:text-[#F5F5F4] bg-[#111214]/75 hover:bg-[#181A1F] border border-white/12 rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Mobile Bottom Metadata & Play Tape Button (visible < md where Bottom-Center HUD hides) */}
      {currentTape && transitionPhase === 'idle' && (
        <div className="md:hidden absolute bottom-2 inset-x-4 z-20 flex flex-col items-center text-center gap-1.5 bg-[#111111]/92 py-2.5 px-3 border border-white/12 rounded-sm">
          <span className="font-mono-hud text-[10px] tracking-[0.16em] text-[#8E929B] uppercase">
            {currentTape.shortTitle} · {currentTape.catalogNo}
          </span>
          <p className="font-mono-hud text-[11px] tracking-[0.06em] text-[#F5F5F4] uppercase line-clamp-2">
            {currentTape.summary}
          </p>
          <button
            type="button"
            onClick={() => triggerPlayRef.current(currentTape)}
            className="mt-1 inline-flex items-center gap-2 font-mono-hud text-[10px] tracking-[0.2em] uppercase text-[#111111] bg-[#F5F5F4] px-3.5 py-1.5 rounded-sm cursor-pointer"
          >
            <Play size={10} className="fill-current" />
            <span>[PLAY TAPE] {currentTape.title}</span>
          </button>
        </div>
      )}

      {/* Signature Magnetic VHS Tape-Pop & Full-Screen Cover Transition Overlay */}
      {playingTape && transitionPhase !== 'idle' && (
        <div
          aria-live="polite"
          data-testid="tape-transition-overlay"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
        >
          {/* Magnetic oxide VHS ribbon emerging vertically from center tape -> expanding across full CRT */}
          <div
            className="relative flex flex-col items-center justify-center overflow-hidden"
            style={{
              width: '100%',
              height: '100%',
              background:
                'linear-gradient(180deg, #090A0D 0%, #14161D 32%, #0D0F14 52%, #181B23 74%, #090A0D 100%)',
              transform:
                transitionPhase === 'pop'
                  ? 'scaleX(0.19) scaleY(0.86) translateY(-2%)'
                  : 'scaleX(1) scaleY(1) translateY(0%)',
              opacity: transitionPhase === 'pop' ? 0.96 : 1,
              borderLeft:
                transitionPhase === 'pop'
                  ? `2px solid ${playingTape.accent}`
                  : '0px solid transparent',
              borderRight:
                transitionPhase === 'pop'
                  ? `2px solid ${playingTape.accent}`
                  : '0px solid transparent',
              boxShadow:
                transitionPhase === 'pop'
                  ? `0 0 60px rgba(0,0,0,0.9), 0 0 28px ${playingTape.accent}35`
                  : 'none',
              transition:
                transitionPhase === 'pop'
                  ? 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease-out'
                  : 'transform 360ms cubic-bezier(0.76, 0, 0.24, 1)',
            }}
          >
            {/* Subtle horizontal magnetic oxide sheen & analog tracking line */}
            <div
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] opacity-65"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${playingTape.accent} 50%, transparent 100%)`,
              }}
            />

            {/* Archival Tape Loading Readout visible once ribbon covers screen */}
            <div
              className="relative z-10 flex flex-col items-center gap-3 text-center px-6 transition-opacity duration-200"
              style={{ opacity: transitionPhase === 'cover' ? 1 : 0 }}
            >
              <span className="font-mono-hud text-[11px] tracking-[0.26em] uppercase text-[#8E929B]">
                PLAY ► // {playingTape.catalogNo}
              </span>
              <h2 className="font-serif-display text-3xl sm:text-5xl tracking-tight text-[#F5F5F4]">
                {playingTape.title}
              </h2>
              <span
                className="mt-1 h-[2px] w-24"
                style={{ backgroundColor: playingTape.accent }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
