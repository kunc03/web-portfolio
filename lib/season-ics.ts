import { type SeasonKey } from '@/lib/season-presets';

export interface ParsedIcsEvent {
  summary: string;
  description: string;
  status: string;
  startMs: number;
  endMs: number;
  rruleFreq?: string;
  rruleInterval: number;
  rruleUntilMs?: number;
  rruleCount?: number;
  exdatesMs: number[];
}

function unescapeIcsText(raw: string): string {
  return raw
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

export function unfoldIcsLines(icsContent: string): string[] {
  const unfolded = icsContent.replace(/\r?\n[ \t]/g, '');
  return unfolded.split(/\r?\n/);
}

/**
 * Parses an ICS date/datetime token into epoch milliseconds.
 * Date-only values (`YYYYMMDD`) are interpreted in `Asia/Jakarta` (+07:00).
 */
export function parseIcsTimestampMs(rawValue: string, tzid?: string): number | null {
  const val = rawValue.trim();
  const dateOnlyMatch = val.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (dateOnlyMatch) {
    const iso = `${dateOnlyMatch[1]}-${dateOnlyMatch[2]}-${dateOnlyMatch[3]}T00:00:00+07:00`;
    const parsed = Date.parse(iso);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const dateTimeMatch = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
  if (!dateTimeMatch) return null;

  const year = dateTimeMatch[1];
  const month = dateTimeMatch[2];
  const day = dateTimeMatch[3];
  const hour = dateTimeMatch[4];
  const min = dateTimeMatch[5];
  const sec = dateTimeMatch[6];
  const isUtc = Boolean(dateTimeMatch[7]);

  if (isUtc) {
    const parsed = Date.parse(`${year}-${month}-${day}T${hour}:${min}:${sec}Z`);
    return Number.isFinite(parsed) ? parsed : null;
  }

  const offset = !tzid || tzid === 'Asia/Jakarta' ? '+07:00' : '+07:00';
  const parsed = Date.parse(`${year}-${month}-${day}T${hour}:${min}:${sec}${offset}`);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseRRule(rawRule: string): {
  freq?: string;
  interval: number;
  untilMs?: number;
  count?: number;
} {
  const parts = rawRule.split(';');
  let freq: string | undefined;
  let interval = 1;
  let untilMs: number | undefined;
  let count: number | undefined;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i] ?? '';
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim().toUpperCase();
    const val = part.slice(eqIdx + 1).trim();

    if (key === 'FREQ') {
      freq = val.toUpperCase();
    } else if (key === 'INTERVAL') {
      const parsed = Number(val);
      if (Number.isFinite(parsed) && parsed >= 1) interval = Math.trunc(parsed);
    } else if (key === 'UNTIL') {
      const parsed = parseIcsTimestampMs(val);
      if (parsed !== null) untilMs = parsed;
    } else if (key === 'COUNT') {
      const parsed = Number(val);
      if (Number.isFinite(parsed) && parsed >= 1) count = Math.trunc(parsed);
    }
  }

  return { freq, interval, untilMs, count };
}

export function parseIcsEvents(icsContent: string): ParsedIcsEvent[] {
  const lines = unfoldIcsLines(icsContent);
  const events: ParsedIcsEvent[] = [];

  let inEvent = false;
  let summary = '';
  let description = '';
  let status = 'CONFIRMED';
  let startMs: number | null = null;
  let endMs: number | null = null;
  let rruleFreq: string | undefined;
  let rruleInterval = 1;
  let rruleUntilMs: number | undefined;
  let rruleCount: number | undefined;
  let exdatesMs: number[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = (lines[i] ?? '').trim();
    if (!line) continue;

    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      summary = '';
      description = '';
      status = 'CONFIRMED';
      startMs = null;
      endMs = null;
      rruleFreq = undefined;
      rruleInterval = 1;
      rruleUntilMs = undefined;
      rruleCount = undefined;
      exdatesMs = [];
      continue;
    }

    if (line === 'END:VEVENT') {
      if (inEvent && startMs !== null) {
        const safeEndMs = endMs !== null && endMs > startMs ? endMs : startMs + 24 * 60 * 60 * 1000;
        events.push({
          summary,
          description,
          status,
          startMs,
          endMs: safeEndMs,
          rruleFreq,
          rruleInterval,
          rruleUntilMs,
          rruleCount,
          exdatesMs,
        });
      }
      inEvent = false;
      continue;
    }

    if (!inEvent) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;

    const leftPart = line.slice(0, colonIdx);
    const valuePart = line.slice(colonIdx + 1);
    const paramParts = leftPart.split(';');
    const propName = (paramParts[0] ?? '').trim().toUpperCase();

    let tzid: string | undefined;
    for (let p = 1; p < paramParts.length; p++) {
      const param = paramParts[p] ?? '';
      if (param.toUpperCase().startsWith('TZID=')) {
        tzid = param.slice(5).trim();
      }
    }

    if (propName === 'SUMMARY') {
      summary = unescapeIcsText(valuePart);
    } else if (propName === 'DESCRIPTION') {
      description = unescapeIcsText(valuePart);
    } else if (propName === 'STATUS') {
      status = valuePart.trim().toUpperCase();
    } else if (propName === 'DTSTART') {
      startMs = parseIcsTimestampMs(valuePart, tzid);
    } else if (propName === 'DTEND') {
      endMs = parseIcsTimestampMs(valuePart, tzid);
    } else if (propName === 'RRULE') {
      const rule = parseRRule(valuePart);
      rruleFreq = rule.freq;
      rruleInterval = rule.interval;
      rruleUntilMs = rule.untilMs;
      rruleCount = rule.count;
    } else if (propName === 'EXDATE') {
      const dates = valuePart.split(',');
      for (let d = 0; d < dates.length; d++) {
        const parsedEx = parseIcsTimestampMs(dates[d] ?? '', tzid);
        if (parsedEx !== null) exdatesMs.push(parsedEx);
      }
    }
  }

  return events;
}

function isExcludedOccurrence(occurrenceStartMs: number, exdatesMs: number[]): boolean {
  for (let i = 0; i < exdatesMs.length; i++) {
    if (Math.abs(exdatesMs[i]! - occurrenceStartMs) < 60 * 1000) {
      return true;
    }
  }
  return false;
}

export function isIcsEventActiveAt(event: ParsedIcsEvent, nowMs: number): boolean {
  if (event.status === 'CANCELLED') return false;
  const durationMs = Math.max(60 * 1000, event.endMs - event.startMs);

  if (!event.rruleFreq) {
    return nowMs >= event.startMs && nowMs < event.endMs;
  }

  if (nowMs < event.startMs) return false;
  if (event.rruleUntilMs !== undefined && nowMs > event.rruleUntilMs + durationMs) {
    return false;
  }

  if (event.rruleFreq === 'YEARLY') {
    const startDate = new Date(event.startMs);
    const nowDate = new Date(nowMs);
    const approxYears = nowDate.getUTCFullYear() - startDate.getUTCFullYear();
    const minStep = Math.max(0, Math.floor((approxYears - 1) / event.rruleInterval) * event.rruleInterval);
    const maxStep = Math.max(0, approxYears + 1);

    for (let step = minStep; step <= maxStep; step += event.rruleInterval) {
      const occIndex = Math.floor(step / event.rruleInterval) + 1;
      if (event.rruleCount !== undefined && occIndex > event.rruleCount) break;

      const occStartDate = new Date(event.startMs);
      occStartDate.setUTCFullYear(startDate.getUTCFullYear() + step);
      const occStartMs = occStartDate.getTime();
      if (event.rruleUntilMs !== undefined && occStartMs > event.rruleUntilMs) break;

      const occEndMs = occStartMs + durationMs;
      if (nowMs >= occStartMs && nowMs < occEndMs && !isExcludedOccurrence(occStartMs, event.exdatesMs)) {
        return true;
      }
    }
    return false;
  }

  if (event.rruleFreq === 'MONTHLY') {
    const startDate = new Date(event.startMs);
    const nowDate = new Date(nowMs);
    const totalMonths =
      (nowDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12 +
      (nowDate.getUTCMonth() - startDate.getUTCMonth());
    const minStep = Math.max(0, Math.floor((totalMonths - 1) / event.rruleInterval) * event.rruleInterval);
    const maxStep = Math.max(0, totalMonths + 1);

    for (let step = minStep; step <= maxStep; step += event.rruleInterval) {
      const occIndex = Math.floor(step / event.rruleInterval) + 1;
      if (event.rruleCount !== undefined && occIndex > event.rruleCount) break;

      const occStartDate = new Date(event.startMs);
      occStartDate.setUTCMonth(startDate.getUTCMonth() + step);
      const occStartMs = occStartDate.getTime();
      if (event.rruleUntilMs !== undefined && occStartMs > event.rruleUntilMs) break;

      const occEndMs = occStartMs + durationMs;
      if (nowMs >= occStartMs && nowMs < occEndMs && !isExcludedOccurrence(occStartMs, event.exdatesMs)) {
        return true;
      }
    }
    return false;
  }

  return nowMs >= event.startMs && nowMs < event.endMs;
}

export function selectActiveSeasonFromIcs(
  icsContent: string,
  nowMs: number,
  parseSeason: (summary?: string, description?: string) => SeasonKey | null,
  parseClue: (description?: string) => string | undefined
): {
  season: SeasonKey | null;
  matchedEventTitle?: string;
  customClue?: string;
  scannedEventsCount: number;
} {
  const events = parseIcsEvents(icsContent);
  let bestMatch: {
    season: SeasonKey;
    durationMs: number;
    title: string;
    customClue?: string;
  } | null = null;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i]!;
    if (!isIcsEventActiveAt(ev, nowMs)) continue;

    const season = parseSeason(ev.summary, ev.description);
    if (!season) continue;

    const durationMs = Math.max(0, ev.endMs - ev.startMs);
    if (!bestMatch || durationMs < bestMatch.durationMs) {
      bestMatch = {
        season,
        durationMs,
        title: ev.summary || season,
        customClue: parseClue(ev.description),
      };
    }
  }

  if (!bestMatch) {
    return {
      season: null,
      scannedEventsCount: events.length,
    };
  }

  return {
    season: bestMatch.season,
    matchedEventTitle: bestMatch.title,
    customClue: bestMatch.customClue,
    scannedEventsCount: events.length,
  };
}
