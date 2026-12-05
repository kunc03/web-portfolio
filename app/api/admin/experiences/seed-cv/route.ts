import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { seedCvExperiences } from '@/lib/experiences';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(new URL('/admin/experiences?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  try {
    const { added, updated, skipped } = await seedCvExperiences();
    revalidatePath('/');
    revalidatePath('/admin/experiences');
    const url = new URL('/admin/experiences', req.url);
    url.searchParams.set('imported', String(added));
    url.searchParams.set('updated', String(updated));
    url.searchParams.set('skipped', String(skipped));
    return NextResponse.redirect(url, 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengimpor data CV';
    const url = new URL('/admin/experiences', req.url);
    url.searchParams.set('error', message);
    return NextResponse.redirect(url, 303);
  }
}
