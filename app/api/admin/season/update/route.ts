import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { updateSeasonSettings } from '@/lib/season';
import { SEASON_CALENDAR_CACHE_TAG } from '@/lib/season-calendar';
import { clearWeatherMemoryCache, SEASON_WEATHER_CACHE_TAG } from '@/lib/season-weather';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getRedirectUrl(req: NextRequest, params: Record<string, string>) {
  const url = new URL('/admin/season', req.url);
  const entries = Object.entries(params);
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry) url.searchParams.set(entry[0], entry[1]);
  }
  return url;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);

  try {
    const formData = await req.formData();
    const intent = String(formData.get('intent') ?? 'save');

    if (intent === 'revalidate') {
      clearWeatherMemoryCache();
      revalidateTag(SEASON_CALENDAR_CACHE_TAG, { expire: 0 });
      revalidateTag(SEASON_WEATHER_CACHE_TAG, { expire: 0 });
      revalidatePath('/');
      revalidatePath('/admin/season');
      return NextResponse.redirect(getRedirectUrl(req, { synced: '1' }), 303);
    }

    if (!isDbConfigured()) {
      return NextResponse.redirect(getRedirectUrl(req, { error: 'Database belum dikonfigurasi' }), 303);
    }

    await updateSeasonSettings({
      mode: formData.get('mode'),
      manualSeason: formData.get('manualSeason'),
      useGoogleCalendar: formData.get('useGoogleCalendar') === 'on',
      calendarId: formData.get('calendarId'),
      icsUrl: formData.get('icsUrl'),
      clearIcsUrl: formData.get('clearIcsUrl') === 'on',
      useLiveWeather: formData.get('useLiveWeather') === 'on',
      weatherLocation: formData.get('weatherLocation'),
      weatherLat: formData.get('weatherLat'),
      weatherLon: formData.get('weatherLon'),
    });

    clearWeatherMemoryCache();
    revalidateTag(SEASON_CALENDAR_CACHE_TAG, { expire: 0 });
    revalidateTag(SEASON_WEATHER_CACHE_TAG, { expire: 0 });
    revalidatePath('/');
    revalidatePath('/admin/season');
    return NextResponse.redirect(getRedirectUrl(req, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan musim';
    return NextResponse.redirect(getRedirectUrl(req, { error: message }), 303);
  }
}
