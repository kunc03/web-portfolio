'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSeason } from '@/context/season-context';
import { SEASON_KEYS, type SeasonKey } from '@/lib/season-presets';

const SHORT_LABELS: Record<SeasonKey, string> = {
  rainy: 'Rainy',
  bloom: 'Transition I',
  dry: 'Dry',
  autumn: 'Transition II',
};

export default function DevSeasonPreview() {
  const activeSeason = useSeason();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function selectSeason(season: SeasonKey) {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/season/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ season }),
      });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function resetPreview() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/season/preview', { method: 'DELETE' });
      if (res.ok) {
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-testid="dev-season-preview"
      className="fixed bottom-20 left-3 sm:bottom-8 sm:left-20 z-[980] flex max-w-[calc(100vw-1.5rem)] sm:max-w-[calc(100vw-24rem)] flex-wrap items-center gap-1 rounded-full border border-black/15 dark:border-white/20 bg-white/85 dark:bg-gray-950/85 backdrop-blur-md px-2.5 py-1.5 shadow-xl text-[11px] font-medium"
    >
      <span className="px-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        Dev
      </span>
      {SEASON_KEYS.map((key) => {
        const active = activeSeason === key;
        return (
          <button
            key={key}
            type="button"
            disabled={busy}
            onClick={() => selectSeason(key)}
            aria-pressed={active}
            className={[
              'rounded-full px-2.5 py-1 transition',
              active
                ? 'bg-gray-900 text-white dark:bg-sky-500 dark:text-gray-950 font-semibold'
                : 'text-gray-700 hover:bg-black/5 dark:text-gray-200 dark:hover:bg-white/10',
              'disabled:opacity-50',
            ].join(' ')}
          >
            {SHORT_LABELS[key]}
          </button>
        );
      })}
      <button
        type="button"
        disabled={busy}
        onClick={resetPreview}
        className="rounded-full px-2 py-1 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition disabled:opacity-50"
      >
        Auto
      </button>
    </div>
  );
}
