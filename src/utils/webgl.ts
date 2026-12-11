import * as THREE from 'three';
import type { ClubConfig, NewsItem, TapeProject } from '../types/orsc';

let cachedSoftwareGl: boolean | null = null;
let sharedPaperBump: THREE.CanvasTexture | null = null;
let sharedPaperRoughness: THREE.CanvasTexture | null = null;

/**
 * Probes WebGL2 renderer string to detect software WebGL (SwiftShader / llvmpipe / WARP).
 * Frees probe context immediately. Used ONLY for rendering cost, never scene content.
 */
export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

/**
 * Software-WebGL frame pacer using fenceSync so CPU rendering never starves the main thread.
 */
export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerHandle: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext | null;
  if (!gl || typeof gl.fenceSync !== 'function') {
    registerHandle(window.setTimeout(cb, 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
    if (state === gl.UNSIGNALED) {
      registerHandle(window.setTimeout(poll, 6));
    } else {
      if (sync) gl.deleteSync(sync);
      registerHandle(window.setTimeout(cb, 80));
    }
  };
  registerHandle(window.setTimeout(poll, 6));
}

/**
 * Procedural archival cardboard fiber grain bump map (linear space) for tactile VHS slipcases.
 */
export function getCardboardBumpTexture(): THREE.CanvasTexture {
  if (sharedPaperBump) return sharedPaperBump;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    for (let i = 0; i < size * size; i++) {
      // Deterministic fine paper micro-grain + faint vertical cardboard ribbing
      const x = i % size;
      const y = (i - x) / size;
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const rand = n - Math.floor(n);
      const rib = Math.sin(x * 0.65) * 6;
      const v = Math.max(0, Math.min(255, Math.floor(118 + (rand - 0.5) * 42 + rib)));
      const p = i * 4;
      data[p] = v;
      data[p + 1] = v;
      data[p + 2] = v;
      data[p + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  sharedPaperBump = tex;
  return tex;
}

/**
 * Procedural aged cardboard roughness map (matte worn edges vs subtly burnished center patches)
 * so physical light glides across VHS sleeves like real handled 1990s archival boxes.
 */
export function getCardboardRoughnessTexture(): THREE.CanvasTexture {
  if (sharedPaperRoughness) return sharedPaperRoughness;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CFCFCF'; // high baseline matte cardboard (~0.81)
    ctx.fillRect(0, 0, size, size);

    // Subtle burnished handling sheen patches
    for (let i = 0; i < 18; i++) {
      const rx = ((Math.sin(i * 41.3) * 43758.5) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 97.1) * 24634.6) % 1 + 1) % 1;
      const rad = 24 + (i % 5) * 14;
      const g = ctx.createRadialGradient(rx * size, ry * size, 2, rx * size, ry * size, rad);
      g.addColorStop(0, 'rgba(138, 138, 138, 0.35)');
      g.addColorStop(1, 'rgba(210, 210, 210, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }

    // Fine scuff streaks & worn matte border
    ctx.strokeStyle = 'rgba(248, 248, 248, 0.55)';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, size - 8, size - 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  sharedPaperRoughness = tex;
  return tex;
}

function drawWireframeGlobeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.52, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx, cy + ry);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.lineTo(cx + rx, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.88, ry * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFallbackMathArt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tape: TapeProject
) {
  ctx.save();
  ctx.fillStyle = '#07080A';
  ctx.fillRect(x, y, w, h);

  // Subtle fine coordinate grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let gx = x; gx <= x + w; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y; gy <= y + h; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  const cx = x + w / 2;
  const cy = y + h / 2;

  // Bespoke mathematical vector graphic per tape so even before image decode it looks iconic
  ctx.strokeStyle = tape.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = tape.secondaryAccent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders a high-DPI 640x960 authentic archival VHS slipcase front cover matching arcmarumo.com's
 * ultra-crisp retro home-video graphic aesthetic (REMY SHOOTS / POLLEN / DEPTH FIRST).
 */
export function paintVHSSleeveCanvas(
  canvas: HTMLCanvasElement,
  tape: TapeProject,
  img?: HTMLImageElement | null
): void {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep archival obsidian-black slipcase cardboard stock
  ctx.fillStyle = '#090A0C';
  ctx.fillRect(0, 0, W, H);

  // Subtle top-to-bottom light falloff + authentic archival edge patina
  const sheen = ctx.createLinearGradient(0, 0, W, H);
  sheen.addColorStop(0, 'rgba(255, 248, 232, 0.05)');
  sheen.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Top precision rules + "ORSC Home Video" serif imprint (exact arcmarumo.com detail)
  ctx.fillStyle = tape.accent;
  ctx.fillRect(28, 26, W - 56, 2.5);

  // Subtle retro micro stripe badge above "Home Video"
  const stripeW = 44;
  const stripeX = W / 2 - stripeW / 2;
  const colors = ['#E0532C', '#F59E0B', '#2DD4BF', '#38BDF8'];
  colors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.fillRect(stripeX, 39 + idx * 3, stripeW, 2);
  });

  ctx.fillStyle = tape.accent;
  ctx.font = '600 24px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ORSC Home Video', W / 2, 74);

  ctx.fillStyle = tape.accent;
  ctx.fillRect(28, 102, W - 56, 2);

  // Framed Artwork Box (exact arcmarumo.com portrait window proportions)
  const artX = 46;
  const artY = 128;
  const artW = W - 92;
  const artH = 442;

  ctx.save();
  ctx.beginPath();
  ctx.rect(artX, artY, artW, artH);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    if (tape.artCrop === 'center-portrait') {
      const sx = iw * 0.305;
      const sw = iw * 0.39;
      const sy = ih * 0.06;
      const sh = ih * 0.88;
      ctx.drawImage(img, sx, sy, sw, sh, artX, artY, artW, artH);
    } else {
      const targetRatio = artW / artH;
      const imgRatio = iw / ih;
      let sx = 0;
      let sy = 0;
      let sw = iw;
      let sh = ih;
      if (imgRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetRatio;
        sy = (ih - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, artX, artY, artW, artH);
    }
    // Subtle dark editorial contrast glaze
    ctx.fillStyle = 'rgba(6, 7, 10, 0.12)';
    ctx.fillRect(artX, artY, artW, artH);
  } else {
    drawFallbackMathArt(ctx, artX, artY, artW, artH, tape);
  }
  ctx.restore();

  // Crisp accent frame around artwork
  ctx.strokeStyle = tape.accent;
  ctx.lineWidth = 3.2;
  ctx.strokeRect(artX, artY, artW, artH);

  // Bold Editorial Serif Title Block (Solid Line 1 + Outlined Retro Line 2 — exact REMY SHOOTS look!)
  const words = tape.shortTitle.toUpperCase().split(' ');
  const line1 = words[0] ?? tape.shortTitle;
  const line2 = words.slice(1).join(' ');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (line2) {
    ctx.fillStyle = tape.accent;
    ctx.font = '700 66px "Playfair Display", Georgia, serif';
    ctx.fillText(line1, W / 2, 650, W - 76);

    ctx.strokeStyle = tape.accent;
    ctx.lineWidth = 2.4;
    ctx.font = '600 62px "Playfair Display", Georgia, serif';
    ctx.strokeText(line2, W / 2, 724, W - 76);
  } else {
    ctx.fillStyle = tape.accent;
    ctx.font = '700 72px "Playfair Display", Georgia, serif';
    ctx.fillText(line1, W / 2, 686, W - 76);
  }

  // Subtle catalog metadata
  ctx.fillStyle = 'rgba(209, 213, 219, 0.62)';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(`${tape.catalogNo} · ${tape.tags.join(' / ')}`, W / 2, 792);

  // Bottom VHS Footer (Boxed VHS left, Year center, Elliptical Wireframe Globe right)
  ctx.strokeStyle = tape.accent;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(42, 852, 84, 44);
  ctx.fillStyle = tape.accent;
  ctx.font = '700 25px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('VHS', 84, 875);

  ctx.fillStyle = tape.accent;
  ctx.font = '500 22px "Playfair Display", Georgia, serif';
  ctx.fillText(tape.year, W / 2, 875);

  drawWireframeGlobeIcon(ctx, W - 84, 874, 36, 20, tape.accent);

  // =========================================================================
  // AUTHENTIC AGED / WORN VINTAGE VHS CARDBOARD TEXTURE & PATINA PASS
  // =========================================================================
  const seed = (tape.catalogNo.charCodeAt(2) || 49) * 13.7;

  // 1. Subtle mottled archival paper aging & ring-wear patina
  const ringGrad = ctx.createRadialGradient(W * 0.5, H * 0.44, W * 0.18, W * 0.5, H * 0.44, W * 0.62);
  ringGrad.addColorStop(0, 'rgba(255, 248, 232, 0.0)');
  ringGrad.addColorStop(0.76, 'rgba(235, 224, 200, 0.045)');
  ringGrad.addColorStop(0.86, 'rgba(235, 224, 200, 0.085)');
  ringGrad.addColorStop(1, 'rgba(0, 0, 0, 0.14)');
  ctx.fillStyle = ringGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Vertical left spine fold crease + right opening lip shadow
  const spineCrease = ctx.createLinearGradient(0, 0, 34, 0);
  spineCrease.addColorStop(0, 'rgba(236, 226, 204, 0.28)');
  spineCrease.addColorStop(0.24, 'rgba(0, 0, 0, 0.42)');
  spineCrease.addColorStop(0.45, 'rgba(236, 226, 204, 0.16)');
  spineCrease.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spineCrease;
  ctx.fillRect(0, 0, 34, H);

  // 3. Worn frayed beige-cream cardboard edge rubbing along all 4 sides & rubbed corners
  ctx.save();
  for (let i = 0; i < 110; i++) {
    const r1 = Math.abs(Math.sin(seed + i * 19.31) * 43758.5) % 1;
    const r2 = Math.abs(Math.sin(seed + i * 71.17) * 19823.4) % 1;
    const side = i % 4;
    const len = 14 + r2 * 48;
    const thick = 2 + r1 * 5.5;
    ctx.fillStyle = `rgba(222, 208, 180, ${(0.08 + r1 * 0.19).toFixed(3)})`;
    if (side === 0) ctx.fillRect(r1 * (W - len), 0, len, thick); // top lip wear
    else if (side === 1) ctx.fillRect(r1 * (W - len), H - thick, len, thick); // bottom shelf rub
    else if (side === 2) ctx.fillRect(0, r1 * (H - len), thick, len); // left spine edge
    else ctx.fillRect(W - thick, r1 * (H - len), thick, len); // right thumb edge
  }

  // Distinct rubbed corner wear triangles (real handled cardboard box look!)
  const corners: Array<[number, number]> = [
    [0, 0],
    [W, 0],
    [0, H],
    [W, H],
  ];
  corners.forEach(([cx, cy], idx) => {
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 38 + (idx % 2) * 14);
    cg.addColorStop(0, 'rgba(226, 212, 182, 0.36)');
    cg.addColorStop(0.55, 'rgba(210, 194, 164, 0.14)');
    cg.addColorStop(1, 'rgba(210, 194, 164, 0)');
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 56, cy - 56, 112, 112);
  });

  // 4. Fine storage scuff scratches & vintage paper dust speckles
  ctx.strokeStyle = 'rgba(232, 222, 198, 0.12)';
  for (let s = 0; s < 16; s++) {
    const sx = (Math.abs(Math.sin(seed + s * 31.7) * 9123.1) % 1) * W;
    const sy = (Math.abs(Math.sin(seed + s * 53.3) * 7412.9) % 1) * H;
    const ang = (s % 2 === 0 ? 0.15 : -0.22) + (s * 0.04);
    const slen = 28 + (s % 5) * 26;
    ctx.lineWidth = 0.8 + (s % 2) * 0.6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * slen, sy + Math.sin(ang) * slen);
    ctx.stroke();
  }

  for (let d = 0; d < 160; d++) {
    const dx = (Math.abs(Math.sin(seed + d * 12.9898) * 43758.5453) % 1) * W;
    const dy = (Math.abs(Math.sin(seed + d * 78.233) * 24634.6345) % 1) * H;
    ctx.fillStyle = d % 3 === 0 ? 'rgba(235, 225, 200, 0.16)' : 'rgba(180, 175, 165, 0.09)';
    ctx.fillRect(dx, dy, 1.5 + (d % 2), 1.5);
  }
  ctx.restore();

  // Outer worn cardboard lip hairline
  ctx.strokeStyle = 'rgba(226, 212, 182, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(2, 2, W - 4, H - 4);
}

/**
 * Generates authentic retro VHS side spine texture ("ORSC · Home Video")
 */
export function createVHSSpineTexture(
  label: string,
  accent: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121317';
    ctx.fillRect(0, 0, 128, 960);

    // Archival cream spine label strip
    ctx.fillStyle = '#EAE4D8';
    ctx.fillRect(14, 148, 100, 654);

    // Retro VHS color stripe bands
    ctx.fillStyle = accent;
    ctx.fillRect(14, 148, 100, 22);
    ctx.fillStyle = '#2DD4BF';
    ctx.fillRect(14, 172, 100, 14);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(14, 188, 100, 10);

    ctx.save();
    ctx.translate(64, 512);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#111214';
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 0, 520);
    ctx.restore();

    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 842, 80, 44);
    ctx.fillStyle = '#E5E7EB';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('VHS', 64, 864);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Generates authentic VHS back cover texture ("Now Playing" + teal status sticker) for Profile 3D VHS box.
 */
export function createVHSBackCoverTexture(
  config: ClubConfig,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#101216';
    ctx.fillRect(0, 0, 640, 960);

    // Top cassette cutout dark embossed window
    ctx.fillStyle = '#07080A';
    ctx.fillRect(36, 36, 568, 168);
    ctx.strokeStyle = '#E0532C';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, 36, 568, 168);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(195, 120, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(445, 120, 46, 0, Math.PI * 2);
    ctx.stroke();

    // Cream index label sheet
    ctx.fillStyle = '#ECE7DC';
    ctx.fillRect(42, 232, 556, 558);

    ctx.fillStyle = '#111214';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('NOW PLAYING · ORSC ARCHIVE', 68, 282);

    ctx.fillStyle = '#374151';
    ctx.fillRect(68, 300, 504, 2);

    ctx.font = '500 18px "JetBrains Mono", monospace';
    const lines = [
      `CLUB: ${config.club.name}`,
      `CAMPUS: ${config.club.institution}`,
      `DEPARTMENTS: HR · DCM · ER · DPA`,
      `MISSION: 40% WORKSHOPS · 30% PROJECTS`,
      `         30% HACKATHONS & STANDS`,
      `OPEN SOURCE: github.com/ORSClub`,
    ];
    lines.forEach((line, i) => {
      const y = 348 + i * 44;
      ctx.fillStyle = '#1F2937';
      ctx.fillText(line, 68, y, 500);
      ctx.fillStyle = 'rgba(17,18,20,0.14)';
      ctx.fillRect(68, y + 14, 504, 1);
    });

    // Teal-Blue Status Sticker
    ctx.save();
    ctx.translate(425, 675);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#2DD4BF';
    ctx.fillRect(-135, -62, 270, 124);
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 3;
    ctx.strokeRect(-127, -54, 254, 108);

    ctx.fillStyle = '#071B1E';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NOW PLAYING', 0, -14);
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText(
      config.recruitment.isOpen ? 'RECRUITMENT OPEN' : 'USTHB ALGIERS · 2026',
      0,
      16
    );
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('HI-FI STEREO · PAL', 0, 38);
    ctx.restore();

    // Barcode
    ctx.fillStyle = '#111214';
    for (let i = 0; i < 34; i++) {
      const bw = i % 3 === 0 ? 4 : 2;
      ctx.fillRect(68 + i * 6, 678, bw, 74);
    }
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('0 26 2018 0314 9', 68, 770);

    ctx.fillStyle = '#8E929B';
    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      'ORSC HOME VIDEO · FACULTY OF MATHEMATICS USTHB · © 2026',
      320,
      860
    );
    ctx.fillText('COLOUR · HI-FI STEREO · OPERATIONS RESEARCH', 320, 892);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Sleek archival 3D VHS slipcase assembly matching arcmarumo.com's exact flat silhouette
 * (NO goofy protruding twin-eye top box!). Built as a tactile multi-part THREE.Group:
 * 1. Main archival cardboard slipcase with procedural cardboard grain bumpMap
 * 2. Subtle recessed matte inner tape edge tucked cleanly inside the top sleeve lip
 * 3. Crisp metallic edge corner trim strips along the slipcase spine
 * 4. Simplified raycast proxy
 */
export function createCompositeVHSTapeMesh(
  frontTexture: THREE.CanvasTexture,
  spineTexture: THREE.CanvasTexture,
  backTexture: THREE.CanvasTexture | null,
  _accentHex: string
): {
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  frontMaterial: THREE.MeshStandardMaterial;
  cassetteTop: THREE.Group;
} {
  const group = new THREE.Group();
  const bumpMap = getCardboardBumpTexture();
  const roughnessMap = getCardboardRoughnessTexture();

  const sleeveW = 2.02;
  const sleeveH = 3.04;
  const sleeveD = 0.28;

  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTexture,
    bumpMap,
    bumpScale: 0.018,
    roughnessMap,
    color: new THREE.Color(0xffffff),
    roughness: 0.92,
    metalness: 0.03,
  });

  const backMat = backTexture
    ? new THREE.MeshStandardMaterial({
        map: backTexture,
        bumpMap,
        bumpScale: 0.018,
        roughnessMap,
        color: new THREE.Color(0xffffff),
        roughness: 0.92,
        metalness: 0.03,
      })
    : new THREE.MeshStandardMaterial({
        color: new THREE.Color('#090A0D'),
        bumpMap,
        bumpScale: 0.016,
        roughnessMap,
        roughness: 0.94,
        metalness: 0.02,
      });

  const spineMat = new THREE.MeshStandardMaterial({
    map: spineTexture,
    bumpMap,
    bumpScale: 0.016,
    roughnessMap,
    color: new THREE.Color(0xffffff),
    roughness: 0.86,
    metalness: 0.04,
  });

  const edgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#121318'),
    roughness: 0.88,
    metalness: 0.06,
  });

  // 1. Main Aged Archival Cardboard Slipcase Body
  const sleeveGeo = new THREE.BoxGeometry(sleeveW, sleeveH, sleeveD);
  const sleeveMesh = new THREE.Mesh(sleeveGeo, [
    spineMat,
    spineMat,
    edgeMat,
    edgeMat,
    frontMat,
    backMat,
  ]);
  group.add(sleeveMesh);

  // 2. Vintage Black Ribbed Plastic VHS Cassette Shell tucked inside top opening
  // Slides smoothly upward when hovered/focused and ejects dramatically on click!
  const cassetteTop = new THREE.Group();
  cassetteTop.position.y = sleeveH * 0.5 - 0.16;

  const plasticMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#111317'),
    roughness: 0.42,
    metalness: 0.28,
  });
  const innerTape = new THREE.Mesh(
    new THREE.BoxGeometry(sleeveW * 0.93, 0.34, sleeveD * 0.78),
    plasticMat
  );
  innerTape.position.y = 0.01;
  cassetteTop.add(innerTape);

  // Authentic top dust-flap hinged ridge & molded grip ribs on VHS cassette
  const flapMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1D2028'),
    roughness: 0.34,
    metalness: 0.42,
  });
  const flap = new THREE.Mesh(
    new THREE.BoxGeometry(sleeveW * 0.91, 0.055, sleeveD * 0.82),
    flapMat
  );
  flap.position.y = 0.18;
  cassetteTop.add(flap);

  // Subtle cream retro spine label sticker strip on the cassette edge
  const stickerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E8E1D1'),
    roughness: 0.72,
    metalness: 0.02,
  });
  const sticker = new THREE.Mesh(
    new THREE.BoxGeometry(sleeveW * 0.64, 0.11, sleeveD * 0.81),
    stickerMat
  );
  sticker.position.set(0, 0.05, 0.004);
  cassetteTop.add(sticker);

  // Recessed dark magnetic tape line accent across the cassette label
  const magLineMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(_accentHex || '#2DD4BF'),
    roughness: 0.35,
    metalness: 0.25,
  });
  const magLine = new THREE.Mesh(
    new THREE.BoxGeometry(sleeveW * 0.64, 0.024, sleeveD * 0.82),
    magLineMat
  );
  magLine.position.set(0, 0.105, 0.005);
  cassetteTop.add(magLine);

  group.add(cassetteTop);

  // 4. Invisible simplified raycast proxy
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(sleeveW * 1.06, sleeveH * 1.06, sleeveD * 1.5),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  group.add(hitProxy);

  return { group, hitProxy, frontMaterial: frontMat, cassetteTop };
}

/**
 * Generates transparent high-DPI equatorial ribbon texture for the 3D NEWS WATCH cylinder
 * matching ref-arc-newswatch2.png (crisp repeating editorial serif "NEWS WATCH").
 */
export function createNewsWatchRibbonTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#F5F5F4';
    ctx.font = '600 134px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Repeat twice cleanly around cylinder circumference (360 degrees)
    ctx.fillText('NEWS WATCH', 512, 134);
    ctx.fillText('NEWS WATCH', 1536, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Paints an authentic arcmarumo.com-style framed editorial preview card onto a 512x340 CanvasTexture
 * for 3D orbiting cards in /news-watch.
 */
export function paintNewsCard3DCanvas(
  canvas: HTMLCanvasElement,
  item: NewsItem,
  frameTint: string,
  img?: HTMLImageElement | null
): void {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Crisp editorial mat frame (matching ref-arc-newswatch2.png's pale slate/white/cream archival card mats)
  ctx.fillStyle = frameTint;
  ctx.fillRect(0, 0, W, H);

  const padX = 24;
  const padTop = 22;
  const imgW = W - padX * 2;
  const imgH = 222;

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX, padTop, imgW, imgH);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const targetRatio = imgW / imgH;
    const imgRatio = iw / ih;
    let sx = 0;
    let sy = 0;
    let sw = iw;
    let sh = ih;
    if (imgRatio > targetRatio) {
      sw = ih * targetRatio;
      sx = (iw - sw) / 2;
    } else {
      sh = iw / targetRatio;
      sy = (ih - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, padX, padTop, imgW, imgH);
  } else {
    ctx.fillStyle = '#111214';
    ctx.fillRect(padX, padTop, imgW, imgH);
  }
  ctx.restore();

  // Thin crisp frame border around photo
  ctx.strokeStyle = 'rgba(17, 18, 20, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, padTop, imgW, imgH);

  // Clean dark editorial title & category caption inside bottom mat strip
  ctx.fillStyle = '#111214';
  ctx.font = '700 26px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.title, padX, 276, imgW - 95);

  ctx.fillStyle = '#4B5563';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`${item.category} · ${item.date}`, padX, 308, imgW);

  // Subtle ORSC catalog corner mark
  ctx.fillStyle = '#111214';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('ORSC', W - padX, 276);
}
