import { type SeasonKey, type SeasonVisualPreset } from '@/lib/season-presets';

export const SEASON_WEATHER_CACHE_TAG = 'season-weather';

export const DEFAULT_WEATHER_LOCATION = 'Pekalongan';
export const DEFAULT_WEATHER_LATITUDE = -6.8898;
export const DEFAULT_WEATHER_LONGITUDE = 109.6746;

export type WeatherConditionCategory =
  | 'clear'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'storm';

export interface LiveWeatherData {
  locationName: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  apparentTempC: number;
  humidityPct: number;
  cloudCoverPct: number;
  precipitationMm: number;
  windKmh: number;
  wmoCode: number;
  conditionCategory: WeatherConditionCategory;
  conditionLabel: string;
  isRainingNow: boolean;
  isStormNow: boolean;
  observedAt: string;
}

export interface LiveWeatherResult {
  weather: LiveWeatherData | null;
  error?: string;
}

export interface WeatherSkyTarget {
  cloudCount: number;
  cloudSpeedScale: number;
  dayCloudOpacityScale: number;
  nightCloudOpacityScale: number;
  rainIntensity: number;
  lightningMultiplier: number;
  fogIntensity: number;
  starVisibility: number;
  moonAlpha: number;
  nightFireflies: boolean;
  overcastDim: number;
  windBoost: number;
  showBirds: boolean;
}

interface OpenMeteoCurrentPayload {
  time?: string;
  temperature_2m?: number;
  apparent_temperature?: number;
  relative_humidity_2m?: number;
  precipitation?: number;
  rain?: number;
  weather_code?: number;
  cloud_cover?: number;
  wind_speed_10m?: number;
}

interface OpenMeteoResponse {
  current?: OpenMeteoCurrentPayload;
  error?: boolean;
  reason?: string;
}

const WMO_WEATHER_TABLE: Record<number, { category: WeatherConditionCategory; label: string }> = {
  0: { category: 'clear', label: 'Clear Sky' },
  1: { category: 'clear', label: 'Mainly Clear' },
  2: { category: 'partly_cloudy', label: 'Partly Cloudy' },
  3: { category: 'cloudy', label: 'Overcast' },
  45: { category: 'fog', label: 'Misty' },
  48: { category: 'fog', label: 'Foggy' },
  51: { category: 'rain', label: 'Light Drizzle' },
  53: { category: 'rain', label: 'Drizzle' },
  55: { category: 'rain', label: 'Dense Drizzle' },
  56: { category: 'rain', label: 'Freezing Drizzle' },
  57: { category: 'rain', label: 'Heavy Drizzle' },
  61: { category: 'rain', label: 'Light Rain' },
  63: { category: 'rain', label: 'Rain' },
  65: { category: 'rain', label: 'Heavy Rain' },
  66: { category: 'rain', label: 'Cold Rain' },
  67: { category: 'rain', label: 'Heavy Cold Rain' },
  71: { category: 'cloudy', label: 'Light Flurries' },
  73: { category: 'cloudy', label: 'Flurries' },
  75: { category: 'cloudy', label: 'Heavy Flurries' },
  77: { category: 'cloudy', label: 'Ice Grains' },
  80: { category: 'rain', label: 'Rain Showers' },
  81: { category: 'rain', label: 'Moderate Showers' },
  82: { category: 'rain', label: 'Heavy Showers' },
  85: { category: 'cloudy', label: 'Squalls' },
  86: { category: 'cloudy', label: 'Heavy Squalls' },
  95: { category: 'storm', label: 'Thunderstorm' },
  96: { category: 'storm', label: 'Thunderstorm' },
  99: { category: 'storm', label: 'Severe Storm' },
};

/**
 * Maps WMO weather interpretation code into a UI label and atmosphere category.
 */
export function mapWmoWeatherCode(code: number): { category: WeatherConditionCategory; label: string } {
  const normalized = Math.trunc(code);
  const direct = WMO_WEATHER_TABLE[normalized];
  if (direct) return direct;
  if (normalized >= 95) return { category: 'storm', label: 'Thunderstorm' };
  if (normalized >= 51) return { category: 'rain', label: 'Rain' };
  if (normalized >= 45) return { category: 'fog', label: 'Foggy' };
  if (normalized >= 2) return { category: 'cloudy', label: 'Cloudy' };
  return { category: 'clear', label: 'Clear Sky' };
}

function clampCoordinate(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function resolveConfiguredWeatherLocation(options?: {
  locationName?: string;
  latitude?: number;
  longitude?: number;
}): { locationName: string; latitude: number; longitude: number } {
  const rawName = (options?.locationName ?? process.env.WEATHER_LOCATION ?? '').trim();
  const locationName = rawName ? rawName.slice(0, 64) : DEFAULT_WEATHER_LOCATION;

  const envLat = process.env.WEATHER_LATITUDE;
  const envLon = process.env.WEATHER_LONGITUDE;
  const latitude = clampCoordinate(options?.latitude ?? envLat, DEFAULT_WEATHER_LATITUDE, -90, 90);
  const longitude = clampCoordinate(options?.longitude ?? envLon, DEFAULT_WEATHER_LONGITUDE, -180, 180);

  return { locationName, latitude, longitude };
}

/**
 * Combines the seasonal visual preset with optional real-time Open-Meteo telemetry
 * so clouds react to cloud cover and unexpected rain/storms trigger rain streaks cleanly.
 */
export function resolveWeatherSkyTarget(
  preset: SeasonVisualPreset,
  season: SeasonKey,
  weather?: LiveWeatherData | null
): WeatherSkyTarget {
  const baseRain = preset.particleMode === 'rain' ? 1 : 0;
  if (!weather) {
    return {
      cloudCount: preset.cloudCount,
      cloudSpeedScale: preset.cloudSpeedScale,
      dayCloudOpacityScale: preset.dayCloudOpacityScale,
      nightCloudOpacityScale: preset.nightCloudOpacityScale,
      rainIntensity: baseRain,
      lightningMultiplier: season === 'rainy' ? 1 : 0,
      fogIntensity: 0,
      starVisibility: preset.starVisibility,
      moonAlpha: preset.moonAlpha,
      nightFireflies: preset.nightFireflies,
      overcastDim: 0,
      windBoost: 0,
      showBirds: preset.showBirds,
    };
  }

  const cloudFrac = Math.min(1, Math.max(0, (weather.cloudCoverPct ?? 0) / 100));
  const windKmh = Math.max(0, weather.windKmh ?? 0);
  const category = weather.conditionCategory;

  let rainIntensity = 0;
  let lightningMultiplier = 0;
  if (weather.isStormNow || category === 'storm') {
    rainIntensity = 1;
    lightningMultiplier = weather.precipitationMm >= 5 ? 2.4 : 2.0;
  } else if (weather.isRainingNow || category === 'rain') {
    if (weather.precipitationMm >= 2.5) {
      rainIntensity = 1;
    } else if (weather.precipitationMm >= 0.5) {
      rainIntensity = 0.78;
    } else {
      rainIntensity = 0.52;
    }
  }

  let cloudCount: number;
  let overcastDim = 0;
  let dayCloudOpacityScale = preset.dayCloudOpacityScale;
  let nightCloudOpacityScale = preset.nightCloudOpacityScale;
  let fogIntensity = 0;
  let starVisibility = preset.starVisibility;
  let moonAlpha = preset.moonAlpha;

  if (category === 'storm' || weather.isStormNow) {
    cloudCount = Math.min(9, Math.max(8, Math.round(7 + cloudFrac * 2)));
    overcastDim = Math.max(0.85, cloudFrac);
    dayCloudOpacityScale = 1.15;
    nightCloudOpacityScale = 0.85;
    fogIntensity = weather.precipitationMm >= 5 ? 0.28 : 0.18;
    starVisibility = 0;
    moonAlpha = 0.02;
  } else if (category === 'rain' || weather.isRainingNow) {
    cloudCount = Math.min(9, Math.max(6, Math.round(5 + cloudFrac * 4)));
    overcastDim = Math.max(0.65, cloudFrac * 0.9);
    dayCloudOpacityScale = 1.05;
    nightCloudOpacityScale = 0.74;
    fogIntensity = weather.precipitationMm >= 2.5 ? 0.22 : 0.12;
    starVisibility = 0;
    moonAlpha = 0.03;
  } else if (category === 'fog') {
    cloudCount = Math.min(8, Math.max(5, Math.round(4 + cloudFrac * 4)));
    overcastDim = Math.max(0.45, cloudFrac * 0.7);
    dayCloudOpacityScale = 0.88;
    nightCloudOpacityScale = 0.52;
    fogIntensity = 0.85;
    starVisibility = 0;
    moonAlpha = 0.08;
  } else if (category === 'cloudy') {
    cloudCount = Math.min(9, Math.max(6, Math.round(5 + cloudFrac * 4)));
    overcastDim = Math.max(0.5, cloudFrac * 0.85);
    dayCloudOpacityScale = 0.96 + cloudFrac * 0.16;
    nightCloudOpacityScale = 0.62 + cloudFrac * 0.2;
    fogIntensity = weather.cloudCoverPct >= 95 && windKmh < 8 ? 0.12 : 0;
    starVisibility =
      weather.cloudCoverPct >= 80 || weather.conditionLabel === 'Overcast'
        ? 0
        : Math.max(0, Number(((0.8 - cloudFrac) * 0.55).toFixed(2)));
    moonAlpha =
      weather.cloudCoverPct >= 80 || weather.conditionLabel === 'Overcast'
        ? Math.max(0.04, Number((0.28 - cloudFrac * 0.24).toFixed(2)))
        : Math.max(0.08, Number((0.65 - cloudFrac * 0.65).toFixed(2)));
  } else if (category === 'partly_cloudy') {
    cloudCount = Math.min(6, Math.max(3, Math.round(2 + cloudFrac * 4)));
    overcastDim = cloudFrac * 0.25;
    dayCloudOpacityScale = 0.78 + cloudFrac * 0.22;
    nightCloudOpacityScale = 0.38 + cloudFrac * 0.22;
    starVisibility = Math.max(0.25, Number((1 - cloudFrac * 0.85).toFixed(2)));
    moonAlpha = Math.max(0.3, Number((0.92 - cloudFrac * 0.55).toFixed(2)));
  } else {
    cloudCount = Math.min(2, Math.max(0, Math.round(cloudFrac * 2)));
    overcastDim = 0;
    dayCloudOpacityScale = 0.55;
    nightCloudOpacityScale = 0.28;
    starVisibility = 1;
    moonAlpha = 0.95;
  }

  const baseWindSpeedScale = Math.min(1.85, Math.max(0.35, 0.35 + (windKmh / 25) * 0.9));
  const cloudSpeedScale = Number(
    (category === 'storm' || weather.isStormNow
      ? Math.min(2.1, baseWindSpeedScale + 0.35)
      : baseWindSpeedScale
    ).toFixed(2)
  );
  const windBoost = Number(
    (category === 'storm' || weather.isStormNow
      ? Math.max(0.85, Math.min(1, windKmh / 25))
      : Math.min(1, windKmh / 30)
    ).toFixed(2)
  );
  const nightFireflies =
    preset.nightFireflies && rainIntensity < 0.25 && category !== 'fog' && windKmh < 24;
  const showBirds =
    rainIntensity === 0 &&
    !weather.isRainingNow &&
    !weather.isStormNow &&
    category !== 'fog' &&
    (category === 'clear' || category === 'partly_cloudy' || (preset.showBirds && weather.cloudCoverPct < 80));

  return {
    cloudCount,
    cloudSpeedScale,
    dayCloudOpacityScale,
    nightCloudOpacityScale,
    rainIntensity,
    lightningMultiplier,
    fogIntensity,
    starVisibility,
    moonAlpha,
    nightFireflies,
    overcastDim,
    windBoost,
    showBirds,
  };
}

/**
 * Fetches live current weather conditions from Open-Meteo (free, no API key required).
 * Uses a 3-second timeout and 15-minute Next.js cache by default so it never slows down SSR.
 */
export async function fetchOpenMeteoWeather(options?: {
  locationName?: string;
  latitude?: number;
  longitude?: number;
  bypassCache?: boolean;
}): Promise<LiveWeatherResult> {
  const coords = resolveConfiguredWeatherLocation(options);

  const endpoint = new URL('https://api.open-meteo.com/v1/forecast');
  endpoint.searchParams.set('latitude', coords.latitude.toFixed(4));
  endpoint.searchParams.set('longitude', coords.longitude.toFixed(4));
  endpoint.searchParams.set(
    'current',
    'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,rain,weather_code,cloud_cover,wind_speed_10m'
  );
  endpoint.searchParams.set('timezone', 'Asia/Jakarta');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
      ...(options?.bypassCache
        ? { cache: 'no-store' as const }
        : { next: { revalidate: 900, tags: [SEASON_WEATHER_CACHE_TAG] } }),
    });

    if (!response.ok) {
      return {
        weather: null,
        error: `Open-Meteo HTTP ${response.status}`,
      };
    }

    const payload = (await response.json()) as OpenMeteoResponse;
    if (payload.error || !payload.current) {
      return {
        weather: null,
        error: payload.reason || 'Data cuaca Open-Meteo tidak lengkap',
      };
    }

    const cur = payload.current;
    const wmoCode = Number(cur.weather_code ?? 0);
    const mapped = mapWmoWeatherCode(wmoCode);
    const precipitationMm = Math.max(0, Number(cur.precipitation ?? cur.rain ?? 0));
    const isStormNow = mapped.category === 'storm';
    const isRainingNow =
      isStormNow || mapped.category === 'rain' || Number(cur.rain ?? 0) > 0.1 || precipitationMm >= 0.2;

    return {
      weather: {
        locationName: coords.locationName,
        latitude: coords.latitude,
        longitude: coords.longitude,
        temperatureC: Number(cur.temperature_2m ?? 28),
        apparentTempC: Number(cur.apparent_temperature ?? cur.temperature_2m ?? 28),
        humidityPct: Math.min(100, Math.max(0, Math.round(Number(cur.relative_humidity_2m ?? 70)))),
        cloudCoverPct: Math.min(100, Math.max(0, Math.round(Number(cur.cloud_cover ?? 50)))),
        precipitationMm,
        windKmh: Math.max(0, Number(cur.wind_speed_10m ?? 0)),
        wmoCode: Math.trunc(wmoCode),
        conditionCategory: mapped.category,
        conditionLabel: mapped.label,
        isRainingNow,
        isStormNow,
        observedAt: String(cur.time ?? ''),
      },
    };
  } catch (err) {
    return {
      weather: null,
      error: err instanceof Error ? err.message : 'Gagal mengakses Open-Meteo API',
    };
  } finally {
    clearTimeout(timer);
  }
}

export function normalizeReverseGeocodedCity(rawName: unknown): string {
  const cleaned = String(rawName ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:Kota\s+Administrasi|Kota|Daerah\s+Khusus\s+Ibukota)\s+/i, '');
  return cleaned.slice(0, 48).trim();
}

export function extractCityFromBigDataCloud(payload: {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
}): string {
  return (
    normalizeReverseGeocodedCity(payload.city) ||
    normalizeReverseGeocodedCity(payload.locality) ||
    normalizeReverseGeocodedCity(payload.principalSubdivision)
  );
}

export function extractCityFromNominatim(payload: {
  name?: string;
  address?: {
    city?: string;
    town?: string;
    municipality?: string;
    county?: string;
    state_district?: string;
    state?: string;
  };
}): string {
  const addr = payload.address;
  return (
    normalizeReverseGeocodedCity(addr?.city) ||
    normalizeReverseGeocodedCity(addr?.town) ||
    normalizeReverseGeocodedCity(addr?.municipality) ||
    normalizeReverseGeocodedCity(addr?.county) ||
    normalizeReverseGeocodedCity(addr?.state_district) ||
    normalizeReverseGeocodedCity(addr?.state) ||
    normalizeReverseGeocodedCity(payload.name)
  );
}

/**
 * Resolves a human-readable city/regency name from GPS coordinates without requiring API keys.
 * Tries BigDataCloud first and falls back to OpenStreetMap Nominatim, returning `'Current Location'` if unavailable.
 */
export async function reverseGeocodeCity(latitude: number, longitude: number): Promise<string> {
  const safeLat = clampCoordinate(latitude, DEFAULT_WEATHER_LATITUDE, -90, 90);
  const safeLon = clampCoordinate(longitude, DEFAULT_WEATHER_LONGITUDE, -180, 180);

  const tryFetchJson = async (url: string, headers?: Record<string, string>) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json', ...headers },
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  const bdcUrl = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
  bdcUrl.searchParams.set('latitude', safeLat.toFixed(4));
  bdcUrl.searchParams.set('longitude', safeLon.toFixed(4));
  bdcUrl.searchParams.set('localityLanguage', 'en');

  const bdcJson = (await tryFetchJson(bdcUrl.toString())) as {
    city?: string;
    locality?: string;
    principalSubdivision?: string;
  } | null;

  if (bdcJson) {
    const bdcCity = extractCityFromBigDataCloud(bdcJson);
    if (bdcCity) return bdcCity;
  }

  const nomUrl = new URL('https://nominatim.openstreetmap.org/reverse');
  nomUrl.searchParams.set('lat', safeLat.toFixed(4));
  nomUrl.searchParams.set('lon', safeLon.toFixed(4));
  nomUrl.searchParams.set('format', 'jsonv2');
  nomUrl.searchParams.set('zoom', '10');
  nomUrl.searchParams.set('accept-language', 'en');

  const nomJson = (await tryFetchJson(nomUrl.toString(), {
    'User-Agent': 'mypkunc-portfolio-admin/1.0',
  })) as {
    name?: string;
    address?: {
      city?: string;
      town?: string;
      municipality?: string;
      county?: string;
      state_district?: string;
      state?: string;
    };
  } | null;

  if (nomJson) {
    const nomCity = extractCityFromNominatim(nomJson);
    if (nomCity) return nomCity;
  }

  return 'Current Location';
}
