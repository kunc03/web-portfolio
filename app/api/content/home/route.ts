import { getHome } from '@/lib/home';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const home = await getHome();
  return NextResponse.json(home, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
