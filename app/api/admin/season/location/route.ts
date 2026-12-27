import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { getSeasonSettings, updateSeasonSettings } from '@/lib/season';
import {
  clearWeatherMemoryCache,
  fetchOpenMeteoWeather,
  reverseGeocodeCity,
  SEASON_WEATHER_CACHE_TAG,
} from '@/lib/season-weather';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface LocationUpdateBody {
  latitude?: unknown;
  longitude?: unknown;
  locationName?: unknown;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Database belum dikonfigurasi' }, { status: 503 });
  }

  try {
    const body = (await req.json()) as LocationUpdateBody;
    const rawLat = Number(body?.latitude);
    const rawLon = Number(body?.longitude);

    if (!Number.isFinite(rawLat) || rawLat < -90 || rawLat > 90) {
      return NextResponse.json({ error: 'Latitude tidak valid' }, { status: 400 });
    }
    if (!Number.isFinite(rawLon) || rawLon < -180 || rawLon > 180) {
      return NextResponse.json({ error: 'Longitude tidak valid' }, { status: 400 });
    }

    const roundedLat = Math.round(rawLat * 10000) / 10000;
    const roundedLon = Math.round(rawLon * 10000) / 10000;
    const explicitName = String(body?.locationName ?? '').trim().slice(0, 64);

    const resolvedLocationName = explicitName || (await reverseGeocodeCity(roundedLat, roundedLon));
    const existing = await getSeasonSettings();

    const updated = await updateSeasonSettings({
      mode: existing.mode,
      manualSeason: existing.manualSeason,
      useGoogleCalendar: existing.useGoogleCalendar,
      calendarId: existing.calendarId,
      useLiveWeather: true,
      weatherLocation: resolvedLocationName,
      weatherLat: roundedLat,
      weatherLon: roundedLon,
    });

    clearWeatherMemoryCache();
    revalidateTag(SEASON_WEATHER_CACHE_TAG, { expire: 0 });
    revalidatePath('/');
    revalidatePath('/admin/season');

    const weatherResult = await fetchOpenMeteoWeather({
      locationName: updated.weatherLocation,
      latitude: updated.weatherLat,
      longitude: updated.weatherLon,
      bypassCache: true,
    });

    return NextResponse.json({
      ok: true,
      locationName: updated.weatherLocation,
      latitude: updated.weatherLat,
      longitude: updated.weatherLon,
      liveWeather: weatherResult.weather,
      weatherError: weatherResult.error,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal memperbarui lokasi cuaca';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
