import { resolveActiveSeason } from '@/lib/season';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const resolved = await resolveActiveSeason();

    return NextResponse.json(
      {
        season: resolved.season,
        customClue: resolved.customClue ?? null,
        liveWeather: resolved.liveWeather ?? null,
        seasonSource: resolved.source,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to resolve active season telemetry' }, { status: 500 });
  }
}
