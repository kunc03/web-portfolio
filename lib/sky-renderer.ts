import { type RgbTuple, type SeasonVisualPreset } from '@/lib/season-presets';

export interface StarParticle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  hue: number;
  twinkleSpeed: number;
}

export interface CloudEntity {
  x: number;
  y: number;
  width: number;
  height: number;
  speedX: number;
  opacity: number;
  visibility: number;
  variant: number;
  depth: number;
  flipX: boolean;
}

export interface ShootingStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  opacity: number;
  trailLength: number;
}

export interface RainDrop {
  x: number;
  y: number;
  length: number;
  speedY: number;
  speedX: number;
  opacity: number;
  surfaceBias: number;
}

export interface RainRipple {
  x: number;
  offsetFromBottom: number;
  radius: number;
  maxRadius: number;
  opacity: number;
}

export interface RainSplash {
  x: number;
  offsetFromBottom: number;
  baseOffsetFromBottom: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
}

export interface FireflyParticle {
  xRatio: number;
  zoneFactorY: number;
  localX: number;
  localY: number;
  radius: number;
  speedX: number;
  speedY: number;
  phase: number;
  pulseSpeed: number;
  opacity: number;
  warm: boolean;
}

export interface FooterGrassBlade {
  xRatio: number;
  height: number;
  lean: number;
  phase: number;
  width: number;
  hasDew: boolean;
}

export interface FooterMote {
  xRatio: number;
  offsetFromBottom: number;
  speedX: number;
  speedY: number;
  radius: number;
  phase: number;
  opacity: number;
}

export interface FooterWindGust {
  xRatio: number;
  offsetFromBottom: number;
  length: number;
  speedX: number;
  amplitude: number;
  phase: number;
  opacity: number;
}

export interface InterpolatedSkyState {
  daySkyTop: [number, number, number];
  daySkyBottom: [number, number, number];
  nightSkyTop: [number, number, number];
  nightSkyBottom: [number, number, number];
  dayCloudRgb: [number, number, number];
  nightCloudRgb: [number, number, number];
  nightCloudRimRgb: [number, number, number];
  moonTintRgb: [number, number, number];
  dayCloudOpacityScale: number;
  nightCloudOpacityScale: number;
  cloudCount: number;
  cloudSpeedScale: number;
  starVisibility: number;
  moonAlpha: number;
  rainIntensity: number;
  fireflyIntensity: number;
  bloomGroundIntensity: number;
  dryGroundIntensity: number;
  windGroundIntensity: number;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpRgbToArray(
  current: [number, number, number],
  target: RgbTuple,
  t: number
): [number, number, number] {
  current[0] = lerp(current[0], target[0], t);
  current[1] = lerp(current[1], target[1], t);
  current[2] = lerp(current[2], target[2], t);
  return current;
}

export function mixRgb(a: RgbTuple | [number, number, number], b: RgbTuple | [number, number, number], t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function rgbCss(rgb: RgbTuple | [number, number, number], alpha = 1): string {
  const r = Math.round(rgb[0]);
  const g = Math.round(rgb[1]);
  const b = Math.round(rgb[2]);
  if (alpha >= 0.999) {
    return `rgb(${r}, ${g}, ${b})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function createInitialSkyState(preset: SeasonVisualPreset): InterpolatedSkyState {
  return {
    daySkyTop: [preset.daySkyTop[0], preset.daySkyTop[1], preset.daySkyTop[2]],
    daySkyBottom: [preset.daySkyBottom[0], preset.daySkyBottom[1], preset.daySkyBottom[2]],
    nightSkyTop: [preset.nightSkyTop[0], preset.nightSkyTop[1], preset.nightSkyTop[2]],
    nightSkyBottom: [preset.nightSkyBottom[0], preset.nightSkyBottom[1], preset.nightSkyBottom[2]],
    dayCloudRgb: [preset.dayCloudRgb[0], preset.dayCloudRgb[1], preset.dayCloudRgb[2]],
    nightCloudRgb: [preset.nightCloudRgb[0], preset.nightCloudRgb[1], preset.nightCloudRgb[2]],
    nightCloudRimRgb: [preset.nightCloudRimRgb[0], preset.nightCloudRimRgb[1], preset.nightCloudRimRgb[2]],
    moonTintRgb: [preset.moonTintRgb[0], preset.moonTintRgb[1], preset.moonTintRgb[2]],
    dayCloudOpacityScale: preset.dayCloudOpacityScale,
    nightCloudOpacityScale: preset.nightCloudOpacityScale,
    cloudCount: preset.cloudCount,
    cloudSpeedScale: preset.cloudSpeedScale,
    starVisibility: preset.starVisibility,
    moonAlpha: preset.moonAlpha,
    rainIntensity: preset.particleMode === 'rain' ? 1 : 0,
    fireflyIntensity: preset.nightFireflies ? 1 : 0,
    bloomGroundIntensity: preset.particleMode !== 'rain' && preset.key === 'bloom' ? 1 : 0,
    dryGroundIntensity: preset.particleMode !== 'rain' && preset.key === 'dry' ? 1 : 0,
    windGroundIntensity: preset.particleMode !== 'rain' && preset.key === 'autumn' ? 1 : 0,
  };
}

export function stepSkyState(
  state: InterpolatedSkyState,
  target: SeasonVisualPreset,
  step: number,
  weatherOverrides?: {
    cloudCount?: number;
    rainIntensity?: number;
  }
): void {
  lerpRgbToArray(state.daySkyTop, target.daySkyTop, step);
  lerpRgbToArray(state.daySkyBottom, target.daySkyBottom, step);
  lerpRgbToArray(state.nightSkyTop, target.nightSkyTop, step);
  lerpRgbToArray(state.nightSkyBottom, target.nightSkyBottom, step);
  lerpRgbToArray(state.dayCloudRgb, target.dayCloudRgb, step);
  lerpRgbToArray(state.nightCloudRgb, target.nightCloudRgb, step);
  lerpRgbToArray(state.nightCloudRimRgb, target.nightCloudRimRgb, step);
  lerpRgbToArray(state.moonTintRgb, target.moonTintRgb, step);

  state.dayCloudOpacityScale = lerp(state.dayCloudOpacityScale, target.dayCloudOpacityScale, step);
  state.nightCloudOpacityScale = lerp(state.nightCloudOpacityScale, target.nightCloudOpacityScale, step);
  state.cloudCount = lerp(state.cloudCount, weatherOverrides?.cloudCount ?? target.cloudCount, step);
  state.cloudSpeedScale = lerp(state.cloudSpeedScale, target.cloudSpeedScale, step);
  state.starVisibility = lerp(state.starVisibility, target.starVisibility, step);
  state.moonAlpha = lerp(state.moonAlpha, target.moonAlpha, step);

  const targetRain = weatherOverrides?.rainIntensity ?? (target.particleMode === 'rain' ? 1 : 0);
  const nonRainWeight = targetRain > 0.35 ? 0 : 1;
  state.rainIntensity = lerp(state.rainIntensity, targetRain, step);
  state.fireflyIntensity = lerp(state.fireflyIntensity, target.nightFireflies ? 1 : 0, step);
  state.bloomGroundIntensity = lerp(
    state.bloomGroundIntensity,
    target.key === 'bloom' ? nonRainWeight : 0,
    step
  );
  state.dryGroundIntensity = lerp(state.dryGroundIntensity, target.key === 'dry' ? nonRainWeight : 0, step);
  state.windGroundIntensity = lerp(
    state.windGroundIntensity,
    target.key === 'autumn' ? nonRainWeight : 0,
    step
  );
}

export function createStars(width: number, height: number): StarParticle[] {
  const count = Math.min(160, Math.max(40, Math.floor((width * height) / 10000)));
  const items: StarParticle[] = [];
  for (let i = 0; i < count; i++) {
    items.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.5,
      speedX: (Math.random() - 0.5) * 0.08,
      speedY: (Math.random() - 0.5) * 0.08,
      opacity: Math.random() * 0.7 + 0.3,
      hue: Math.random() * 360,
      twinkleSpeed: Math.random() * 0.015 + 0.008,
    });
  }
  return items;
}

export function createClouds(width: number, height: number, maxCount = 9, initialVisibleCount = 6): CloudEntity[] {
  const clouds: CloudEntity[] = [];
  let cumulusCursor = 0;

  for (let i = 0; i < maxCount; i++) {
    // Designate slots 2 and 6 as majestic towering Cumulonimbus formations mixed among Cumulus banks:
    // Slot 2 appears gently across all seasons; Slot 6 joins when sky cloud cover thickens (Rainy / Overcast).
    const isCumulonimbus = i === 2 || i === 6;
    const depth = isCumulonimbus
      ? i === 2
        ? 0.62
        : 0.86
      : 0.35 + ((i % 4) / 3) * 0.65;

    const baseW = isCumulonimbus
      ? (Math.random() * 90 + 340) * (0.85 + depth * 0.32)
      : (Math.random() * 140 + 250) * (0.76 + depth * 0.48);
    const baseH = isCumulonimbus
      ? baseW * 0.76
      : baseW * (0.52 + Math.random() * 0.08);

    const isUpperSky = i < 4 && !isCumulonimbus;
    const bandY = isCumulonimbus
      ? (i === 2 ? 0.04 + Math.random() * 0.1 : 0.1 + Math.random() * 0.12) * height
      : isUpperSky
        ? (0.03 + Math.random() * 0.18) * height
        : (0.18 + Math.random() * 0.24) * height;

    // Frame Cumulonimbus towers toward left/right flanks so Hero center headline remains airy
    const initX = isCumulonimbus
      ? i === 2
        ? width * (0.66 + Math.random() * 0.14)
        : width * (0.02 + Math.random() * 0.14)
      : Math.random() * (width + baseW * 0.7) - baseW * 0.35;

    const variant = isCumulonimbus ? (i === 2 ? 4 : 5) : cumulusCursor++ % 4;

    clouds.push({
      x: initX,
      y: bandY,
      width: baseW,
      height: baseH,
      speedX: (Math.random() * 0.075 + 0.04) * (0.65 + depth * 0.52),
      opacity: (Math.random() * 0.24 + (isCumulonimbus ? 0.56 : 0.52)) * (0.76 + depth * 0.28),
      visibility: i < initialVisibleCount ? 1 : 0,
      variant,
      depth,
      flipX: isCumulonimbus ? i === 6 : i % 2 === 1,
    });
  }
  return clouds;
}

export function createRainDrops(width: number, height: number): RainDrop[] {
  const count = Math.min(72, Math.max(26, Math.floor(width / 22)));
  const drops: RainDrop[] = [];
  for (let i = 0; i < count; i++) {
    const speedY = Math.random() * 6 + 9.5;
    drops.push({
      x: Math.random() * (width + 120) - 60,
      y: Math.random() * height,
      length: Math.random() * 14 + 12,
      speedY,
      speedX: -speedY * 0.14,
      opacity: Math.random() * 0.18 + 0.14,
      surfaceBias: Math.random(),
    });
  }
  return drops;
}

export function createFireflies(width: number): FireflyParticle[] {
  const count = Math.min(26, Math.max(12, Math.floor(width / 62)));
  const fireflies: FireflyParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Concentrate most fireflies low near #site-footer grass & lower #contact, with gentle sparse hover near form flanks
    const lowCluster = i % 3 !== 0;
    const zoneFactorY = lowCluster ? 0.02 + Math.random() * 0.44 : 0.36 + Math.random() * 0.56;
    fireflies.push({
      xRatio: 0.04 + Math.random() * 0.92,
      zoneFactorY,
      localX: (Math.random() - 0.5) * 18,
      localY: (Math.random() - 0.5) * 10,
      radius: Math.random() * 2 + 1.4,
      speedX: (Math.random() - 0.5) * 0.24,
      speedY: (Math.random() - 0.5) * 0.16,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: Math.random() * 0.03 + 0.018,
      opacity: Math.random() * 0.45 + 0.4,
      warm: i % 3 === 0,
    });
  }
  return fireflies;
}

export function createFooterGrassBlades(width: number): FooterGrassBlade[] {
  const tuftCount = Math.min(54, Math.max(24, Math.floor(width / 28)));
  const blades: FooterGrassBlade[] = [];
  for (let t = 0; t < tuftCount; t++) {
    const tuftCenter = (t + 0.5) / tuftCount + (Math.random() - 0.5) * (0.65 / tuftCount);
    const bladesInTuft = 3 + (t % 3); // 3–5 blades per clump
    for (let k = 0; k < bladesInTuft; k++) {
      const spread = (k - (bladesInTuft - 1) * 0.5) * (0.0055 + Math.random() * 0.003);
      const xRatio = Math.min(0.996, Math.max(0.004, tuftCenter + spread));
      const isShortFill = k === 0 || k === bladesInTuft - 1;
      blades.push({
        xRatio,
        height: isShortFill ? Math.random() * 9 + 7 : Math.random() * 14 + 13,
        lean: (k - (bladesInTuft - 1) * 0.5) * 0.18 + (Math.random() - 0.5) * 0.12,
        phase: t * 0.7 + k * 0.4 + Math.random() * 0.8,
        width: isShortFill ? 1.5 : 1.15,
        hasDew: k === 1 && t % 2 === 0,
      });
    }
  }
  return blades;
}

export function createFooterMotes(): FooterMote[] {
  const count = 26;
  const motes: FooterMote[] = [];
  for (let i = 0; i < count; i++) {
    motes.push({
      xRatio: Math.random(),
      offsetFromBottom: Math.random() * 58 + 4,
      speedX: Math.random() * 0.0005 + 0.0002,
      speedY: Math.random() * 0.14 + 0.05,
      radius: Math.random() * 1.4 + 0.9,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.35 + 0.28,
    });
  }
  return motes;
}

export function createFooterWindGusts(width: number): FooterWindGust[] {
  const gusts: FooterWindGust[] = [];
  for (let i = 0; i < 4; i++) {
    gusts.push({
      xRatio: i * 0.28 + Math.random() * 0.12,
      offsetFromBottom: 14 + i * 11 + Math.random() * 5,
      length: Math.min(220, Math.max(110, width * (0.12 + Math.random() * 0.08))),
      speedX: 0.0022 + Math.random() * 0.0014,
      amplitude: Math.random() * 3.5 + 2.5,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.14 + 0.14,
    });
  }
  return gusts;
}

export interface MoonPositionInput {
  width: number;
  height: number;
  scrollY: number;
  maxScrollY: number;
  timestamp: number;
  prefersReducedMotion: boolean;
  wibHourFloat: number;
}

export interface MoonPosition {
  x: number;
  y: number;
  angle: number;
  arcT: number;
}

export function computeMoonPosition({
  width,
  height,
  scrollY,
  maxScrollY,
  timestamp,
  prefersReducedMotion,
  wibHourFloat,
}: MoonPositionInput): MoonPosition {
  const scrollProgress = maxScrollY > 0 ? Math.min(1, Math.max(0, scrollY / maxScrollY)) : 0;
  const h = ((wibHourFloat % 24) + 24) % 24;

  // Map 18:00 -> 06:00 WIB to natural eastern -> western sky progress [0..1];
  // daytime Dark Mode preview gets a clean mid-eastern curve [0.12..0.40].
  const nightTime =
    h >= 18 || h < 6
      ? (h >= 18 ? h - 18 : h + 6) / 12
      : 0.12 + ((h - 6) / 12) * 0.28;

  const baseArc = 0.08 + nightTime * 0.38;
  const scrollArc = scrollProgress * 0.48;
  const liveDrift = prefersReducedMotion ? 0 : Math.sin(timestamp * 0.00009) * 0.018;
  const arcT = Math.min(0.94, Math.max(0.06, baseArc + scrollArc + liveDrift));

  const x = width * (0.84 - arcT * 0.66);
  const rawY = height * (0.245 - Math.sin(arcT * Math.PI) * 0.11);
  const y = Math.min(height * 0.42, Math.max(102, rawY));
  const angle = (arcT - 0.5) * 0.42;

  return { x, y, angle, arcT };
}
