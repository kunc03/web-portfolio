'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SEASON_KEYS, SEASON_VISUALS, type SeasonKey } from '@/lib/season-presets';
import type { ResolvedSeason, SeasonMode } from '@/lib/season';

interface AdminSeasonEditorProps {
  initialSettings: {
    mode: SeasonMode;
    manualSeason: SeasonKey;
    useGoogleCalendar: boolean;
    calendarId: string;
    hasStoredIcsUrl: boolean;
    useLiveWeather: boolean;
    weatherLocation: string;
    weatherLat: number;
    weatherLon: number;
  };
  liveResolution: ResolvedSeason;
  activePreviewSeason: SeasonKey | null;
  wibFormatted: string;
  wibFallbackSeason: SeasonKey;
  calendarEnvReady: boolean;
  hasApiKey: boolean;
  icsReady: boolean;
  icsEnvConfigured: boolean;
  dbReady: boolean;
}

const SOURCE_LABELS: Record<ResolvedSeason['source'], string> = {
  preview: 'Cookie Preview (Sesi Ini)',
  admin_manual: 'Manual Lock (Admin CMS)',
  google_calendar: 'Google Calendar',
  wib_fallback: 'Otomatis Kalender WIB (Fallback)',
};

export default function AdminSeasonEditor({
  initialSettings,
  liveResolution,
  activePreviewSeason,
  wibFormatted,
  wibFallbackSeason,
  calendarEnvReady,
  hasApiKey,
  icsReady,
  icsEnvConfigured,
  dbReady,
}: AdminSeasonEditorProps) {
  const router = useRouter();
  const [mode, setMode] = useState<SeasonMode>(initialSettings.mode);
  const [manualSeason, setManualSeason] = useState<SeasonKey>(initialSettings.manualSeason);
  const [useGoogleCalendar, setUseGoogleCalendar] = useState<boolean>(initialSettings.useGoogleCalendar);
  const [calendarId, setCalendarId] = useState<string>(initialSettings.calendarId);
  const [icsUrlInput, setIcsUrlInput] = useState<string>('');
  const [clearIcsUrl, setClearIcsUrl] = useState<boolean>(false);
  const [useLiveWeather, setUseLiveWeather] = useState<boolean>(initialSettings.useLiveWeather);
  const [weatherLocation, setWeatherLocation] = useState<string>(initialSettings.weatherLocation);
  const [weatherLat, setWeatherLat] = useState<string>(String(initialSettings.weatherLat));
  const [weatherLon, setWeatherLon] = useState<string>(String(initialSettings.weatherLon));
  const [locationBusy, setLocationBusy] = useState<boolean>(false);
  const [locationNotice, setLocationNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [previewSeason, setPreviewSeason] = useState<SeasonKey | null>(activePreviewSeason);
  const [previewBusy, setPreviewBusy] = useState(false);
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSetPreview(season: SeasonKey) {
    setPreviewBusy(true);
    setPreviewMessage(null);
    try {
      const res = await fetch('/api/season/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ season }),
      });
      if (!res.ok) throw new Error('Gagal mengaktifkan preview cookie');
      setPreviewSeason(season);
      setPreviewMessage(`Preview cookie aktif (${SEASON_VISUALS[season].label}). Buka homepage untuk melihat tanpa query URL.`);
      router.refresh();
    } catch (err) {
      setPreviewMessage(err instanceof Error ? err.message : 'Gagal mengubah preview');
    } finally {
      setPreviewBusy(false);
    }
  }

  async function handleClearPreview() {
    setPreviewBusy(true);
    setPreviewMessage(null);
    try {
      const res = await fetch('/api/season/preview', { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal mereset preview cookie');
      setPreviewSeason(null);
      setPreviewMessage('Preview cookie dihapus. Halaman kembali mengikuti musim otomatis.');
      router.refresh();
    } catch (err) {
      setPreviewMessage(err instanceof Error ? err.message : 'Gagal mereset preview');
    } finally {
      setPreviewBusy(false);
    }
  }

  async function handleUseDeviceLocation() {
    setLocationNotice(null);

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setLocationNotice({
        kind: 'error',
        text: 'GPS perangkat membutuhkan HTTPS atau localhost. Gunakan domain HTTPS Anda untuk klik dari HP, atau isi koordinat secara manual.',
      });
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNotice({
        kind: 'error',
        text: 'Browser perangkat ini tidak mendukung Geolocation API.',
      });
      return;
    }

    setLocationBusy(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const res = await fetch('/api/admin/season/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        locationName?: string;
        latitude?: number;
        longitude?: number;
        liveWeather?: { temperatureC?: number; conditionLabel?: string } | null;
      };

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Gagal menyimpan lokasi perangkat');
      }

      const nextName = data.locationName || 'Lokasi Terkini';
      const nextLat = String(data.latitude ?? position.coords.latitude.toFixed(4));
      const nextLon = String(data.longitude ?? position.coords.longitude.toFixed(4));

      setUseLiveWeather(true);
      setWeatherLocation(nextName);
      setWeatherLat(nextLat);
      setWeatherLon(nextLon);

      const weatherSummary = data.liveWeather
        ? ` · Cuaca live: ${Math.round(Number(data.liveWeather.temperatureC ?? 28))}°C ${data.liveWeather.conditionLabel ?? ''}`
        : '';

      setLocationNotice({
        kind: 'success',
        text: `Lokasi diperbarui ke ${nextName} (${nextLat}, ${nextLon})${weatherSummary}.`,
      });
      router.refresh();
    } catch (err) {
      let msg = 'Gagal membaca lokasi perangkat.';
      if (err && typeof err === 'object' && 'code' in err) {
        const geoCode = Number((err as { code?: number }).code);
        if (geoCode === 1) msg = 'Izin lokasi ditolak oleh browser perangkat. Aktifkan izin lokasi lalu coba lagi.';
        else if (geoCode === 2) msg = 'Sinyal GPS/lokasi perangkat sedang tidak tersedia.';
        else if (geoCode === 3) msg = 'Deteksi lokasi timeout. Silakan coba lagi.';
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setLocationNotice({ kind: 'error', text: msg });
    } finally {
      setLocationBusy(false);
    }
  }

  const inputCls = [
    'h-10 w-full rounded-xl px-3 text-sm',
    'bg-white/80 dark:bg-black/20',
    'ring-1 ring-inset ring-black/10 dark:ring-white/10',
    'focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20',
    !dbReady ? 'opacity-60 cursor-not-allowed' : '',
  ].join(' ');

  const livePreset = SEASON_VISUALS[liveResolution.season];

  return (
    <div className="space-y-6">
      {/* Live Resolution Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50/80 dark:bg-white/5 p-4 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-white/60">
            Musim Aktif Publik (Saat Ini)
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="text-lg font-bold text-gray-900 dark:text-white">{livePreset.label}</div>
            <span className="rounded-full bg-sky-500/10 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200 ring-1 ring-inset ring-sky-500/20 px-2.5 py-0.5 text-xs font-medium">
              {SOURCE_LABELS[liveResolution.source]}
              {liveResolution.calendarProvider ? ` (${liveResolution.calendarProvider === 'ics' ? '.ics' : 'API v3'})` : ''}
            </span>
          </div>
          <p className="text-xs text-gray-600 dark:text-white/70">{livePreset.description}</p>
          {liveResolution.matchedEventTitle && (
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              Event Google Calendar aktif: <strong>{liveResolution.matchedEventTitle}</strong>
            </p>
          )}
          {liveResolution.customClue && (
            <p className="text-xs text-sky-700 dark:text-sky-300">
              Clue kustom aktif: <strong>{liveResolution.customClue}</strong>
            </p>
          )}
          {typeof liveResolution.scannedEventsCount === 'number' && !liveResolution.matchedEventTitle && (
            <p className="text-xs text-gray-600 dark:text-white/70">
              Kalender terbaca ({liveResolution.scannedEventsCount} event dipindai), belum ada event musim yang aktif hari ini — fallback ke WIB.
            </p>
          )}
          {liveResolution.calendarError && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Catatan Google Calendar: {liveResolution.calendarError} (fallback otomatis ke WIB aktif)
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-50/80 dark:bg-white/5 p-4 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-white/60">
            Waktu &amp; Status Sinkronisasi
          </div>
          <div className="text-sm font-semibold text-gray-900 dark:text-white">{wibFormatted}</div>
          <div className="text-xs text-gray-600 dark:text-white/70">
            Fallback kalender WIB saat ini: <strong>{SEASON_VISUALS[wibFallbackSeason].label}</strong> (
            {SEASON_VISUALS[wibFallbackSeason].periodLabel})
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                icsReady
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200'
                  : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/70'
              }`}
            >
              {icsReady
                ? initialSettings.hasStoredIcsUrl
                  ? 'Feed .ics: Tersimpan di DB'
                  : 'Feed .ics: Ready (ENV)'
                : 'Feed .ics: Belum diset'}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                calendarEnvReady
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200'
                  : hasApiKey
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200'
                    : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/70'
              }`}
            >
              {calendarEnvReady ? 'API v3: Ready' : hasApiKey ? 'API Key Ready (Butuh Calendar ID)' : 'API v3: Opsional'}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                liveResolution.liveWeather
                  ? 'bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200'
                  : 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-white/70'
              }`}
            >
              {liveResolution.liveWeather
                ? `Open-Meteo: ${Math.round(liveResolution.liveWeather.temperatureC)}°C · ${liveResolution.liveWeather.conditionLabel} (${liveResolution.liveWeather.locationName})`
                : useLiveWeather
                  ? 'Open-Meteo: Standby'
                  : 'Open-Meteo: Nonaktif'}
            </span>
          </div>
          {liveResolution.weatherError && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Catatan Open-Meteo: {liveResolution.weatherError}
            </p>
          )}
        </div>
      </div>

      {/* Cookie Preview Without URL Query */}
      <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/10 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              1. Preview Musim via Cookie (Tanpa Query URL)
            </h2>
            <p className="text-xs text-gray-600 dark:text-white/70 mt-1">
              Mengatur cookie sementara (30 menit) hanya di browser Anda, sehingga URL homepage tetap bersih (<code>/</code>) dan pengunjung lain tetap melihat mode otomatis.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-white/10 px-3 text-xs font-medium text-gray-800 dark:text-white hover:bg-black/5 dark:hover:bg-white/15 transition"
            >
              Buka Homepage (/)
            </a>
            {previewSeason && (
              <button
                type="button"
                disabled={previewBusy}
                onClick={handleClearPreview}
                className="h-9 rounded-xl border border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3 text-xs font-medium text-red-700 dark:text-red-200 hover:bg-red-100 transition disabled:opacity-50"
              >
                Reset Preview
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SEASON_KEYS.map((key) => {
            const item = SEASON_VISUALS[key];
            const active = previewSeason === key;
            return (
              <button
                key={key}
                type="button"
                disabled={previewBusy}
                onClick={() => handleSetPreview(key)}
                className={[
                  'rounded-xl border p-3 text-left transition',
                  active
                    ? 'border-gray-900 bg-gray-900 text-white dark:border-sky-400 dark:bg-sky-500/20'
                    : 'border-black/10 dark:border-white/10 bg-white/70 dark:bg-black/20 hover:bg-white dark:hover:bg-white/10 text-gray-900 dark:text-white',
                  'disabled:opacity-50',
                ].join(' ')}
              >
                <div className="text-xs font-semibold">{item.label}</div>
                <div className={`text-[11px] mt-0.5 ${active ? 'text-white/75' : 'text-gray-500 dark:text-white/60'}`}>
                  {item.periodLabel}
                </div>
              </button>
            );
          })}
        </div>

        {previewMessage && (
          <div className="rounded-xl border border-sky-500/30 bg-sky-50 dark:bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-900 dark:text-sky-200">
            {previewMessage}
          </div>
        )}
      </section>

      {/* Global Season Settings */}
      <form
        action="/api/admin/season/update"
        method="post"
        onSubmit={() => setSubmitting(true)}
        className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/10 p-4 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              2. Pengaturan Musim Global, Cuaca Live &amp; Google Calendar
            </h2>
            <p className="text-xs text-gray-600 dark:text-white/70 mt-1">
              Berlaku untuk semua pengunjung. Musim mengikuti Google Calendar (<code>.ics</code> / API v3) atau fallback WIB, lalu diperkaya cuaca aktual dari Open-Meteo.
            </p>
          </div>
          <button
            type="submit"
            name="intent"
            value="revalidate"
            className="h-9 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-white/10 px-3 text-xs font-medium text-gray-800 dark:text-white hover:bg-black/5 dark:hover:bg-white/15 transition"
          >
            Test &amp; Sync Kalender &amp; Cuaca
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="grid gap-1.5">
            <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="season-mode">
              Mode Penentuan Musim
            </label>
            <select
              id="season-mode"
              name="mode"
              value={mode}
              onChange={(e) => setMode(e.target.value === 'manual' ? 'manual' : 'auto')}
              disabled={!dbReady}
              className={inputCls}
            >
              <option value="auto">Otomatis (Google Calendar + Fallback WIB)</option>
              <option value="manual">Manual Lock (Kunci ke satu musim)</option>
            </select>
          </div>

          <div className="grid gap-1.5">
            <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="season-manual">
              Musim Manual (aktif jika Mode = Manual Lock)
            </label>
            <select
              id="season-manual"
              name="manualSeason"
              value={manualSeason}
              onChange={(e) => setManualSeason(e.target.value as SeasonKey)}
              disabled={!dbReady}
              className={inputCls}
            >
              {SEASON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SEASON_VISUALS[key].label} ({SEASON_VISUALS[key].periodLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-gray-50/70 dark:bg-black/20 p-4 space-y-4">
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-gray-900 dark:text-white">
            <input
              name="useGoogleCalendar"
              type="checkbox"
              checked={useGoogleCalendar}
              onChange={(e) => setUseGoogleCalendar(e.target.checked)}
              disabled={!dbReady}
              className="h-4 w-4 accent-gray-900 dark:accent-white"
            />
            Aktifkan Sinkronisasi Google Calendar
          </label>

          {/* Option A: Secret / Public iCal .ics URL */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="season-ics-url">
                Opsi A (Paling Mudah): Google Calendar Secret / Public iCal URL (<code>.ics</code>)
              </label>
              {initialSettings.hasStoredIcsUrl && (
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  URL .ics tersimpan aman di database
                </span>
              )}
              {!initialSettings.hasStoredIcsUrl && icsEnvConfigured && (
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  Memakai GOOGLE_CALENDAR_ICS_URL dari ENV
                </span>
              )}
            </div>
            <input
              id="season-ics-url"
              name="icsUrl"
              type="url"
              value={icsUrlInput}
              onChange={(e) => setIcsUrlInput(e.target.value)}
              placeholder={
                initialSettings.hasStoredIcsUrl
                  ? 'URL .ics sudah tersimpan (kosongkan jika tidak ingin mengubah)'
                  : 'https://calendar.google.com/calendar/ical/.../basic.ics'
              }
              disabled={!dbReady || clearIcsUrl}
              className={inputCls}
            />
            {initialSettings.hasStoredIcsUrl && (
              <label className="inline-flex items-center gap-2 text-xs text-gray-600 dark:text-white/70">
                <input
                  name="clearIcsUrl"
                  type="checkbox"
                  checked={clearIcsUrl}
                  onChange={(e) => setClearIcsUrl(e.target.checked)}
                  disabled={!dbReady}
                  className="h-3.5 w-3.5 accent-gray-900 dark:accent-white"
                />
                Hapus URL .ics tersimpan dari database
              </label>
            )}
          </div>

          {/* Option B: API v3 Calendar ID */}
          <div className="grid gap-1.5 border-t border-black/10 dark:border-white/10 pt-3">
            <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="season-calendar-id">
              Opsi B (Jika pakai API Key): Google Calendar ID (kosongkan untuk memakai <code>GOOGLE_CALENDAR_ID</code> dari ENV)
            </label>
            <input
              id="season-calendar-id"
              name="calendarId"
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
              placeholder="xxxxxxxxxx@group.calendar.google.com"
              disabled={!dbReady}
              className={inputCls}
            />
          </div>

          <div className="text-xs text-gray-600 dark:text-white/70 space-y-1.5 border-t border-black/10 dark:border-white/10 pt-3">
            <div>
              <strong>Cara Cepat Setup Sub-Kalender Google Calendar:</strong>
            </div>
            <ol className="list-decimal list-inside space-y-1">
              <li>Buat 1 kalender baru khusus (mis. <em>Portfolio Seasons</em>) di Google Calendar agar terpisah dari jadwal pribadi.</li>
              <li>Buka <em>Settings and sharing</em> kalender tersebut, lalu salin <strong>Secret address in iCal format</strong> (<code>.ics</code>) dan tempel di Opsi A di atas.</li>
              <li>Buat event (bisa berulang tiap tahun) dengan salah satu tag di judul/deskripsi:</li>
            </ol>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <code className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">[SEASON:HUJAN]</code>
              <code className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">[SEASON:PANCAROBA1]</code>
              <code className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">[SEASON:KEMARAU]</code>
              <code className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">[SEASON:PANCAROBA2]</code>
              <code className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">[CLUE: Teks singkat opsional]</code>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-white/55">
              Tag alternatif <code>[SEASON:RAINY]</code>, <code>[SEASON:BLOOM]</code>, <code>[SEASON:DRY]</code>, dan <code>[SEASON:AUTUMN]</code> juga tetap didukung.
            </p>
          </div>
        </div>

        {/* Open-Meteo Live Weather Telemetry */}
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-sky-50/40 dark:bg-sky-500/5 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-gray-900 dark:text-white">
              <input
                name="useLiveWeather"
                type="checkbox"
                checked={useLiveWeather}
                onChange={(e) => setUseLiveWeather(e.target.checked)}
                disabled={!dbReady}
                className="h-4 w-4 accent-gray-900 dark:accent-white"
              />
              Aktifkan Cuaca Live Open-Meteo (Gratis tanpa API Key)
            </label>

            <button
              type="button"
              disabled={!dbReady || locationBusy}
              onClick={handleUseDeviceLocation}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-500/30 bg-white dark:bg-white/10 px-3 text-xs font-medium text-sky-900 dark:text-sky-200 hover:bg-sky-50 dark:hover:bg-white/15 shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {locationBusy ? 'Mendeteksi Lokasi HP...' : 'Gunakan Lokasi Perangkat Saat Ini'}
            </button>
          </div>

          {locationNotice && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                locationNotice.kind === 'success'
                  ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200'
                  : 'border-amber-500/30 bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200'
              }`}
            >
              {locationNotice.text}
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="weather-location">
                Nama Lokasi / Kota
              </label>
              <input
                id="weather-location"
                name="weatherLocation"
                value={weatherLocation}
                onChange={(e) => setWeatherLocation(e.target.value)}
                placeholder="Pekalongan"
                disabled={!dbReady}
                className={inputCls}
              />
            </div>

            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="weather-lat">
                Latitude
              </label>
              <input
                id="weather-lat"
                name="weatherLat"
                type="number"
                step="any"
                value={weatherLat}
                onChange={(e) => setWeatherLat(e.target.value)}
                placeholder="-6.8898"
                disabled={!dbReady}
                className={inputCls}
              />
            </div>

            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-gray-700 dark:text-white/80" htmlFor="weather-lon">
                Longitude
              </label>
              <input
                id="weather-lon"
                name="weatherLon"
                type="number"
                step="any"
                value={weatherLon}
                onChange={(e) => setWeatherLon(e.target.value)}
                placeholder="109.6746"
                disabled={!dbReady}
                className={inputCls}
              />
            </div>
          </div>

          <p className="text-xs text-gray-600 dark:text-white/70">
            Menampilkan suhu dan kondisi langit aktual pada pill Hero (<code>SeasonCluePill</code>) dengan cache 15 menit. Saat Open-Meteo mendeteksi mendung pekat, hujan, atau badai petir, jumlah awan, hujan, genangan footer, dan kilat ikut beradaptasi otomatis.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          {!dbReady ? (
            <div className="text-sm text-amber-800 dark:text-amber-200">
              Database belum dikonfigurasi. Pengaturan akan menggunakan mode otomatis bawaan.
            </div>
          ) : (
            <div className="text-xs text-gray-600 dark:text-white/70">
              Perubahan langsung memperbarui cache halaman utama.
            </div>
          )}
          <button
            type="submit"
            name="intent"
            value="save"
            disabled={!dbReady || submitting}
            className="h-10 rounded-xl px-5 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 dark:bg-white/15 dark:text-white dark:hover:bg-white/20 disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Pengaturan'}
          </button>
        </div>
      </form>
    </div>
  );
}
