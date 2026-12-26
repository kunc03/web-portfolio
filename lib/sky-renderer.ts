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
  fogIntensity: number;
  fireflyIntensity: number;
  bloomGroundIntensity: number;
  dryGroundIntensity: number;
  windGroundIntensity: number;
  overcastDim: number;
  windBoost: number;
}

export interface SkyWeatherOverrides {
  cloudCount?: number;
  cloudSpeedScale?: number;
  dayCloudOpacityScale?: number;
  nightCloudOpacityScale?: number;
  rainIntensity?: number;
  fogIntensity?: number;
  starVisibility?: number;
  moonAlpha?: number;
  nightFireflies?: boolean;
  overcastDim?: number;
  windBoost?: number;
}

const OVERCAST_DAY_SKY_TOP: RgbTuple = [118, 133, 152];
const OVERCAST_DAY_SKY_BOTTOM: RgbTuple = [178, 189, 204];
const OVERCAST_NIGHT_SKY_TOP: RgbTuple = [9, 13, 24];
const OVERCAST_NIGHT_SKY_BOTTOM: RgbTuple = [21, 29, 46];
const OVERCAST_DAY_CLOUD: RgbTuple = [216, 223, 232];
const OVERCAST_NIGHT_CLOUD: RgbTuple = [31, 41, 61];
const OVERCAST_NIGHT_CLOUD_RIM: RgbTuple = [76, 92, 120];

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpRgbToArray(
  current: [number, number, number],
  target: RgbTuple | [number, number, number],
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

function resolveEffectiveSkyTargets(
  target: SeasonVisualPreset,
  weatherOverrides?: SkyWeatherOverrides
) {
  const overcastDim = Math.min(1, Math.max(0, weatherOverrides?.overcastDim ?? 0));
  const rainIntensity = weatherOverrides?.rainIntensity ?? (target.particleMode === 'rain' ? 1 : 0);
  const fogIntensity = Math.min(1, Math.max(0, weatherOverrides?.fogIntensity ?? 0));
  const windBoost = Math.min(1, Math.max(0, weatherOverrides?.windBoost ?? 0));
  const nonRainWeight = rainIntensity > 0.35 ? 0 : 1;

  const daySkyTop =
    overcastDim > 0
      ? mixRgb(target.daySkyTop, OVERCAST_DAY_SKY_TOP, overcastDim * 0.78)
      : target.daySkyTop;
  const daySkyBottom =
    overcastDim > 0
      ? mixRgb(target.daySkyBottom, OVERCAST_DAY_SKY_BOTTOM, overcastDim * 0.78)
      : target.daySkyBottom;
  const nightSkyTop =
    overcastDim > 0
      ? mixRgb(target.nightSkyTop, OVERCAST_NIGHT_SKY_TOP, overcastDim * 0.72)
      : target.nightSkyTop;
  const nightSkyBottom =
    overcastDim > 0
      ? mixRgb(target.nightSkyBottom, OVERCAST_NIGHT_SKY_BOTTOM, overcastDim * 0.72)
      : target.nightSkyBottom;
  const dayCloudRgb =
    overcastDim > 0
      ? mixRgb(target.dayCloudRgb, OVERCAST_DAY_CLOUD, overcastDim * 0.75)
      : target.dayCloudRgb;
  const nightCloudRgb =
    overcastDim > 0
      ? mixRgb(target.nightCloudRgb, OVERCAST_NIGHT_CLOUD, overcastDim * 0.72)
      : target.nightCloudRgb;
  const nightCloudRimRgb =
    overcastDim > 0
      ? mixRgb(target.nightCloudRimRgb, OVERCAST_NIGHT_CLOUD_RIM, overcastDim * 0.65)
      : target.nightCloudRimRgb;

  const bloomGroundIntensity =
    target.key === 'bloom'
      ? nonRainWeight
      : target.key === 'rainy'
        ? nonRainWeight * 0.85
        : 0;
  const dryGroundIntensity =
    target.key === 'dry' ? nonRainWeight * Math.max(0.15, 1 - overcastDim * 0.85) : 0;
  const windGroundIntensity =
    target.key === 'autumn'
      ? nonRainWeight
      : windBoost > 0.35
        ? nonRainWeight * Math.min(0.85, (windBoost - 0.35) / 0.65)
        : 0;

  return {
    daySkyTop,
    daySkyBottom,
    nightSkyTop,
    nightSkyBottom,
    dayCloudRgb,
    nightCloudRgb,
    nightCloudRimRgb,
    dayCloudOpacityScale: weatherOverrides?.dayCloudOpacityScale ?? target.dayCloudOpacityScale,
    nightCloudOpacityScale: weatherOverrides?.nightCloudOpacityScale ?? target.nightCloudOpacityScale,
    cloudCount: weatherOverrides?.cloudCount ?? target.cloudCount,
    cloudSpeedScale: weatherOverrides?.cloudSpeedScale ?? target.cloudSpeedScale,
    starVisibility: weatherOverrides?.starVisibility ?? target.starVisibility,
    moonAlpha: weatherOverrides?.moonAlpha ?? target.moonAlpha,
    rainIntensity,
    fogIntensity,
    fireflyIntensity: (weatherOverrides?.nightFireflies ?? target.nightFireflies) ? 1 : 0,
    bloomGroundIntensity,
    dryGroundIntensity,
    windGroundIntensity,
    overcastDim,
    windBoost,
  };
}

export function createInitialSkyState(
  preset: SeasonVisualPreset,
  weatherOverrides?: SkyWeatherOverrides
): InterpolatedSkyState {
  const effective = resolveEffectiveSkyTargets(preset, weatherOverrides);
  return {
    daySkyTop: [effective.daySkyTop[0], effective.daySkyTop[1], effective.daySkyTop[2]],
    daySkyBottom: [effective.daySkyBottom[0], effective.daySkyBottom[1], effective.daySkyBottom[2]],
    nightSkyTop: [effective.nightSkyTop[0], effective.nightSkyTop[1], effective.nightSkyTop[2]],
    nightSkyBottom: [effective.nightSkyBottom[0], effective.nightSkyBottom[1], effective.nightSkyBottom[2]],
    dayCloudRgb: [effective.dayCloudRgb[0], effective.dayCloudRgb[1], effective.dayCloudRgb[2]],
    nightCloudRgb: [effective.nightCloudRgb[0], effective.nightCloudRgb[1], effective.nightCloudRgb[2]],
    nightCloudRimRgb: [
      effective.nightCloudRimRgb[0],
      effective.nightCloudRimRgb[1],
      effective.nightCloudRimRgb[2],
    ],
    moonTintRgb: [preset.moonTintRgb[0], preset.moonTintRgb[1], preset.moonTintRgb[2]],
    dayCloudOpacityScale: effective.dayCloudOpacityScale,
    nightCloudOpacityScale: effective.nightCloudOpacityScale,
    cloudCount: effective.cloudCount,
    cloudSpeedScale: effective.cloudSpeedScale,
    starVisibility: effective.starVisibility,
    moonAlpha: effective.moonAlpha,
    rainIntensity: effective.rainIntensity,
    fogIntensity: effective.fogIntensity,
    fireflyIntensity: effective.fireflyIntensity,
    bloomGroundIntensity: effective.bloomGroundIntensity,
    dryGroundIntensity: effective.dryGroundIntensity,
    windGroundIntensity: effective.windGroundIntensity,
    overcastDim: effective.overcastDim,
    windBoost: effective.windBoost,
  };
}

export function stepSkyState(
  state: InterpolatedSkyState,
  target: SeasonVisualPreset,
  step: number,
  weatherOverrides?: SkyWeatherOverrides
): void {
  const effective = resolveEffectiveSkyTargets(target, weatherOverrides);
  lerpRgbToArray(state.daySkyTop, effective.daySkyTop, step);
  lerpRgbToArray(state.daySkyBottom, effective.daySkyBottom, step);
  lerpRgbToArray(state.nightSkyTop, effective.nightSkyTop, step);
  lerpRgbToArray(state.nightSkyBottom, effective.nightSkyBottom, step);
  lerpRgbToArray(state.dayCloudRgb, effective.dayCloudRgb, step);
  lerpRgbToArray(state.nightCloudRgb, effective.nightCloudRgb, step);
  lerpRgbToArray(state.nightCloudRimRgb, effective.nightCloudRimRgb, step);
  lerpRgbToArray(state.moonTintRgb, target.moonTintRgb, step);

  state.dayCloudOpacityScale = lerp(state.dayCloudOpacityScale, effective.dayCloudOpacityScale, step);
  state.nightCloudOpacityScale = lerp(
    state.nightCloudOpacityScale,
    effective.nightCloudOpacityScale,
    step
  );
  state.cloudCount = lerp(state.cloudCount, effective.cloudCount, step);
  state.cloudSpeedScale = lerp(state.cloudSpeedScale, effective.cloudSpeedScale, step);
  state.starVisibility = lerp(state.starVisibility, effective.starVisibility, step);
  state.moonAlpha = lerp(state.moonAlpha, effective.moonAlpha, step);
  state.rainIntensity = lerp(state.rainIntensity, effective.rainIntensity, step);
  state.fogIntensity = lerp(state.fogIntensity, effective.fogIntensity, step);
  state.fireflyIntensity = lerp(state.fireflyIntensity, effective.fireflyIntensity, step);
  state.bloomGroundIntensity = lerp(state.bloomGroundIntensity, effective.bloomGroundIntensity, step);
  state.dryGroundIntensity = lerp(state.dryGroundIntensity, effective.dryGroundIntensity, step);
  state.windGroundIntensity = lerp(state.windGroundIntensity, effective.windGroundIntensity, step);
  state.overcastDim = lerp(state.overcastDim, effective.overcastDim, step);
  state.windBoost = lerp(state.windBoost, effective.windBoost, step);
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
