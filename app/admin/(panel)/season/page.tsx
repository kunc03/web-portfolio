export const dynamic = 'force-dynamic';

import AdminSeasonEditor from '@/components/admin-season-editor';
import { isDbConfigured } from '@/lib/db';
import { getSeasonPreviewCookie, getSeasonSettings, resolveActiveSeason } from '@/lib/season';
import { isGoogleCalendarEnvConfigured, isGoogleCalendarIcsConfigured } from '@/lib/season-calendar';
import { getWibDateInfo, getWibSeason } from '@/lib/season-presets';

export default async function AdminSeasonPage(props: {
  searchParams?: Promise<{ saved?: string; synced?: string; error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const saved = searchParams?.saved === '1';
  const synced = searchParams?.synced === '1';
  const error = searchParams?.error ?? null;

  const dbReady = isDbConfigured();
  const [settings, liveResolution, previewSeason] = await Promise.all([
    getSeasonSettings(),
    resolveActiveSeason({ ignorePreviewCookie: true, bypassCalendarCache: saved || synced }),
    getSeasonPreviewCookie(),
  ]);

  const wibInfo = getWibDateInfo();
  const wibFallbackSeason = getWibSeason();
  const hasApiKey = Boolean((process.env.GOOGLE_CALENDAR_API_KEY ?? '').trim());
  const calendarEnvReady = isGoogleCalendarEnvConfigured(settings.calendarId || undefined);
  const icsDbConfigured = Boolean(settings.icsUrl.trim());
  const icsEnvConfigured = Boolean((process.env.GOOGLE_CALENDAR_ICS_URL ?? '').trim());
  const icsReady = isGoogleCalendarIcsConfigured(settings.icsUrl || undefined);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Season &amp; Sky Theme</h1>
        <p className="text-sm text-gray-600 dark:text-white/70 mt-1">
          Kelola sinkronisasi musim otomatis (Google Calendar .ics / API v3 + fallback WIB), telemetri cuaca live Open-Meteo, serta preview cookie tanpa query URL.
        </p>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Pengaturan musim berhasil disimpan dan disinkronkan ke halaman utama.
        </div>
      )}

      {synced && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
          Sinkronisasi Google Calendar &amp; cuaca live Open-Meteo berhasil diperbarui.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}

      <AdminSeasonEditor
        initialSettings={{
          mode: settings.mode,
          manualSeason: settings.manualSeason,
          useGoogleCalendar: settings.useGoogleCalendar,
          calendarId: settings.calendarId,
          hasStoredIcsUrl: icsDbConfigured,
          useLiveWeather: settings.useLiveWeather,
          weatherLocation: settings.weatherLocation,
          weatherLat: settings.weatherLat,
          weatherLon: settings.weatherLon,
        }}
        liveResolution={liveResolution}
        activePreviewSeason={previewSeason}
        wibFormatted={wibInfo.formatted}
        wibFallbackSeason={wibFallbackSeason}
        calendarEnvReady={calendarEnvReady}
        hasApiKey={hasApiKey}
        icsReady={icsReady}
        icsEnvConfigured={icsEnvConfigured}
        dbReady={dbReady}
      />
    </div>
  );
}
