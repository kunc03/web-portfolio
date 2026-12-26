'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { SeasonResolutionSource } from '@/lib/season';
import { type SeasonKey } from '@/lib/season-presets';
import type { LiveWeatherData } from '@/lib/season-weather';

export interface SeasonClientContextValue {
  season: SeasonKey;
  customClue?: string;
  liveWeather?: LiveWeatherData | null;
  seasonSource?: SeasonResolutionSource;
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

  useEffect(() => {
    setState({
      season: initialSeason,
      customClue: initialClue,
      liveWeather: initialWeather ?? null,
      seasonSource: initialSource ?? 'wib_fallback',
    });
  }, [initialSeason, initialClue, initialWeather, initialSource]);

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
