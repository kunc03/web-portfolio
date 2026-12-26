import { getAdminSession } from '@/lib/admin-auth';
import { isValidSeasonKey, SEASON_PREVIEW_COOKIE } from '@/lib/season-presets';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

async function canUsePreview(): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true;
  const session = await getAdminSession();
  return Boolean(session);
}

export async function POST(req: NextRequest) {
  if (!(await canUsePreview())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let rawSeason: unknown = null;
  const contentType = req.headers.get('content-type') ?? '';

  if (contentType.includes('application/json')) {
    try {
      const body = (await req.json()) as { season?: unknown };
      rawSeason = body?.season;
    } catch {
      rawSeason = null;
    }
  } else {
    const formData = await req.formData().catch(() => null);
    rawSeason = formData?.get('season') ?? null;
  }

  if (!isValidSeasonKey(rawSeason)) {
    return NextResponse.json({ error: 'Invalid season key' }, { status: 400 });
  }

  const res = NextResponse.json({ ok: true, previewSeason: rawSeason });
  res.cookies.set({
    name: SEASON_PREVIEW_COOKIE,
    value: rawSeason,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 30, // 30 minutes temporary preview
  });

  revalidatePath('/');
  revalidatePath('/admin/season');
  return res;
}

export async function DELETE() {
  if (!(await canUsePreview())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, previewSeason: null });
  res.cookies.set({
    name: SEASON_PREVIEW_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });

  revalidatePath('/');
  revalidatePath('/admin/season');
  return res;
}
