import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { seedCvSkills } from '@/lib/skills';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(new URL('/admin/skills?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  try {
    const { added, skipped } = await seedCvSkills();
    revalidatePath('/');
    revalidatePath('/admin/skills');
    const url = new URL('/admin/skills', req.url);
    url.searchParams.set('imported', String(added));
    url.searchParams.set('skipped', String(skipped));
    return NextResponse.redirect(url, 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyinkronkan skill CV';
    const url = new URL('/admin/skills', req.url);
    url.searchParams.set('error', message);
    return NextResponse.redirect(url, 303);
  }
}
