import { getAdminSession } from '@/lib/admin-auth';
import { syncAboutFromCv } from '@/lib/about';
import { isDbConfigured } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(new URL('/admin/about?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  try {
    await syncAboutFromCv();
    revalidatePath('/');
    revalidatePath('/admin/about');
    return NextResponse.redirect(new URL('/admin/about?synced=1', req.url), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyinkronkan About dari CV';
    const url = new URL('/admin/about', req.url);
    url.searchParams.set('error', message);
    return NextResponse.redirect(url, 303);
  }
}
