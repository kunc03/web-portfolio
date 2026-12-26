export type SeasonKey = 'rainy' | 'bloom' | 'dry' | 'autumn';

export const SEASON_KEYS: readonly SeasonKey[] = ['rainy', 'bloom', 'dry', 'autumn'] as const;

export const SEASON_PREVIEW_COOKIE = 'mypkunc_season_preview';

export type RgbTuple = readonly [number, number, number];

export type ParticleMode = 'rain' | 'none';

export interface SeasonVisualPreset {
  key: SeasonKey;
  label: string;
  periodLabel: string;
  description: string;
  daySkyTop: RgbTuple;
  daySkyBottom: RgbTuple;
  nightSkyTop: RgbTuple;
  nightSkyBottom: RgbTuple;
  dayBgHex: string;
  nightBgHex: string;
  dayCloudRgb: RgbTuple;
  dayCloudOpacityScale: number;
  nightCloudRgb: RgbTuple;
  nightCloudRimRgb: RgbTuple;
  nightCloudOpacityScale: number;
  cloudCount: number;
  cloudSpeedScale: number;
  starVisibility: number;
  shootingStarRate: number;
  moonAlpha: number;
  moonTintRgb: RgbTuple;
  showBirds: boolean;
  nightFireflies: boolean;
  particleMode: ParticleMode;
  weatherClueDay: string;
  weatherClueNight: string;
  cursorDayRgba: string;
  cursorNightRgba: string;
}

export const SEASON_VISUALS: Record<SeasonKey, SeasonVisualPreset> = {
  rainy: {
    key: 'rainy',
    label: 'Rainy Season (Monsoon)',
    periodLabel: 'Dec – Feb (WIB)',
    description:
      'Peak tropical monsoon: dark Cumulonimbus clouds, rainfall, distant lightning, and pooled rainwater in the footer.',
    daySkyTop: [180, 198, 218],
    daySkyBottom: [226, 234, 244],
    nightSkyTop: [9, 15, 29],
    nightSkyBottom: [3, 7, 17],
    dayBgHex: '#e2eaf4',
    nightBgHex: '#030711',
    dayCloudRgb: [241, 245, 249],
    dayCloudOpacityScale: 1.15,
    nightCloudRgb: [30, 41, 59],
    nightCloudRimRgb: [148, 163, 184],
    nightCloudOpacityScale: 1.35,
    cloudCount: 9,
    cloudSpeedScale: 1.2,
    starVisibility: 0.15,
    shootingStarRate: 0,
    moonAlpha: 0.08,
    moonTintRgb: [186, 230, 253],
    showBirds: false,
    nightFireflies: false,
    particleMode: 'rain',
    weatherClueDay: 'Rainy Season · Overcast & Monsoon',
    weatherClueNight: 'Rainy Night · Storm Clouds & Rain',
    cursorDayRgba: 'rgba(125, 211, 252, 0.35)',
    cursorNightRgba: 'rgba(186, 230, 253, 0.28)',
  },
  bloom: {
    key: 'bloom',
    label: 'Transition I (Rainy → Dry)',
    periodLabel: 'Mar – May (WIB)',
    description:
      'Post-rain transition: crisp tropical blue sky, bright Cumulus clouds, daytime birds, and night fireflies near Contact & Footer.',
    daySkyTop: [148, 209, 245],
    daySkyBottom: [238, 247, 255],
    nightSkyTop: [13, 18, 42],
    nightSkyBottom: [4, 7, 20],
    dayBgHex: '#eef7ff',
    nightBgHex: '#040714',
    dayCloudRgb: [255, 255, 255],
    dayCloudOpacityScale: 0.95,
    nightCloudRgb: [30, 38, 68],
    nightCloudRimRgb: [199, 210, 254],
    nightCloudOpacityScale: 0.85,
    cloudCount: 6,
    cloudSpeedScale: 0.9,
    starVisibility: 0.82,
    shootingStarRate: 0.0025,
    moonAlpha: 0.22,
    moonTintRgb: [224, 231, 255],
    showBirds: true,
    nightFireflies: true,
    particleMode: 'none',
    weatherClueDay: 'Transition I · Fresh Breeze',
    weatherClueNight: 'Transition Night · Stars & Fireflies',
    cursorDayRgba: 'rgba(125, 211, 252, 0.36)',
    cursorNightRgba: 'rgba(199, 210, 254, 0.3)',
  },
  dry: {
    key: 'dry',
    label: 'Dry Season',
    periodLabel: 'Jun – Aug (WIB)',
    description:
      'Peak dry season: clear sunny skies with light clouds by day, and bright stars with meteor trails at night.',
    daySkyTop: [135, 206, 235],
    daySkyBottom: [224, 247, 250],
    nightSkyTop: [10, 14, 34],
    nightSkyBottom: [2, 4, 11],
    dayBgHex: '#e0f7fa',
    nightBgHex: '#02040b',
    dayCloudRgb: [255, 255, 255],
    dayCloudOpacityScale: 1.0,
    nightCloudRgb: [24, 34, 58],
    nightCloudRimRgb: [186, 230, 253],
    nightCloudOpacityScale: 0.78,
    cloudCount: 4,
    cloudSpeedScale: 0.85,
    starVisibility: 1.0,
    shootingStarRate: 0.0045,
    moonAlpha: 0.26,
    moonTintRgb: [224, 242, 254],
    showBirds: true,
    nightFireflies: false,
    particleMode: 'none',
    weatherClueDay: 'Dry Season · Clear Sunny Sky',
    weatherClueNight: 'Dry Night · Crisp Starry Sky',
    cursorDayRgba: 'rgba(255, 210, 50, 0.5)',
    cursorNightRgba: 'rgba(255, 255, 255, 0.38)',
  },
  autumn: {
    key: 'autumn',
    label: 'Transition II (Dry → Rainy)',
    periodLabel: 'Sep – Nov (WIB)',
    description:
      'Pre-monsoon transition: breezy golden skies and fast-drifting monsoon clouds across both Day and Night modes.',
    daySkyTop: [178, 210, 232],
    daySkyBottom: [253, 241, 224],
    nightSkyTop: [22, 14, 34],
    nightSkyBottom: [6, 4, 12],
    dayBgHex: '#fdf1e0',
    nightBgHex: '#06040c',
    dayCloudRgb: [255, 250, 244],
    dayCloudOpacityScale: 0.98,
    nightCloudRgb: [44, 30, 56],
    nightCloudRimRgb: [253, 230, 138],
    nightCloudOpacityScale: 0.95,
    cloudCount: 7,
    cloudSpeedScale: 1.5,
    starVisibility: 0.85,
    shootingStarRate: 0.002,
    moonAlpha: 0.24,
    moonTintRgb: [254, 243, 199],
    showBirds: true,
    nightFireflies: false,
    particleMode: 'none',
    weatherClueDay: 'Transition II · Warm Breezy Sky',
    weatherClueNight: 'Transition Night · Breezy Horizon',
    cursorDayRgba: 'rgba(251, 146, 60, 0.42)',
    cursorNightRgba: 'rgba(253, 230, 138, 0.3)',
  },
};

export function isValidSeasonKey(value: unknown): value is SeasonKey {
  return value === 'rainy' || value === 'bloom' || value === 'dry' || value === 'autumn';
}

export function getWibDateInfo(date = new Date()): { month: number; formatted: string } {
  const monthText = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    month: 'numeric',
  }).format(date);

  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);

  const monthNum = Number(monthText);
  return {
    month: Number.isFinite(monthNum) && monthNum >= 1 && monthNum <= 12 ? monthNum : date.getUTCMonth() + 1,
    formatted: `${formatted} WIB`,
  };
}

export function getWibHourFloat(date = new Date()): number {
  const shiftedMs = date.getTime() + 7 * 60 * 60 * 1000;
  const dayMs = ((shiftedMs % 86_400_000) + 86_400_000) % 86_400_000;
  return dayMs / 3_600_000;
}

export function getWibSeason(date = new Date()): SeasonKey {
  const { month } = getWibDateInfo(date);
  if (month === 12 || month === 1 || month === 2) return 'rainy';
  if (month >= 3 && month <= 5) return 'bloom';
  if (month >= 6 && month <= 8) return 'dry';
  return 'autumn';
}
