import { selectActiveSeasonFromIcs } from '@/lib/season-ics';
import { isValidSeasonKey, type SeasonKey } from '@/lib/season-presets';

export const SEASON_CALENDAR_CACHE_TAG = 'season-calendar';

interface GoogleCalendarBoundary {
  date?: string;
  dateTime?: string;
}

interface GoogleCalendarEventItem {
  id?: string;
  status?: string;
  summary?: string;
  description?: string;
  start?: GoogleCalendarBoundary;
  end?: GoogleCalendarBoundary;
}

interface GoogleCalendarListResponse {
  items?: GoogleCalendarEventItem[];
}

export interface CalendarSeasonResult {
  season: SeasonKey | null;
  matchedEventTitle?: string;
  customClue?: string;
  provider?: 'ics' | 'api_v3';
  scannedEventsCount?: number;
  error?: string;
}

export function isGoogleCalendarIcsConfigured(icsUrlOverride?: string): boolean {
  const raw = (icsUrlOverride ?? process.env.GOOGLE_CALENDAR_ICS_URL ?? '').trim();
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isGoogleCalendarEnvConfigured(calendarIdOverride?: string): boolean {
  const calendarId = (calendarIdOverride ?? process.env.GOOGLE_CALENDAR_ID ?? '').trim();
  const apiKey = (process.env.GOOGLE_CALENDAR_API_KEY ?? '').trim();
  return Boolean(calendarId && apiKey);
}

/**
 * Parses a season key from an event title or description.
 * Explicit tags like `[SEASON:RAINY]` or `season:bloom` take priority over general keywords.
 */
export function parseSeasonFromEventText(summary?: string, description?: string): SeasonKey | null {
  const combined = `${summary ?? ''}\n${description ?? ''}`.trim();
  if (!combined) return null;

  const explicitMatch = combined.match(/(?:\[\s*SEASON\s*:\s*([a-z0-9_]+)\s*\]|\bseason\s*:\s*([a-z0-9_]+)\b)/i);
  const explicitToken = (explicitMatch?.[1] ?? explicitMatch?.[2] ?? '').toLowerCase();
  if (explicitToken === 'hujan' || explicitToken === 'winter') return 'rainy';
  if (explicitToken === 'spring' || explicitToken === 'pancaroba1' || explicitToken === 'pancaroba_1' || explicitToken === 'transition1') {
    return 'bloom';
  }
  if (explicitToken === 'kemarau' || explicitToken === 'summer') return 'dry';
  if (explicitToken === 'pancaroba2' || explicitToken === 'pancaroba_2' || explicitToken === 'transition2') {
    return 'autumn';
  }
  if (isValidSeasonKey(explicitToken)) return explicitToken;

  const lower = combined.toLowerCase();
  if (/\b(rainy|hujan|monsoon|wet)\b/.test(lower)) return 'rainy';
  if (/\b(bloom|semi|spring|sakura|pancaroba\s*(1|i|awal))\b/.test(lower)) return 'bloom';
  if (/\b(dry|kemarau|summer|sunny|panas)\b/.test(lower)) return 'dry';
  if (/\b(autumn|gugur|fall|momiji|pancaroba\s*(2|ii|akhir))\b/.test(lower)) return 'autumn';

  return null;
}

/**
 * Optional short weather clue override inside event description:
 * e.g. `[CLUE: Heavy Rain · Pekalongan]` or `CLUE: Clear Night Sky`.
 */
export function parseClueFromEventText(description?: string): string | undefined {
  const text = (description ?? '').trim();
  if (!text) return undefined;

  const match = text.match(/(?:\[\s*CLUE\s*:\s*([^\]]+)\]|(?:^|\n)\s*CLUE\s*:\s*([^\n]+))/i);
  const raw = (match?.[1] ?? match?.[2] ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (!raw) return undefined;
  return raw.slice(0, 48);
}

/**
 * Converts Google Calendar `date` (all-day in Asia/Jakarta +07:00) or `dateTime` into epoch ms.
 */
export function parseCalendarBoundaryMs(boundary?: GoogleCalendarBoundary): number | null {
  if (!boundary) return null;
  if (boundary.dateTime) {
    const parsed = Date.parse(boundary.dateTime);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (boundary.date && /^\d{4}-\d{2}-\d{2}$/.test(boundary.date)) {
    const parsed = Date.parse(`${boundary.date}T00:00:00+07:00`);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

async function fetchWithTimeout(
  url: string,
  options: { bypassCache?: boolean; accept?: string }
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);

  try {
    return await fetch(url, {
      method: 'GET',
      headers: options.accept ? { Accept: options.accept } : undefined,
      signal: controller.signal,
      ...(options.bypassCache
        ? { cache: 'no-store' as const }
        : { next: { revalidate: 900, tags: [SEASON_CALENDAR_CACHE_TAG] } }),
    });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchIcsCalendarSeason(options: {
  icsUrl: string;
  now: Date;
  bypassCache?: boolean;
}): Promise<CalendarSeasonResult> {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(options.icsUrl.trim());
    if (parsedUrl.protocol !== 'https:') {
      return { season: null, provider: 'ics', error: 'URL .ics harus menggunakan HTTPS' };
    }
  } catch {
    return { season: null, provider: 'ics', error: 'Format URL .ics tidak valid' };
  }

  try {
    const response = await fetchWithTimeout(parsedUrl.toString(), {
      bypassCache: options.bypassCache,
      accept: 'text/calendar, text/plain',
    });

    if (!response.ok) {
      return {
        season: null,
        provider: 'ics',
        error: `Google Calendar .ics HTTP ${response.status}`,
      };
    }

    const icsText = await response.text();
    const result = selectActiveSeasonFromIcs(
      icsText,
      options.now.getTime(),
      parseSeasonFromEventText,
      parseClueFromEventText
    );

    return {
      season: result.season,
      matchedEventTitle: result.matchedEventTitle,
      customClue: result.customClue,
      scannedEventsCount: result.scannedEventsCount,
      provider: 'ics',
    };
  } catch (err) {
    return {
      season: null,
      provider: 'ics',
      error: err instanceof Error ? err.message : 'Gagal membaca feed .ics Google Calendar',
    };
  }
}

export async function fetchGoogleCalendarSeason(options?: {
  calendarId?: string;
  icsUrl?: string;
  now?: Date;
  bypassCache?: boolean;
}): Promise<CalendarSeasonResult> {
  const now = options?.now ?? new Date();
  const effectiveIcsUrl = (options?.icsUrl ?? process.env.GOOGLE_CALENDAR_ICS_URL ?? '').trim();

  if (effectiveIcsUrl) {
    return fetchIcsCalendarSeason({
      icsUrl: effectiveIcsUrl,
      now,
      bypassCache: options?.bypassCache,
    });
  }

  const calendarId = (options?.calendarId ?? process.env.GOOGLE_CALENDAR_ID ?? '').trim();
  const apiKey = (process.env.GOOGLE_CALENDAR_API_KEY ?? '').trim();

  if (!calendarId || !apiKey) {
    return { season: null };
  }

  const nowMs = now.getTime();
  const timeMin = new Date(nowMs - 24 * 60 * 60 * 1000).toISOString();
  const timeMax = new Date(nowMs + 24 * 60 * 60 * 1000).toISOString();

  const endpoint = new URL(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`
  );
  endpoint.searchParams.set('key', apiKey);
  endpoint.searchParams.set('singleEvents', 'true');
  endpoint.searchParams.set('orderBy', 'startTime');
  endpoint.searchParams.set('timeZone', 'Asia/Jakarta');
  endpoint.searchParams.set('timeMin', timeMin);
  endpoint.searchParams.set('timeMax', timeMax);
  endpoint.searchParams.set('maxResults', '25');

  try {
    const response = await fetchWithTimeout(endpoint.toString(), {
      bypassCache: options?.bypassCache,
    });

    if (!response.ok) {
      return {
        season: null,
        provider: 'api_v3',
        error: `Google Calendar HTTP ${response.status}`,
      };
    }

    const payload = (await response.json()) as GoogleCalendarListResponse;
    const items = Array.isArray(payload.items) ? payload.items : [];

    let bestMatch: { season: SeasonKey; durationMs: number; title: string; customClue?: string } | null = null;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item || item.status === 'cancelled') continue;

      const startMs = parseCalendarBoundaryMs(item.start);
      const endMs = parseCalendarBoundaryMs(item.end);
      if (startMs === null || endMs === null) continue;
      if (nowMs < startMs || nowMs >= endMs) continue;

      const parsedSeason = parseSeasonFromEventText(item.summary, item.description);
      if (!parsedSeason) continue;

      const durationMs = Math.max(0, endMs - startMs);
      if (!bestMatch || durationMs < bestMatch.durationMs) {
        bestMatch = {
          season: parsedSeason,
          durationMs,
          title: item.summary?.trim() || parsedSeason,
          customClue: parseClueFromEventText(item.description),
        };
      }
    }

    if (!bestMatch) {
      return {
        season: null,
        provider: 'api_v3',
        scannedEventsCount: items.length,
      };
    }

    return {
      season: bestMatch.season,
      matchedEventTitle: bestMatch.title,
      customClue: bestMatch.customClue,
      provider: 'api_v3',
      scannedEventsCount: items.length,
    };
  } catch (err) {
    return {
      season: null,
      provider: 'api_v3',
      error: err instanceof Error ? err.message : 'Gagal mengakses Google Calendar API',
    };
  }
}
