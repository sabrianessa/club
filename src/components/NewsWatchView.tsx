import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowUpRight, X } from 'lucide-react';
import type { ClubConfig, NewsItem } from '../types/orsc';
import {
  createNewsWatchRibbonTexture,
  detectSoftwareGl,
  paintNewsCard3DCanvas,
  scheduleAfterDraw,
} from '../utils/webgl';

interface NewsWatchViewProps {
  config: ClubConfig;
  onOpenTape: (slug: string) => void;
}

const MAT_TINTS = ['#DCE3EA', '#E6E1F0', '#EAE6DF', '#D6E4E2', '#E5E7EB'];

/**
 * Route 3: News Watch (/news-watch) — Exact arcmarumo.com / ref-arc-newswatch2.png
 * - Full-viewport Three.js 3D wireframe globe in center
 * - TRUE 3D open-ended equatorial cylinder wrapping "NEWS WATCH" around the globe
 *   (mirrored back side visible through the wireframe sphere!)
 * - 10 TRUE 3D perspective-tilted framed preview cards orbiting around the globe in 3D space,
 *   passing in front of and behind the sphere with pointer raycast click inspection
 * - Continuous horizontal marquee ticker between two thin gray rules above Bottom HUD
 */
export const NewsWatchView: React.FC<NewsWatchViewProps> = ({
  config,
  onOpenTape,
}) => {
  const globeMountRef = useRef<HTMLDivElement | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const newsItems = config.newsItems;
  const newsRef = useRef(newsItems);
  newsRef.current = newsItems;

  useEffect(() => {
    const container = globeMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.12, width < 768 ? 10.4 : 7.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // 1. Center 3D Wireframe Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const radius = 2.02;

    // Fine Longitude & Latitude Wireframe Grid (matching ref-arc-newswatch2.png)
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xd4d4d8,
      transparent: true,
      opacity: 0.28,
    });

    const latSteps = [-70, -52, -35, -18, 0, 18, 35, 52, 70];
    latSteps.forEach((deg) => {
      const phi = THREE.MathUtils.degToRad(90 - deg);
      const r = radius * Math.sin(phi);
      const y = radius * Math.cos(phi);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
      }
      globeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    });

    for (let m = 0; m < 18; m++) {
      const lon = (m / 18) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 48; i++) {
        const phi = (i / 48) * Math.PI;
        pts.push(
          new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(lon),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(lon)
          )
        );
      }
      globeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    }

    // Glowing USTHB Algiers Coordinate Beacon
    const algPhi = THREE.MathUtils.degToRad(90 - 36.7);
    const algTheta = THREE.MathUtils.degToRad(3.18);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
    );
    beacon.position.set(
      radius * Math.sin(algPhi) * Math.cos(algTheta),
      radius * Math.cos(algPhi),
      radius * Math.sin(algPhi) * Math.sin(algTheta)
    );
    globeGroup.add(beacon);

    // 2. TRUE 3D Equatorial "NEWS WATCH" Cylinder Wrapping Around the Globe
    // Separate front (crisp 96% white) and back (ghostly 14% mirrored) passes so they never collide!
    const ribbonTex = createNewsWatchRibbonTexture(maxAniso);
    const ribbonGroup = new THREE.Group();
    ribbonGroup.rotation.z = -0.04;

    const backRibbonGeo = new THREE.CylinderGeometry(2.3, 2.3, 0.58, 64, 1, true);
    const backRibbonMat = new THREE.MeshBasicMaterial({
      map: ribbonTex,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      opacity: 0.14,
    });
    const backRibbonMesh = new THREE.Mesh(backRibbonGeo, backRibbonMat);
    backRibbonMesh.renderOrder = 1;
    ribbonGroup.add(backRibbonMesh);

    const frontRibbonGeo = new THREE.CylinderGeometry(2.34, 2.34, 0.58, 64, 1, true);
    const frontRibbonMat = new THREE.MeshBasicMaterial({
      map: ribbonTex,
      transparent: true,
      side: THREE.FrontSide,
      depthWrite: false,
      opacity: 0.96,
    });
    const frontRibbonMesh = new THREE.Mesh(frontRibbonGeo, frontRibbonMat);
    frontRibbonMesh.renderOrder = 3;
    ribbonGroup.add(frontRibbonMesh);

    scene.add(ribbonGroup);

    // 3. 10 TRUE 3D Perspective Orbiting Event/Project Preview Cards in Three.js
    const cardsGroup = new THREE.Group();
    scene.add(cardsGroup);

    const cardMeshes: THREE.Mesh[] = [];
    const cardData: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      item: NewsItem;
      orbitAngle: number;
      orbitRadius: number;
      yOffset: number;
      speedMul: number;
      tiltX: number;
      tiltZ: number;
    }> = [];
    const disposableTextures: THREE.Texture[] = [ribbonTex];
    const loadedImages: HTMLImageElement[] = [];

    const items = newsRef.current;
    const cardGeo = new THREE.PlaneGeometry(1.52, 1.02);

    items.forEach((item, idx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 340;
      const tint = MAT_TINTS[idx % MAT_TINTS.length];
      paintNewsCard3DCanvas(canvas, item, tint, null);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      disposableTextures.push(tex);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.userData = { newsIndex: idx };
      cardsGroup.add(mesh);
      cardMeshes.push(mesh);

      // Distributed 3D orbital shells matching ref-arc-newswatch2.png
      const band = idx % 3 === 0 ? 1.15 : idx % 3 === 1 ? -1.05 : 0.12;
      cardData.push({
        mesh,
        mat,
        item,
        orbitAngle: (idx / items.length) * Math.PI * 2 + 0.4,
        orbitRadius: 2.95 + (idx % 3) * 0.52,
        yOffset: band + ((idx % 2) * 2 - 1) * 0.34,
        speedMul: 0.85 + (idx % 3) * 0.14,
        tiltX: ((idx % 3) - 1) * 0.22,
        tiltZ: ((idx % 2) * 2 - 1) * 0.14,
      });

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        paintNewsCard3DCanvas(canvas, item, tint, img);
        tex.needsUpdate = true;
      };
      img.src = item.image;
      loadedImages.push(img);
    });

    // Pointer Raycasting for Clicking / Hovering 3D Orbiting Cards
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoveredCardIdx = -1;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    let lastHover = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHover < 45) return;
      lastHover = now;
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(cardMeshes, false);
      hoveredCardIdx = hits.length > 0 ? (hits[0].object.userData.newsIndex as number) : -1;
      renderer.domElement.style.cursor = hoveredCardIdx >= 0 ? 'pointer' : 'default';
    };

    const onClick = (e: MouseEvent) => {
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(cardMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.newsIndex as number;
        const found = newsRef.current[idx];
        if (found) setSelectedNews(found);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 10.4 : 7.8;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    let disposed = false;
    let frameHandle = 0;
    let elapsedAngle = 0.4;
    let lastTime = performance.now();

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotion) {
        elapsedAngle += dt * 0.24;
      }

      globeGroup.rotation.y = elapsedAngle * 0.72;
      globeGroup.rotation.x = 0.16;

      // Rotate the 3D equatorial NEWS WATCH text ribbon continuously around the globe
      ribbonGroup.rotation.y = -elapsedAngle * 0.58;

      // Update 10 true 3D perspective orbiting cards
      for (let i = 0; i < cardData.length; i++) {
        const c = cardData[i];
        const a = c.orbitAngle + elapsedAngle * c.speedMul;
        const x = Math.cos(a) * c.orbitRadius;
        const z = Math.sin(a) * c.orbitRadius;
        const y = c.yOffset + Math.sin(a * 1.6) * 0.26;

        c.mesh.position.set(x, y, z);

        // Tangential orbital 3D pitch/yaw like ref-arc-newswatch2.png
        c.mesh.rotation.set(c.tiltX, -a + Math.PI * 0.5, c.tiltZ);

        // Soft depth fade when orbiting behind the wireframe globe
        const depthNorm = (z + c.orbitRadius) / (2 * c.orbitRadius);
        const isHovered = i === hoveredCardIdx;
        c.mat.opacity = isHovered ? 1 : 0.28 + depthNorm * 0.72;
        c.mesh.scale.setScalar(isHovered ? 1.1 : 0.86 + depthNorm * 0.2);
      }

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
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);

      loadedImages.forEach((im) => {
        im.onload = null;
      });
      disposableTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material) {
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  const tickerText =
    'ORSC USTHB NEWS WATCH · UPCOMING: PYTHON FOR OPERATIONS RESEARCH WORKSHOP SERIES · RECENT: ORS ICEBREAKER ANNUAL STUDENT MEETUP AT USTHB CAMPUS · HUAWEI ICT FAIR SHOWCASE · INTELLIROUTE EMS ROUTING ENGINE · OPERATIONS RESEARCH YEAR 2026 · ';

  return (
    <section
      aria-label="ORSC News Watch"
      data-testid="news-watch-view"
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Full-Viewport 3D Wireframe Globe + 3D Equatorial Ribbon + 3D Orbiting Cards */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        <div
          ref={globeMountRef}
          data-testid="news-watch-globe"
          className="absolute inset-0 w-full h-full z-10"
        />

        {/* Accessible screen-reader / keyboard quick strip */}
        <h1 className="sr-only">News Watch — ORSC USTHB Dispatches</h1>

        {/* Selected News Item Inspection Drawer */}
        {selectedNews && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedNews.title}
            className="absolute bottom-4 right-4 sm:right-8 z-40 w-[calc(100%-2rem)] max-w-sm bg-[#111214] border border-white/20 p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.16em] text-[#2DD4BF] uppercase">
                  {selectedNews.category} · {selectedNews.date}
                </div>
                <h2 className="mt-1 font-serif-display text-2xl text-[#F5F5F4]">
                  {selectedNews.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Close dispatch details"
                className="p-1.5 text-[#8E929B] hover:text-[#F5F5F4] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-[#B8BCC4] leading-relaxed mb-4">
              {selectedNews.summary}
            </p>
            <button
              type="button"
              onClick={() => onOpenTape(selectedNews.slug)}
              className="inline-flex items-center gap-2 font-mono-hud text-[11px] tracking-[0.16em] uppercase text-[#111111] bg-[#F5F5F4] hover:bg-[#2DD4BF] px-4 py-2 transition-colors cursor-pointer"
            >
              <span>Open Archive Tape</span>
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Continuous Horizontal Marquee Ticker between Two Thin Gray Rules */}
      <div className="relative z-20 shrink-0 mx-4 sm:mx-9 border-y border-white/15 py-2 overflow-hidden bg-[#111111]/95">
        <div className="news-marquee-track font-mono-hud text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#B8BCC4]">
          <span className="pr-8">{tickerText}</span>
          <span className="pr-8" aria-hidden="true">
            {tickerText}
          </span>
        </div>
      </div>
    </section>
  );
};
