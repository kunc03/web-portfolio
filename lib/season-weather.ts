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
  rainIntensity: number;
  lightningMultiplier: number;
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
      rainIntensity: baseRain,
      lightningMultiplier: season === 'rainy' ? 1 : 0,
      showBirds: preset.showBirds,
    };
  }

  let cloudBoost = 0;
  if (weather.isStormNow) cloudBoost = 3;
  else if (weather.cloudCoverPct >= 80) cloudBoost = 2;
  else if (weather.cloudCoverPct >= 50) cloudBoost = 1;
  else if (weather.cloudCoverPct <= 15 && season !== 'rainy') cloudBoost = -2;

  const cloudCount = Math.min(9, Math.max(2, preset.cloudCount + cloudBoost));

  let rainIntensity = baseRain;
  if (weather.isStormNow) {
    rainIntensity = 1;
  } else if (weather.isRainingNow) {
    rainIntensity = Math.max(baseRain, weather.precipitationMm >= 2.5 ? 1 : 0.78);
  }

  const lightningMultiplier = weather.isStormNow ? 2.2 : season === 'rainy' ? 1 : 0;
  const showBirds = preset.showBirds && !weather.isRainingNow && !weather.isStormNow;

  return {
    cloudCount,
    rainIntensity,
    lightningMultiplier,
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
