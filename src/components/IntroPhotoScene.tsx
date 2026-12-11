import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { detectSoftwareGl, scheduleAfterDraw } from '../utils/webgl';

interface IntroPhotoSceneProps {
  dollyProgressRef: React.MutableRefObject<number>;
}

const INTRO_ASSETS = {
  master: '/src/assets/images/usthb_auditorium_clean_master_1797012842053.jpg',
  skyPlate: '/src/assets/images/usthb_auditorium_sky_clean_1797012842303.jpg',
  matte: '/src/assets/images/usthb_auditorium_object_matte_1797012842711.jpg',
  crtCloseup: '/src/assets/images/usthb_crt_closeup_hd_1797012843065.jpg',
} as const;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Pure Text-Free Cinematic 4K Photographic Intro Compositor:
 * - Uses cleaned unobstructed USTHB Auditorium sunset vista (zero UI, zero people)
 * - ZERO horizontal mouse left/right shifting (eliminates double-photo edges completely!)
 * - Strictly smooth forward-in + vertical glide straight into the CRT screen
 * - Meticulous hair-strand micro-sway strictly on GREEN-masked trees & walkway bushes
 *   (short lawn grass and concrete Auditorium remain 100% crisp and locked!)
 * - Soft drifting twilight sunset clouds gliding behind the real trapezoidal Auditorium roofline
 * - Seamless optical hand-off to macro close-up CRT photo as you glide close (zero quality loss!)
 * - Realistic failing-power / low-voltage electrical flicker on the glowing Brain-Tree logo
 */
const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uMaster;
  uniform sampler2D uSkyPlate;
  uniform sampler2D uMatte;
  uniform sampler2D uCrtCloseup;

  uniform float uTime;
  uniform float uDolly;
  uniform float uViewAspect;
  uniform float uImgAspect;
  uniform float uReducedMotion;

  vec2 getCoverUv(vec2 screenUv, float viewAspect, float imgAspect) {
    vec2 uv = screenUv;
    if (viewAspect > imgAspect) {
      float s = imgAspect / viewAspect;
      uv.y = (uv.y - 0.5) * s + 0.5;
    } else {
      float s = viewAspect / imgAspect;
      uv.x = (uv.x - 0.5) * s + 0.5;
    }
    return uv;
  }

  // Deterministic pseudo-random helper for realistic failing-power electrical voltage sags
  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  // Smooth value noise for organic leaf-strand breeze turbulence
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // Organic low-voltage failing fluorescent / CRT phosphor power flicker (0.08 .. 1.08)
  float computePowerFlicker(float t, float dolly) {
    if (uReducedMotion > 0.5) return 1.0;

    // Repeating ~5.5s unstable electrical cycle with calm hum + sudden sputtering brownout bursts
    float cycle = mod(t, 5.4);
    float burstA = smoothstep(1.1, 1.25, cycle) * (1.0 - smoothstep(1.85, 2.05, cycle));
    float burstB = smoothstep(3.7, 3.82, cycle) * (1.0 - smoothstep(4.35, 4.5, cycle));
    float burst = max(burstA, burstB * 0.85);

    // High-frequency erratic AC voltage drops during brownout bursts
    float stepFast = floor(t * 26.0);
    float stepMed = floor(t * 11.0);
    float dropFast = hash11(stepFast);
    float dropMed = hash11(stepMed + 19.7);

    // Subtle 60Hz ambient power-supply hum even when steady
    float baseHum = 0.96 + sin(t * 43.0) * 0.025 + sin(t * 17.0) * 0.015;

    // Deep electrical stutter dip when sputtering (intensifies slightly as you glide close!)
    float stutter = mix(1.0, 0.14 + 0.86 * step(0.36, dropFast) * step(0.24, dropMed), burst * (0.78 + dolly * 0.22));
    // Occasional brief near-black micro-dropout
    float microCut = (burst > 0.4 && dropFast < 0.14) ? 0.12 : 1.0;

    return clamp(baseHum * stutter * microCut, 0.09, 1.06);
  }

  // Classify 4-color object matte (Blue=Sky, Red=Auditorium+ShortLawn, Green=Trees/Bushes, White=CRT)
  float maskCrt(vec3 m) {
    float minCh = min(m.r, min(m.g, m.b));
    return smoothstep(0.56, 0.80, minCh);
  }

  float maskSky(vec3 m) {
    float crt = maskCrt(m);
    float blueDom = m.b - max(m.r, m.g);
    return smoothstep(0.28, 0.60, blueDom) * (1.0 - crt);
  }

  float maskTrees(vec3 m) {
    float crt = maskCrt(m);
    float greenDom = m.g - max(m.r, m.b);
    return smoothstep(0.24, 0.56, greenDom) * (1.0 - crt);
  }

  // Apply realistic low-voltage electrical flicker strictly to the glowing cyan-white Brain-Tree pixels
  vec3 applyCrtLogoFlicker(vec3 col, vec2 uv, float flicker, float t, float activeMask) {
    // Isolate bright cyan/white glowing Brain-Tree circuit lines on dark curved CRT glass
    float cyanGlow = smoothstep(0.30, 0.62, col.g * 0.55 + col.b * 0.45) * smoothstep(0.88, 0.25, abs(col.b - col.g) * 3.0 + max(0.0, col.r - col.b) * 2.5);
    // Exclude warm beige plastic bezel (high R relative to B)
    float notBeige = smoothstep(0.04, -0.06, col.r - col.b);
    float logoMask = cyanGlow * notBeige * activeMask;

    // Subtle analog phosphor scanline hum across the glowing logo during brownouts
    float scanRipple = 1.0 - (1.0 - flicker) * (0.28 * sin(uv.y * 420.0 + t * 55.0) + 0.28);
    vec3 dimmed = col * mix(1.0, flicker * scanRipple, logoMask);

    // Slight cool cyan voltage surge bloom when power snaps back above 0.92
    float surge = max(0.0, flicker - 0.98) * 1.4;
    dimmed += vec3(0.16, 0.86, 0.82) * logoMask * surge;
    return dimmed;
  }

  void main() {
    float t = uReducedMotion > 0.5 ? 0.0 : uTime;
    float dolly = clamp(uDolly, 0.0, 1.0);
    // Ultra-silky smooth forward-in glide curve (zero sudden jerks)
    float glide = dolly * dolly * (3.0 - 2.0 * dolly);

    // Exact 16:9 object-cover base UV (NO horizontal mouse shifting!)
    vec2 baseUv = getCoverUv(vUv, uViewAspect, uImgAspect);

    // Exact optical center of the vintage beige CRT screen in usthb_auditorium_clean_master
    // (Measured directly from usthb_auditorium_object_matte white region: x=0.662, y=0.486 bottom-up)
    vec2 crtPivot = vec2(0.662, 0.486);

    // Pure forward-in + vertical glide into the CRT screen:
    // Smoothly shifts viewport center (0.5, 0.5) onto crtPivot as scale glides 1.0 -> 3.85
    float wideScale = 1.0 + pow(glide, 1.18) * 2.85;
    vec2 centerAlign = (crtPivot - vec2(0.5, 0.5)) * smoothstep(0.0, 0.65, glide);
    vec2 uvWide = (baseUv - vec2(0.5, 0.5)) / wideScale + vec2(0.5, 0.5) + centerAlign;
    vec2 uvWideC = clamp(uvWide, vec2(0.001), vec2(0.999));

    // Sample exact object segmentation matte at locked wide coordinate (ZERO double-photo split!)
    vec3 m = texture2D(uMatte, uvWideC).rgb;
    float skyA = maskSky(m);
    float treeA = maskTrees(m);
    float crtA = maskCrt(m);

    // ------------------------------------------------------------------
    // 1. REAL DRIFTING GOLDEN-HOUR SKY CLOUDS (strictly behind roofline)
    // ------------------------------------------------------------------
    vec2 cloudUvA = vec2(uvWideC.x - t * 0.0085, clamp((uvWideC.y - 0.36) * 1.48, 0.01, 0.99));
    vec2 cloudUvB = vec2(uvWideC.x * 1.12 - t * 0.0145 + 0.24, clamp((uvWideC.y - 0.32) * 1.38, 0.01, 0.99));
    vec3 driftingSky = mix(
      texture2D(uSkyPlate, cloudUvA).rgb,
      texture2D(uSkyPlate, cloudUvB).rgb,
      0.34
    );
    vec3 origSky = texture2D(uMaster, uvWideC).rgb;
    // Gently blend subtle drifting cloud wisps into the exact original sky light (never alters palette!)
    vec3 skyFinal = mix(origSky, driftingSky, 0.44 * smoothstep(0.45, 0.85, uvWideC.y));

    // ------------------------------------------------------------------
    // 2. METICULOUS HAIR-STRAND TREE & LEAF MICRO-MOTION (trees ONLY!)
    // Short grass lawn & USTHB Auditorium concrete stay 100% locked sharp!
    // ------------------------------------------------------------------
    vec2 treeUv = uvWideC;
    if (treeA > 0.01 && uReducedMotion < 0.5) {
      // Fine multi-octave spatial frequency so individual outer leaf clusters & twigs flutter
      // delicately like hair strands without mutating trunks or neighboring architecture
      float nFine = noise2(uvWideC * vec2(150.0, 125.0) + vec2(-t * 1.35, t * 0.45)) - 0.5;
      float nMicro = noise2(uvWideC * vec2(320.0, 260.0) + vec2(-t * 2.4, -t * 0.7)) - 0.5;
      float gentleGust = 0.65 + 0.35 * sin(t * 0.85 - uvWideC.x * 4.5);

      // Protect interior/base of each bush & tree so roots stay 100% anchored to the ground
      float mBelow = maskTrees(texture2D(uMatte, clamp(uvWideC - vec2(0.0, 0.018), vec2(0.001), vec2(0.999))).rgb);
      float mAbove = maskTrees(texture2D(uMatte, clamp(uvWideC + vec2(0.0, 0.014), vec2(0.001), vec2(0.999))).rgb);
      // Outer canopy & upper leaf tips move most; grounded bottom edges stay anchored
      float edgeFlutter = mix(0.45, 1.0, 1.0 - mAbove) * smoothstep(0.0, 0.5, mBelow + 0.35);

      vec2 leafOffset = vec2(
        (nFine * 0.0018 + nMicro * 0.00095) * gentleGust * edgeFlutter * treeA,
        (nFine * 0.0007 - nMicro * 0.00055) * gentleGust * edgeFlutter * treeA
      );

      vec2 candidateUv = clamp(uvWideC + leafOffset, vec2(0.001), vec2(0.999));
      // Only sample shifted pixel if it also belongs to foliage or sky (never pulls concrete into leaves!)
      vec3 mCand = texture2D(uMatte, candidateUv).rgb;
      float validSample = clamp(maskTrees(mCand) + maskSky(mCand), 0.0, 1.0);
      treeUv = mix(uvWideC, candidateUv, validSample);
    }

    vec3 sceneColor = texture2D(uMaster, treeUv).rgb;

    // Composite drifting clouds seamlessly behind the Auditorium & trees
    sceneColor = mix(sceneColor, skyFinal, skyA);

    // ------------------------------------------------------------------
    // 3. LOW-VOLTAGE ELECTRICAL FLICKER ON THE WIDE CRT BRAIN-TREE LOGO
    // ------------------------------------------------------------------
    float flicker = computePowerFlicker(t, glide);

    // Tiny horizontal electrical sync jitter inside CRT screen during deep brownout dips
    if (crtA > 0.2 && flicker < 0.55 && uReducedMotion < 0.5) {
      float jitterX = (hash11(floor(t * 40.0) + floor(uvWideC.y * 80.0)) - 0.5) * 0.0028 * (1.0 - flicker);
      vec2 jUv = clamp(uvWideC + vec2(jitterX, 0.0), vec2(0.001), vec2(0.999));
      if (maskCrt(texture2D(uMatte, jUv).rgb) > 0.5) {
        sceneColor = texture2D(uMaster, jUv).rgb;
      }
    }
    sceneColor = applyCrtLogoFlicker(sceneColor, uvWideC, flicker, t, crtA);

    // ------------------------------------------------------------------
    // 4. ZERO-QUALITY-LOSS MACRO 4K CLOSE-UP HAND-OFF ON SCROLL GLIDE
    // As user glides close to the CRT (glide 0.34 -> 0.72), seamlessly
    // resolve into the razor-sharp macro close-up CRT photograph so bezel
    // grain, scratches, buttons, glass reflections & Brain-Tree stay crisp!
    // ------------------------------------------------------------------
    float closeupBlend = smoothstep(0.34, 0.72, glide);
    if (closeupBlend > 0.001) {
      // Scale macro close-up smoothly from 0.84 -> 2.15 so CRT glass expands right through the lens
      float macroProgress = clamp((glide - 0.34) / 0.66, 0.0, 1.0);
      float macroScale = 0.88 + pow(macroProgress, 1.25) * 1.42;
      vec2 macroPivot = vec2(0.50, 0.515);
      vec2 uvMacro = (baseUv - vec2(0.5, 0.5)) / macroScale + macroPivot;
      vec2 uvMacroC = clamp(uvMacro, vec2(0.001), vec2(0.999));

      // Subtle electrical horizontal sync jitter inside macro screen glass during power dips
      vec2 macroSampleUv = uvMacroC;
      float inMacroGlass =
        step(0.28, uvMacroC.x) * step(uvMacroC.x, 0.72) *
        step(0.21, uvMacroC.y) * step(uvMacroC.y, 0.83);
      if (inMacroGlass > 0.5 && flicker < 0.55 && uReducedMotion < 0.5) {
        float jx = (hash11(floor(t * 42.0) + floor(uvMacroC.y * 90.0)) - 0.5) * 0.0045 * (1.0 - flicker);
        macroSampleUv.x = clamp(macroSampleUv.x + jx, 0.001, 0.999);
      }

      vec3 macroCol = texture2D(uCrtCloseup, macroSampleUv).rgb;
      macroCol = applyCrtLogoFlicker(macroCol, uvMacroC, flicker, t, inMacroGlass);

      sceneColor = mix(sceneColor, macroCol, closeupBlend);
    }

    // Subtle film vignette (zero left scrim since intro has zero text!)
    float dist = length((vUv - vec2(0.5)) * vec2(1.06, 1.0));
    float vig = 1.0 - smoothstep(0.56, 0.98, dist) * 0.16;
    sceneColor *= vig;

    gl_FragColor = vec4(sceneColor, 1.0);
  }
`;

export const IntroPhotoScene: React.FC<IntroPhotoSceneProps> = ({
  dollyProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x090b0e, 1);
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    let disposed = false;
    let loadedCount = 0;
    const totalTextures = 4;

    const onTexLoaded = () => {
      loadedCount += 1;
      if (!disposed && loadedCount >= totalTextures) {
        setSceneReady(true);
      }
    };

    // Raw sRGB pass-through (NoColorSpace) preserves exact original golden-hour exposure
    const loadTex = (url: string, mirrorX = false) => {
      const tex = loader.load(url, onTexLoaded, undefined, onTexLoaded);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.wrapS = mirrorX ? THREE.MirroredRepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    const masterTex = loadTex(INTRO_ASSETS.master);
    const skyTex = loadTex(INTRO_ASSETS.skyPlate, true);
    const matteTex = loadTex(INTRO_ASSETS.matte);
    const crtCloseupTex = loadTex(INTRO_ASSETS.crtCloseup);

    const uniforms = {
      uMaster: { value: masterTex },
      uSkyPlate: { value: skyTex },
      uMatte: { value: matteTex },
      uCrtCloseup: { value: crtCloseupTex },
      uTime: { value: 0 },
      uDolly: { value: 0 },
      uViewAspect: { value: width / Math.max(1, height) },
      uImgAspect: { value: 16 / 9 },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(quadGeo, material);
    scene.add(quad);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      uniforms.uViewAspect.value = w / Math.max(1, h);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameHandle = 0;
    const startTime = performance.now();

    const renderFrame = () => {
      if (disposed) return;
      const elapsed = (performance.now() - startTime) * 0.001;
      uniforms.uTime.value = elapsed;
      uniforms.uDolly.value = dollyProgressRef.current;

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
      window.removeEventListener('resize', onResize);

      masterTex.dispose();
      skyTex.dispose();
      matteTex.dispose();
      crtCloseupTex.dispose();
      quadGeo.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [dollyProgressRef]);

  return (
    <div
      data-testid="intro-photo-scene"
      data-ready={sceneReady ? 'true' : 'false'}
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#090B0E]"
    >
      {/* Instant Clean Anchor Photo Underneath Until WebGL Textures Finish Decoding */}
      <img
        src={INTRO_ASSETS.master}
        alt="USTHB Auditorium at sunset with vintage CRT monitor on the hill"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Dedicated WebGL2 Multi-Layer & Macro 4K CRT Glide Compositor */}
      <div
        ref={mountRef}
        className={`absolute inset-0 w-full h-full transition-opacity duration-400 ${
          sceneReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
