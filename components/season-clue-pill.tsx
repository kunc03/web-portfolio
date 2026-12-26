'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BsCalendar3,
  BsCloudFog2,
  BsCloudLightningRain,
  BsCloudMoon,
  BsCloudRain,
  BsCloudRainHeavy,
  BsClouds,
  BsCloudSun,
  BsInfoCircle,
  BsMoonStars,
  BsStars,
  BsSun,
  BsWind,
} from 'react-icons/bs';
import { useSeasonInfo } from '@/context/season-context';
import type { SeasonResolutionSource } from '@/lib/season';
import { getWibDateInfo, SEASON_VISUALS, type SeasonKey } from '@/lib/season-presets';
import type { LiveWeatherData } from '@/lib/season-weather';

const SEASON_PREFIX_DAY: Record<SeasonKey, string> = {
  rainy: 'Rainy Season',
  bloom: 'Transition I',
  dry: 'Dry Season',
  autumn: 'Transition II',
};

const SEASON_PREFIX_NIGHT: Record<SeasonKey, string> = {
  rainy: 'Rainy Night',
  bloom: 'Transition Night',
  dry: 'Dry Night',
  autumn: 'Transition Night',
};

const SEASON_SOURCE_LABEL: Record<SeasonResolutionSource, string> = {
  google_calendar: 'Google Calendar',
  admin_manual: 'Manual Override',
  preview: 'Dev Preview',
  wib_fallback: 'Auto WIB Calendar',
};

function WeatherClueIcon({
  season,
  isDark,
  weather,
}: {
  season: SeasonKey;
  isDark: boolean;
  weather?: LiveWeatherData | null;
}) {
  if (weather) {
    if (weather.isStormNow) {
      return (
        <BsCloudLightningRain
          className={isDark ? 'text-sky-300 text-sm shrink-0' : 'text-sky-700 text-sm shrink-0'}
          aria-hidden="true"
        />
      );
    }
    if (weather.isRainingNow) {
      return isDark ? (
        <BsCloudRainHeavy className="text-sky-300 text-sm shrink-0" aria-hidden="true" />
      ) : (
        <BsCloudRain className="text-sky-700 text-sm shrink-0" aria-hidden="true" />
      );
    }
    if (weather.conditionCategory === 'fog') {
      return (
        <BsCloudFog2
          className={isDark ? 'text-slate-300 text-sm shrink-0' : 'text-slate-600 text-sm shrink-0'}
          aria-hidden="true"
        />
      );
    }
    if (weather.conditionCategory === 'cloudy') {
      return (
        <BsClouds
          className={isDark ? 'text-sky-200 text-sm shrink-0' : 'text-slate-600 text-sm shrink-0'}
          aria-hidden="true"
        />
      );
    }
    if (weather.conditionCategory === 'partly_cloudy') {
      return isDark ? (
        <BsCloudMoon className="text-indigo-300 text-sm shrink-0" aria-hidden="true" />
      ) : (
        <BsCloudSun className="text-amber-500 text-sm shrink-0" aria-hidden="true" />
      );
    }
  }

  if (season === 'rainy') {
    return isDark ? (
      <BsCloudRainHeavy className="text-sky-300 text-sm shrink-0" aria-hidden="true" />
    ) : (
      <BsCloudRain className="text-sky-700 text-sm shrink-0" aria-hidden="true" />
    );
  }
  if (season === 'bloom') {
    return isDark ? (
      <BsMoonStars className="text-indigo-300 text-sm shrink-0" aria-hidden="true" />
    ) : (
      <BsCloudSun className="text-sky-600 text-sm shrink-0" aria-hidden="true" />
    );
  }
  if (season === 'dry') {
    return isDark ? (
      <BsStars className="text-sky-300 text-sm shrink-0" aria-hidden="true" />
    ) : (
      <BsSun className="text-amber-500 text-sm shrink-0" aria-hidden="true" />
    );
  }
  return isDark ? (
    <BsCloudMoon className="text-amber-300 text-sm shrink-0" aria-hidden="true" />
  ) : (
    <BsWind className="text-orange-600 text-sm shrink-0" aria-hidden="true" />
  );
}

export default function SeasonCluePill() {
  const { season, customClue, liveWeather, seasonSource } = useSeasonInfo();
  const [isDark, setIsDark] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [shortDate, setShortDate] = useState('');
  const [fullDateWib, setFullDateWib] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const lastHoverAtRef = useRef(0);
  const open = hovered || pinned;

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncCalendarDate = () => {
      const now = new Date();
      setFullDateWib(getWibDateInfo(now).formatted);
      setShortDate(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          day: '2-digit',
          month: 'short',
        }).format(now)
      );
    };
    syncCalendarDate();
    const timer = window.setInterval(syncCalendarDate, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPinned(false);
        setHovered(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setHovered(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const preset = SEASON_VISUALS[season];
  const seasonPrefix = isDark ? SEASON_PREFIX_NIGHT[season] : SEASON_PREFIX_DAY[season];
  const tempBadge = liveWeather ? `${Math.round(liveWeather.temperatureC)}°C` : null;
  const sourceLabel = SEASON_SOURCE_LABEL[seasonSource ?? 'wib_fallback'];

  const desktopLabel = customClue
    ? tempBadge
      ? `${customClue} · ${tempBadge}`
      : customClue
    : tempBadge
      ? `${seasonPrefix} · ${tempBadge}`
      : isDark
        ? preset.weatherClueNight
        : preset.weatherClueDay;

  const mobileLabel = tempBadge ?? (isDark ? 'Night' : preset.label);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.05 }}
      className="flex items-center"
      onMouseEnter={() => {
        lastHoverAtRef.current = performance.now();
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => {
          const justHovered = performance.now() - lastHoverAtRef.current < 350;
          if (justHovered) {
            setPinned(true);
            return;
          }
          if (pinned || hovered) {
            setPinned(false);
            setHovered(false);
          } else {
            setPinned(true);
          }
        }}
        aria-expanded={open}
        aria-label="Active seasonal calendar and live weather details"
        className="group inline-flex h-[3rem] items-center gap-2 rounded-full border border-black/10 dark:border-white/15 bg-sky-50/85 dark:bg-gray-950/85 backdrop-blur-[0.5rem] px-3.5 text-xs font-medium text-gray-800 dark:text-white/90 shadow-2xl hover:bg-white/95 dark:hover:bg-gray-900/95 transition"
      >
        <WeatherClueIcon season={season} isDark={isDark} weather={liveWeather} />
        <span className="sm:hidden tabular-nums">{mobileLabel}</span>
        <span className="hidden sm:inline max-w-[13.5rem] truncate">{desktopLabel}</span>
        {shortDate && (
          <>
            <span className="hidden md:inline-block h-3.5 w-px bg-black/15 dark:bg-white/20" aria-hidden="true" />
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-600 dark:text-white/75">
              <BsCalendar3 className="text-[11px] opacity-80" aria-hidden="true" />
              <span>{shortDate}</span>
            </span>
          </>
        )}
        <BsInfoCircle className="text-[11px] opacity-65 group-hover:opacity-100 transition shrink-0" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute bottom-full right-0 mb-3 z-[995] w-[min(calc(100vw-2.5rem),21.5rem)] rounded-2xl border border-black/10 dark:border-white/15 bg-white/[0.97] dark:bg-gray-950/95 backdrop-blur-xl px-4 py-3 text-left text-[11px] sm:text-xs leading-relaxed text-gray-700 dark:text-gray-200 shadow-2xl space-y-2"
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-black/10 dark:border-white/10">
              <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900 dark:text-white">
                <BsCalendar3 className="text-[11px] text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                <span>{preset.label}</span>
              </span>
              <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px] font-medium text-gray-600 dark:text-gray-300">
                {sourceLabel}
              </span>
            </div>

            {fullDateWib && (
              <div className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
                Calendar Time: <span className="font-medium text-gray-700 dark:text-gray-200">{fullDateWib}</span>
              </div>
            )}

            {liveWeather && (
              <div className="space-y-0.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] px-2.5 py-2">
                <div className="font-semibold text-gray-900 dark:text-white">
                  {liveWeather.locationName} · {Math.round(liveWeather.temperatureC)}°C · {liveWeather.conditionLabel}
                </div>
                <div className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
                  Feels {Math.round(liveWeather.apparentTempC)}°C · {liveWeather.humidityPct}% humidity ·{' '}
                  {Math.round(liveWeather.windKmh)} km/h wind · {liveWeather.cloudCoverPct}% clouds
                </div>
              </div>
            )}

            <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-gray-400">
              Sky lighting, clouds, and seasonal effects adapt automatically to{' '}
              {liveWeather ? 'live Open-Meteo telemetry, the active calendar season,' : 'the active calendar season'} and
              time of day.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
