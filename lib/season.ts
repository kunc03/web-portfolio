import { cookies } from 'next/headers';
import { getDbPool, isDbConfigured } from '@/lib/db';
import { fetchGoogleCalendarSeason } from '@/lib/season-calendar';
import {
  DEFAULT_WEATHER_LATITUDE,
  DEFAULT_WEATHER_LOCATION,
  DEFAULT_WEATHER_LONGITUDE,
  fetchOpenMeteoWeather,
  resolveConfiguredWeatherLocation,
  type LiveWeatherData,
  type LiveWeatherResult,
} from '@/lib/season-weather';
import {
  getWibSeason,
  isValidSeasonKey,
  SEASON_PREVIEW_COOKIE,
  type SeasonKey,
} from '@/lib/season-presets';

export type SeasonMode = 'auto' | 'manual';

export interface SeasonSettings {
  mode: SeasonMode;
  manualSeason: SeasonKey;
  useGoogleCalendar: boolean;
  calendarId: string;
  icsUrl: string;
  useLiveWeather: boolean;
  weatherLocation: string;
  weatherLat: number;
  weatherLon: number;
}

export type SeasonResolutionSource = 'preview' | 'admin_manual' | 'google_calendar' | 'wib_fallback';

export interface ResolvedSeason {
  season: SeasonKey;
  source: SeasonResolutionSource;
  matchedEventTitle?: string;
  customClue?: string;
  calendarProvider?: 'ics' | 'api_v3';
  scannedEventsCount?: number;
  calendarError?: string;
  liveWeather?: LiveWeatherData | null;
  weatherError?: string;
}

const DEFAULT_LOCATION = resolveConfiguredWeatherLocation();

export const DEFAULT_SEASON_SETTINGS: SeasonSettings = {
  mode: 'auto',
  manualSeason: 'rainy',
  useGoogleCalendar: true,
  calendarId: '',
  icsUrl: '',
  useLiveWeather: true,
  weatherLocation: DEFAULT_LOCATION.locationName,
  weatherLat: DEFAULT_LOCATION.latitude,
  weatherLon: DEFAULT_LOCATION.longitude,
};

async function ensureSeasonSettingsTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS season_settings (
      settings_key TEXT PRIMARY KEY,
      mode TEXT NOT NULL DEFAULT 'auto',
      manual_season TEXT NOT NULL DEFAULT 'rainy',
      use_google_calendar BOOLEAN NOT NULL DEFAULT TRUE,
      calendar_id TEXT NOT NULL DEFAULT '',
      ics_url TEXT NOT NULL DEFAULT '',
      use_live_weather BOOLEAN NOT NULL DEFAULT TRUE,
      weather_location TEXT NOT NULL DEFAULT '${DEFAULT_WEATHER_LOCATION}',
      weather_lat DOUBLE PRECISION NOT NULL DEFAULT ${DEFAULT_WEATHER_LATITUDE},
      weather_lon DOUBLE PRECISION NOT NULL DEFAULT ${DEFAULT_WEATHER_LONGITUDE},
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    ALTER TABLE season_settings
    ADD COLUMN IF NOT EXISTS ics_url TEXT NOT NULL DEFAULT '',
    ADD COLUMN IF NOT EXISTS use_live_weather BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS weather_location TEXT NOT NULL DEFAULT '${DEFAULT_WEATHER_LOCATION}',
    ADD COLUMN IF NOT EXISTS weather_lat DOUBLE PRECISION NOT NULL DEFAULT ${DEFAULT_WEATHER_LATITUDE},
    ADD COLUMN IF NOT EXISTS weather_lon DOUBLE PRECISION NOT NULL DEFAULT ${DEFAULT_WEATHER_LONGITUDE};
  `);
}

async function seedSeasonSettingsIfEmpty() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO season_settings (
        settings_key,
        mode,
        manual_season,
        use_google_calendar,
        calendar_id,
        ics_url,
        use_live_weather,
        weather_location,
        weather_lat,
        weather_lon,
        updated_at
      )
      VALUES ('default', $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (settings_key) DO NOTHING
    `,
    [
      DEFAULT_SEASON_SETTINGS.mode,
      DEFAULT_SEASON_SETTINGS.manualSeason,
      DEFAULT_SEASON_SETTINGS.useGoogleCalendar,
      DEFAULT_SEASON_SETTINGS.calendarId,
      DEFAULT_SEASON_SETTINGS.icsUrl,
      DEFAULT_SEASON_SETTINGS.useLiveWeather,
      DEFAULT_SEASON_SETTINGS.weatherLocation,
      DEFAULT_SEASON_SETTINGS.weatherLat,
      DEFAULT_SEASON_SETTINGS.weatherLon,
    ]
  );
}

function normalizeMode(value: unknown): SeasonMode {
  return value === 'manual' ? 'manual' : 'auto';
}

function normalizeSeason(value: unknown, fallback: SeasonKey): SeasonKey {
  return isValidSeasonKey(value) ? value : fallback;
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'on' || value === 'true' || value === '1') return true;
  return false;
}

function normalizeCalendarId(value: unknown): string {
  const trimmed = String(value ?? '').trim();
  if (trimmed.length > 256) {
    throw new Error('Google Calendar ID maksimal 256 karakter');
  }
  return trimmed;
}

function normalizeIcsUrl(value: unknown): string {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.length > 1024) {
    throw new Error('Google Calendar .ics URL maksimal 1024 karakter');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      throw new Error('Google Calendar .ics URL harus menggunakan HTTPS');
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof Error && err.message.includes('HTTPS')) throw err;
    throw new Error('Google Calendar .ics URL harus berupa URL HTTPS yang valid');
  }
}

function normalizeWeatherLocation(value: unknown): string {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return DEFAULT_SEASON_SETTINGS.weatherLocation;
  return trimmed.slice(0, 64);
}

function normalizeWeatherCoord(value: unknown, fallback: number, min: number, max: number, label: string): number {
  const raw = String(value ?? '').trim();
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    throw new Error(`${label} harus berupa angka antara ${min} dan ${max}`);
  }
  return parsed;
}

export async function getSeasonSettings(): Promise<SeasonSettings> {
  if (!isDbConfigured()) return DEFAULT_SEASON_SETTINGS;

  try {
    await ensureSeasonSettingsTable();
    await seedSeasonSettingsIfEmpty();

    const pool = getDbPool();
    const { rows } = await pool.query<{
      mode: string;
      manual_season: string;
      use_google_calendar: boolean;
      calendar_id: string;
      ics_url: string;
      use_live_weather: boolean;
      weather_location: string;
      weather_lat: number;
      weather_lon: number;
    }>(
      `
        SELECT
          mode,
          manual_season,
          use_google_calendar,
          calendar_id,
          ics_url,
          use_live_weather,
          weather_location,
          weather_lat,
          weather_lon
        FROM season_settings
        WHERE settings_key = 'default'
        LIMIT 1
      `
    );

    const row = rows[0];
    if (!row) return DEFAULT_SEASON_SETTINGS;

    const coords = resolveConfiguredWeatherLocation({
      locationName: row.weather_location,
      latitude: row.weather_lat,
      longitude: row.weather_lon,
    });

    return {
      mode: normalizeMode(row.mode),
      manualSeason: normalizeSeason(row.manual_season, DEFAULT_SEASON_SETTINGS.manualSeason),
      useGoogleCalendar: row.use_google_calendar ?? DEFAULT_SEASON_SETTINGS.useGoogleCalendar,
      calendarId: (row.calendar_id ?? '').trim(),
      icsUrl: (row.ics_url ?? '').trim(),
      useLiveWeather: row.use_live_weather ?? DEFAULT_SEASON_SETTINGS.useLiveWeather,
      weatherLocation: coords.locationName,
      weatherLat: coords.latitude,
      weatherLon: coords.longitude,
    };
  } catch {
    return DEFAULT_SEASON_SETTINGS;
  }
}

export async function updateSeasonSettings(input: {
  mode: unknown;
  manualSeason: unknown;
  useGoogleCalendar: unknown;
  calendarId?: unknown;
  icsUrl?: unknown;
  clearIcsUrl?: boolean;
  useLiveWeather?: unknown;
  weatherLocation?: unknown;
  weatherLat?: unknown;
  weatherLon?: unknown;
}): Promise<SeasonSettings> {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureSeasonSettingsTable();

  const existing = await getSeasonSettings();
  const nextIcsUrl = input.clearIcsUrl
    ? ''
    : String(input.icsUrl ?? '').trim()
      ? normalizeIcsUrl(input.icsUrl)
      : existing.icsUrl;

  const next: SeasonSettings = {
    mode: normalizeMode(input.mode),
    manualSeason: normalizeSeason(input.manualSeason, DEFAULT_SEASON_SETTINGS.manualSeason),
    useGoogleCalendar: normalizeBoolean(input.useGoogleCalendar),
    calendarId: normalizeCalendarId(input.calendarId),
    icsUrl: nextIcsUrl,
    useLiveWeather:
      input.useLiveWeather === undefined ? existing.useLiveWeather : normalizeBoolean(input.useLiveWeather),
    weatherLocation: normalizeWeatherLocation(input.weatherLocation ?? existing.weatherLocation),
    weatherLat: normalizeWeatherCoord(input.weatherLat, existing.weatherLat, -90, 90, 'Latitude'),
    weatherLon: normalizeWeatherCoord(input.weatherLon, existing.weatherLon, -180, 180, 'Longitude'),
  };

  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO season_settings (
        settings_key,
        mode,
        manual_season,
        use_google_calendar,
        calendar_id,
        ics_url,
        use_live_weather,
        weather_location,
        weather_lat,
        weather_lon,
        updated_at
      )
      VALUES ('default', $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (settings_key)
      DO UPDATE SET
        mode = EXCLUDED.mode,
        manual_season = EXCLUDED.manual_season,
        use_google_calendar = EXCLUDED.use_google_calendar,
        calendar_id = EXCLUDED.calendar_id,
        ics_url = EXCLUDED.ics_url,
        use_live_weather = EXCLUDED.use_live_weather,
        weather_location = EXCLUDED.weather_location,
        weather_lat = EXCLUDED.weather_lat,
        weather_lon = EXCLUDED.weather_lon,
        updated_at = NOW()
    `,
    [
      next.mode,
      next.manualSeason,
      next.useGoogleCalendar,
      next.calendarId,
      next.icsUrl,
      next.useLiveWeather,
      next.weatherLocation,
      next.weatherLat,
      next.weatherLon,
    ]
  );

  return next;
}

export async function getSeasonPreviewCookie(): Promise<SeasonKey | null> {
  try {
    const raw = (await cookies()).get(SEASON_PREVIEW_COOKIE)?.value;
    return isValidSeasonKey(raw) ? raw : null;
  } catch {
    return null;
  }
}

export async function resolveActiveSeason(options?: {
  ignorePreviewCookie?: boolean;
  bypassCalendarCache?: boolean;
  bypassWeatherCache?: boolean;
}): Promise<ResolvedSeason> {
  if (!options?.ignorePreviewCookie) {
    const previewSeason = await getSeasonPreviewCookie();
    if (previewSeason) {
      return {
        season: previewSeason,
        source: 'preview',
        liveWeather: null,
      };
    }
  }

  const settings = await getSeasonSettings();
  const bypassWeather = options?.bypassWeatherCache ?? options?.bypassCalendarCache;

  const weatherPromise: Promise<LiveWeatherResult> = settings.useLiveWeather
    ? fetchOpenMeteoWeather({
        locationName: settings.weatherLocation,
        latitude: settings.weatherLat,
        longitude: settings.weatherLon,
        bypassCache: bypassWeather,
      })
    : Promise.resolve({ weather: null });

  if (settings.mode === 'manual') {
    const weatherResult = await weatherPromise;
    return {
      season: settings.manualSeason,
      source: 'admin_manual',
      liveWeather: weatherResult.weather,
      weatherError: weatherResult.error,
    };
  }

  const calendarPromise = settings.useGoogleCalendar
    ? fetchGoogleCalendarSeason({
        calendarId: settings.calendarId || undefined,
        icsUrl: settings.icsUrl || undefined,
        bypassCache: options?.bypassCalendarCache,
      })
    : Promise.resolve(null);

  const [calendarResult, weatherResult] = await Promise.all([calendarPromise, weatherPromise]);

  const calendarError = calendarResult?.error;
  const calendarProvider = calendarResult?.provider;
  const scannedEventsCount = calendarResult?.scannedEventsCount;

  if (calendarResult?.season) {
    return {
      season: calendarResult.season,
      source: 'google_calendar',
      matchedEventTitle: calendarResult.matchedEventTitle,
      customClue: calendarResult.customClue,
      calendarProvider,
      scannedEventsCount,
      liveWeather: weatherResult.weather,
      weatherError: weatherResult.error,
    };
  }

  return {
    season: getWibSeason(),
    source: 'wib_fallback',
    calendarProvider,
    scannedEventsCount,
    calendarError,
    liveWeather: weatherResult.weather,
    weatherError: weatherResult.error,
  };
}
