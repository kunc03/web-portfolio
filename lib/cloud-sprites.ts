import { type RgbTuple } from '@/lib/season-presets';
import { mixRgb } from '@/lib/sky-renderer';

export type CloudArchetypeKind = 'cumulus' | 'cumulonimbus';

export interface CloudArchetypeMaskSet {
  variant: number;
  kind: CloudArchetypeKind;
  width: number;
  height: number;
  bodyMask: HTMLCanvasElement;
  shadowMask: HTMLCanvasElement;
  rimMask: HTMLCanvasElement;
}

export interface CloudPaletteColors {
  bodyRgb: [number, number, number];
  shadowRgb: [number, number, number];
  rimRgb: [number, number, number];
  rimStrength: number;
}

export interface VolumetricCloudCache {
  archetypes: CloudArchetypeMaskSet[];
  tintedCanvases: HTMLCanvasElement[];
  scratchCanvas: HTMLCanvasElement;
  lastColorKey: string;
}

interface CloudLobe {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  weight: number;
}

interface CloudArchetypeSpec {
  kind: CloudArchetypeKind;
  width: number;
  height: number;
  lobes: readonly CloudLobe[];
}

const MAX_SCRATCH_WIDTH = 300;
const MAX_SCRATCH_HEIGHT = 228;

const CLOUD_ARCHETYPE_SPECS: readonly CloudArchetypeSpec[] = [
  // Variant 0: Classic broad cumulus with central dome and twin shoulders
  {
    kind: 'cumulus',
    width: 280,
    height: 156,
    lobes: [
      { cx: 0.48, cy: 0.62, rx: 0.34, ry: 0.16, weight: 0.94 },
      { cx: 0.46, cy: 0.42, rx: 0.21, ry: 0.24, weight: 1.0 },
      { cx: 0.27, cy: 0.54, rx: 0.17, ry: 0.18, weight: 0.86 },
      { cx: 0.68, cy: 0.52, rx: 0.19, ry: 0.19, weight: 0.88 },
      { cx: 0.79, cy: 0.62, rx: 0.13, ry: 0.11, weight: 0.68 },
    ],
  },
  // Variant 1: Asymmetric swept stratocumulus leaning left with trailing wisps
  {
    kind: 'cumulus',
    width: 280,
    height: 156,
    lobes: [
      { cx: 0.46, cy: 0.63, rx: 0.36, ry: 0.14, weight: 0.92 },
      { cx: 0.36, cy: 0.44, rx: 0.2, ry: 0.23, weight: 0.98 },
      { cx: 0.55, cy: 0.49, rx: 0.19, ry: 0.19, weight: 0.9 },
      { cx: 0.21, cy: 0.57, rx: 0.14, ry: 0.14, weight: 0.78 },
      { cx: 0.74, cy: 0.59, rx: 0.16, ry: 0.13, weight: 0.74 },
    ],
  },
  // Variant 2: High-altitude soft billowing bank (twin peaks)
  {
    kind: 'cumulus',
    width: 280,
    height: 156,
    lobes: [
      { cx: 0.5, cy: 0.64, rx: 0.35, ry: 0.13, weight: 0.88 },
      { cx: 0.37, cy: 0.48, rx: 0.18, ry: 0.21, weight: 0.95 },
      { cx: 0.62, cy: 0.45, rx: 0.2, ry: 0.22, weight: 0.96 },
      { cx: 0.23, cy: 0.6, rx: 0.14, ry: 0.12, weight: 0.72 },
      { cx: 0.78, cy: 0.58, rx: 0.14, ry: 0.13, weight: 0.72 },
    ],
  },
  // Variant 3: Layered wispy drift cloud
  {
    kind: 'cumulus',
    width: 280,
    height: 156,
    lobes: [
      { cx: 0.51, cy: 0.6, rx: 0.35, ry: 0.15, weight: 0.86 },
      { cx: 0.52, cy: 0.44, rx: 0.22, ry: 0.2, weight: 0.93 },
      { cx: 0.31, cy: 0.53, rx: 0.18, ry: 0.16, weight: 0.84 },
      { cx: 0.72, cy: 0.55, rx: 0.17, ry: 0.15, weight: 0.8 },
    ],
  },
  // Variant 4: Towering Cumulonimbus Incus (broad rain base + convective column + swept right anvil cap)
  {
    kind: 'cumulonimbus',
    width: 300,
    height: 228,
    lobes: [
      { cx: 0.48, cy: 0.75, rx: 0.35, ry: 0.11, weight: 0.96 },
      { cx: 0.39, cy: 0.62, rx: 0.24, ry: 0.15, weight: 0.97 },
      { cx: 0.25, cy: 0.69, rx: 0.16, ry: 0.11, weight: 0.84 },
      { cx: 0.45, cy: 0.48, rx: 0.19, ry: 0.18, weight: 1.0 },
      { cx: 0.56, cy: 0.54, rx: 0.16, ry: 0.15, weight: 0.91 },
      { cx: 0.49, cy: 0.36, rx: 0.2, ry: 0.16, weight: 0.98 },
      { cx: 0.54, cy: 0.27, rx: 0.3, ry: 0.11, weight: 0.96 },
      { cx: 0.73, cy: 0.26, rx: 0.18, ry: 0.085, weight: 0.8 },
    ],
  },
  // Variant 5: Cathedral Cumulonimbus (dense stormy base + twin cauliflower turrets + balanced anvil crown)
  {
    kind: 'cumulonimbus',
    width: 300,
    height: 228,
    lobes: [
      { cx: 0.5, cy: 0.75, rx: 0.34, ry: 0.11, weight: 0.96 },
      { cx: 0.31, cy: 0.65, rx: 0.19, ry: 0.14, weight: 0.88 },
      { cx: 0.69, cy: 0.66, rx: 0.18, ry: 0.13, weight: 0.86 },
      { cx: 0.47, cy: 0.48, rx: 0.19, ry: 0.19, weight: 1.0 },
      { cx: 0.55, cy: 0.37, rx: 0.19, ry: 0.16, weight: 0.96 },
      { cx: 0.49, cy: 0.26, rx: 0.29, ry: 0.105, weight: 0.95 },
    ],
  },
];

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hash2d(ix: number, iy: number, seed: number): number {
  const s = Math.sin(ix * 127.1 + iy * 311.7 + seed * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise2d(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

  const n00 = hash2d(ix, iy, seed);
  const n10 = hash2d(ix + 1, iy, seed);
  const n01 = hash2d(ix, iy + 1, seed);
  const n11 = hash2d(ix + 1, iy + 1, seed);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return nx0 + (nx1 - nx0) * uy;
}

/**
 * 5-octave Fractal Brownian Motion noise returning normalized `[0, 1]` detail for cloud breakup.
 */
export function fbm2d(x: number, y: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;

  for (let i = 0; i < 5; i++) {
    sum += amp * valueNoise2d(x * freq, y * freq, seed + i * 19.3);
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }

  return norm > 0 ? sum / norm : 0;
}

function getArchetypeSpec(variant: number): { index: number; spec: CloudArchetypeSpec } {
  const len = CLOUD_ARCHETYPE_SPECS.length;
  const index = ((Math.trunc(variant) % len) + len) % len;
  return { index, spec: CLOUD_ARCHETYPE_SPECS[index]! };
}

/**
 * Smooth cloud density field without hard cutoff or `Math.max` crease seams.
 */
function sampleCloudField(
  variant: number,
  u: number,
  v: number
): { density: number; rawEnvelope: number; macroFbm: number; isAnvil: boolean } {
  if (u <= 0.015 || u >= 0.985 || v <= 0.015 || v >= 0.965) {
    return { density: 0, rawEnvelope: 0, macroFbm: 0, isAnvil: false };
  }

  const { index, spec } = getArchetypeSpec(variant);
  const isAnvil = spec.kind === 'cumulonimbus';
  const seed = index * 13.7 + 3.1;

  // Uniform domain warp keeps convective columns seamlessly connected to anvil tops
  const warpX = (fbm2d(u * 2.9 + seed, v * 2.6 + seed, seed + 5) - 0.5) * 0.13;
  const warpY = (fbm2d(u * 2.7 - seed, v * 3.1 + seed * 0.7, seed + 11) - 0.5) * 0.09;
  const wu = u + warpX;
  const wv = v + warpY;

  // Smooth probabilistic union of Gaussian lobes (C-infinity continuous, zero seam creases)
  let clearProb = 1;
  for (let i = 0; i < spec.lobes.length; i++) {
    const lobe = spec.lobes[i]!;
    const dx = (wu - lobe.cx) / lobe.rx;
    const dy = (wv - lobe.cy) / lobe.ry;
    const r2 = dx * dx + dy * dy;
    const falloff = Math.exp(-r2 * 1.85) * lobe.weight;
    clearProb *= 1 - clamp01(falloff);
  }
  const envelope = 1 - clearProb;

  const baseCutoff = isAnvil ? smoothstep(0.89, 0.69, v) : smoothstep(0.84, 0.56, v);
  const edgeFade =
    smoothstep(0.015, 0.14, u) *
    smoothstep(0.985, 0.86, u) *
    smoothstep(0.015, 0.12, v) *
    smoothstep(0.965, 0.82, v);

  const shapedEnvelope = envelope * (0.4 + 0.6 * baseCutoff) * edgeFade;
  if (shapedEnvelope <= 0.01) {
    return { density: 0, rawEnvelope: 0, macroFbm: 0, isAnvil };
  }

  // Uniform FBM scales avoid horizontal banding artifacts across anvil transitions
  const macroFbm = fbm2d(u * 4.8 + seed * 1.4, v * 4.6 + seed * 0.9, seed + 29);
  const fineWisp = fbm2d(u * 11.4 - seed, v * 9.8 + seed, seed + 47);
  const combinedFbm = macroFbm * 0.68 + fineWisp * 0.32;

  const coreFill = smoothstep(0.22, 0.76, shapedEnvelope);
  const erosion = combinedFbm * (0.58 - coreFill * 0.38);

  const rawDensity = clamp01((shapedEnvelope - erosion + 0.12) * 1.85) * edgeFade;
  return {
    density: Math.pow(rawDensity, 0.95),
    rawEnvelope: shapedEnvelope,
    macroFbm,
    isAnvil,
  };
}

/**
 * Evaluates raw cloud vapor density `[0, 1]` at normalized sprite coordinate `(u, v)`.
 * Enforces zero alpha around sprite padding so drawImage boundaries remain seamless.
 */
export function sampleCloudArchetypeDensity(variant: number, u: number, v: number): number {
  return sampleCloudField(variant, u, v).density;
}

/**
 * Decomposes cloud density into 3 volumetric lighting alpha channels:
 * lit body mass, cooled underbelly shadow, and soft sunlit/moonlit top tufts.
 */
export function sampleCloudLitLayers(
  variant: number,
  u: number,
  v: number
): { bodyAlpha: number; shadowAlpha: number; rimAlpha: number } {
  const { density: d, rawEnvelope, macroFbm, isAnvil } = sampleCloudField(variant, u, v);
  if (d <= 0.002) {
    return { bodyAlpha: 0, shadowAlpha: 0, rimAlpha: 0 };
  }

  const upField = sampleCloudField(variant, u - 0.036, v - 0.048);
  const smoothSlope = clamp01((rawEnvelope - upField.rawEnvelope) * 1.8 + 0.42);
  // Cumulonimbus storm bases carry deeper vertical self-shadowing while keeping glowing anvil crowns
  const bottomness = isAnvil ? smoothstep(0.32, 0.78, v) * 1.12 : smoothstep(0.36, 0.72, v);

  const billowLift = (macroFbm - 0.48) * 0.38;
  const litFraction = clamp01(0.42 + smoothSlope * 0.48 + billowLift - bottomness * 0.56);

  const bodyAlpha = d * litFraction;
  const shadowAlpha = d * clamp01(1 - litFraction) * (isAnvil ? 0.98 : 0.92);

  const crestBias = clamp01((upField.rawEnvelope < rawEnvelope ? rawEnvelope - upField.rawEnvelope : 0) * 2.1);
  const rimAlpha = crestBias * d * clamp01(1 - bottomness * 0.8) * (0.55 + macroFbm * 0.45);

  return { bodyAlpha, shadowAlpha, rimAlpha };
}

function createMaskCanvas(width: number, height: number, alphaBytes: Uint8ClampedArray): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const img = ctx.createImageData(width, height);
  const data = img.data;
  for (let i = 0; i < alphaBytes.length; i++) {
    const p = i * 4;
    data[p] = 255;
    data[p + 1] = 255;
    data[p + 2] = 255;
    data[p + 3] = alphaBytes[i]!;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export function createCloudArchetypeMasks(): CloudArchetypeMaskSet[] {
  const sets: CloudArchetypeMaskSet[] = [];

  for (let variant = 0; variant < CLOUD_ARCHETYPE_SPECS.length; variant++) {
    const spec = CLOUD_ARCHETYPE_SPECS[variant]!;
    const w = spec.width;
    const h = spec.height;
    const total = w * h;

    const bodyBytes = new Uint8ClampedArray(total);
    const shadowBytes = new Uint8ClampedArray(total);
    const rimBytes = new Uint8ClampedArray(total);

    for (let y = 0; y < h; y++) {
      const v = y / h;
      const rowOffset = y * w;
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const layers = sampleCloudLitLayers(variant, u, v);
        const idx = rowOffset + x;
        bodyBytes[idx] = Math.round(layers.bodyAlpha * 255);
        shadowBytes[idx] = Math.round(layers.shadowAlpha * 255);
        rimBytes[idx] = Math.round(layers.rimAlpha * 255);
      }
    }

    sets.push({
      variant,
      kind: spec.kind,
      width: w,
      height: h,
      bodyMask: createMaskCanvas(w, h, bodyBytes),
      shadowMask: createMaskCanvas(w, h, shadowBytes),
      rimMask: createMaskCanvas(w, h, rimBytes),
    });
  }

  return sets;
}

export function createVolumetricCloudCache(): VolumetricCloudCache {
  const archetypes = createCloudArchetypeMasks();
  const tintedCanvases: HTMLCanvasElement[] = [];

  for (let i = 0; i < archetypes.length; i++) {
    const spec = archetypes[i]!;
    const c = document.createElement('canvas');
    c.width = spec.width;
    c.height = spec.height;
    tintedCanvases.push(c);
  }

  const scratchCanvas = document.createElement('canvas');
  scratchCanvas.width = MAX_SCRATCH_WIDTH;
  scratchCanvas.height = MAX_SCRATCH_HEIGHT;

  return {
    archetypes,
    tintedCanvases,
    scratchCanvas,
    lastColorKey: '',
  };
}

/**
 * Computes smoothly blended day <-> night volumetric body, sky-tinted underside shadow,
 * and sunlit/moonlit silver-lining rim colors.
 */
export function computeCloudPalette(params: {
  dayCloudRgb: RgbTuple | [number, number, number];
  daySkyTop: RgbTuple | [number, number, number];
  nightCloudRgb: RgbTuple | [number, number, number];
  nightSkyBottom: RgbTuple | [number, number, number];
  nightCloudRimRgb: RgbTuple | [number, number, number];
  nightFactor: number;
}): CloudPaletteColors {
  const { dayCloudRgb, daySkyTop, nightCloudRgb, nightSkyBottom, nightCloudRimRgb, nightFactor } = params;

  const dayShadowBase = mixRgb(daySkyTop, dayCloudRgb, 0.26);
  const dayShadowRgb: [number, number, number] = [
    dayShadowBase[0] * 0.86,
    dayShadowBase[1] * 0.89,
    dayShadowBase[2] * 0.94,
  ];
  const nightShadowRgb = mixRgb(nightSkyBottom, nightCloudRgb, 0.5);

  const bodyRgb = mixRgb(dayCloudRgb, nightCloudRgb, nightFactor);
  const shadowRgb = mixRgb(dayShadowRgb, nightShadowRgb, nightFactor);
  const rimRgb = mixRgb([255, 255, 255], nightCloudRimRgb, nightFactor);
  const rimStrength = 0.86 - nightFactor * 0.4;

  return { bodyRgb, shadowRgb, rimRgb, rimStrength };
}

function quantizeRgbKey(rgb: [number, number, number]): string {
  const r = Math.round(rgb[0] / 2) * 2;
  const g = Math.round(rgb[1] / 2) * 2;
  const b = Math.round(rgb[2] / 2) * 2;
  return `${r},${g},${b}`;
}

function tintAndCompositeLayer(
  targetCtx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  scratchCanvas: HTMLCanvasElement,
  scratchCtx: CanvasRenderingContext2D,
  mask: HTMLCanvasElement,
  rgb: [number, number, number],
  alpha: number
): void {
  if (alpha <= 0.01) return;

  scratchCtx.globalCompositeOperation = 'source-over';
  scratchCtx.clearRect(0, 0, targetW, targetH);
  scratchCtx.drawImage(mask, 0, 0, targetW, targetH);
  scratchCtx.globalCompositeOperation = 'source-in';
  scratchCtx.fillStyle = `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;
  scratchCtx.fillRect(0, 0, targetW, targetH);

  targetCtx.save();
  targetCtx.globalAlpha = alpha;
  targetCtx.drawImage(scratchCanvas, 0, 0, targetW, targetH, 0, 0, targetW, targetH);
  targetCtx.restore();
}

/**
 * Re-tints all cached cloud archetype sprites only when palette RGB values change noticeably.
 * Steady-state rendering costs 0 pixel updates and runs pure GPU drawImage calls.
 */
export function ensureVolumetricCloudSprites(
  cache: VolumetricCloudCache,
  palette: CloudPaletteColors
): HTMLCanvasElement[] {
  const colorKey = `${quantizeRgbKey(palette.bodyRgb)}|${quantizeRgbKey(palette.shadowRgb)}|${quantizeRgbKey(
    palette.rimRgb
  )}|${Math.round(palette.rimStrength * 20)}`;

  if (cache.lastColorKey === colorKey) {
    return cache.tintedCanvases;
  }

  cache.lastColorKey = colorKey;
  const scratchCtx = cache.scratchCanvas.getContext('2d');
  if (!scratchCtx) return cache.tintedCanvases;

  for (let i = 0; i < cache.archetypes.length; i++) {
    const archetype = cache.archetypes[i]!;
    const outCanvas = cache.tintedCanvases[i]!;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) continue;

    outCtx.clearRect(0, 0, archetype.width, archetype.height);
    tintAndCompositeLayer(
      outCtx,
      archetype.width,
      archetype.height,
      cache.scratchCanvas,
      scratchCtx,
      archetype.shadowMask,
      palette.shadowRgb,
      1
    );
    tintAndCompositeLayer(
      outCtx,
      archetype.width,
      archetype.height,
      cache.scratchCanvas,
      scratchCtx,
      archetype.bodyMask,
      palette.bodyRgb,
      1
    );
    tintAndCompositeLayer(
      outCtx,
      archetype.width,
      archetype.height,
      cache.scratchCanvas,
      scratchCtx,
      archetype.rimMask,
      palette.rimRgb,
      palette.rimStrength
    );
  }

  return cache.tintedCanvases;
}
