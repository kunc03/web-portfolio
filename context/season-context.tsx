'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { SeasonResolutionSource } from '@/lib/season';
import { isValidSeasonKey, type SeasonKey } from '@/lib/season-presets';
import type { LiveWeatherData } from '@/lib/season-weather';

export const SEASON_LIVE_SYNC_INTERVAL_MS = 30 * 60 * 1000;

export interface SeasonClientContextValue {
  season: SeasonKey;
  customClue?: string;
  liveWeather?: LiveWeatherData | null;
  seasonSource?: SeasonResolutionSource;
}

interface LiveSeasonPayload {
  season?: unknown;
  customClue?: unknown;
  liveWeather?: LiveWeatherData | null;
  seasonSource?: unknown;
}

const VALID_SOURCES: readonly SeasonResolutionSource[] = [
  'preview',
  'admin_manual',
  'google_calendar',
  'wib_fallback',
];

function normalizeSource(value: unknown, fallback: SeasonResolutionSource): SeasonResolutionSource {
  return typeof value === 'string' && (VALID_SOURCES as readonly string[]).includes(value)
    ? (value as SeasonResolutionSource)
    : fallback;
}

const SeasonContext = createContext<SeasonClientContextValue>({
  season: 'dry',
  customClue: undefined,
  liveWeather: null,
  seasonSource: 'wib_fallback',
});

export function SeasonContextProvider({
  initialSeason,
  initialClue,
  initialWeather,
  initialSource,
  children,
}: {
  initialSeason: SeasonKey;
  initialClue?: string;
  initialWeather?: LiveWeatherData | null;
  initialSource?: SeasonResolutionSource;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<SeasonClientContextValue>({
    season: initialSeason,
    customClue: initialClue,
    liveWeather: initialWeather ?? null,
    seasonSource: initialSource ?? 'wib_fallback',
  });

  const lastSyncAtRef = useRef<number>(Date.now());
  const inFlightRef = useRef<boolean>(false);

  useEffect(() => {
    lastSyncAtRef.current = Date.now();
    setState({
      season: initialSeason,
      customClue: initialClue,
      liveWeather: initialWeather ?? null,
      seasonSource: initialSource ?? 'wib_fallback',
    });
  }, [initialSeason, initialClue, initialWeather, initialSource]);

  useEffect(() => {
    let active = true;

    const syncLiveSeason = async () => {
      if (document.hidden || inFlightRef.current) return;
      inFlightRef.current = true;
      try {
        const res = await fetch('/api/season/live', {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok || !active) return;

        const payload = (await res.json()) as LiveSeasonPayload;
        if (!active || !isValidSeasonKey(payload?.season)) return;

        const nextSeason = payload.season;
        const nextClue = typeof payload.customClue === 'string' && payload.customClue ? payload.customClue : undefined;
        const nextWeather = payload.liveWeather ?? null;

        lastSyncAtRef.current = Date.now();
        setState((prev) => {
          const nextSource = normalizeSource(payload.seasonSource, prev.seasonSource ?? 'wib_fallback');
          const sameSeason = prev.season === nextSeason;
          const sameClue = prev.customClue === nextClue;
          const sameSource = prev.seasonSource === nextSource;
          const sameWeather =
            prev.liveWeather?.observedAt === nextWeather?.observedAt &&
            prev.liveWeather?.conditionLabel === nextWeather?.conditionLabel &&
            prev.liveWeather?.temperatureC === nextWeather?.temperatureC &&
            prev.liveWeather?.locationName === nextWeather?.locationName;

          if (sameSeason && sameClue && sameSource && sameWeather) {
            return prev;
          }

          return {
            season: nextSeason,
            customClue: nextClue,
            liveWeather: nextWeather,
            seasonSource: nextSource,
          };
        });
      } catch {
        // Ignore transient offline/network errors and preserve current sky state
      } finally {
        inFlightRef.current = false;
      }
    };

    const intervalId = window.setInterval(() => {
      if (!document.hidden && Date.now() - lastSyncAtRef.current >= SEASON_LIVE_SYNC_INTERVAL_MS - 1000) {
        void syncLiveSeason();
      }
    }, SEASON_LIVE_SYNC_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (!document.hidden && Date.now() - lastSyncAtRef.current >= SEASON_LIVE_SYNC_INTERVAL_MS) {
        void syncLiveSeason();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.season = state.season;
  }, [state.season]);

  return <SeasonContext.Provider value={state}>{children}</SeasonContext.Provider>;
}

export function useSeason(): SeasonKey {
  return useContext(SeasonContext).season;
}

export function useSeasonInfo(): SeasonClientContextValue {
  return useContext(SeasonContext);
}
