import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { seedCvProjects } from '@/lib/projects';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(new URL('/admin/projects?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  try {
    const { added, updated, skipped } = await seedCvProjects();
    revalidatePath('/');
    revalidatePath('/admin/projects');
    const url = new URL('/admin/projects', req.url);
    url.searchParams.set('imported', String(added));
    url.searchParams.set('updated', String(updated));
    url.searchParams.set('skipped', String(skipped));
    return NextResponse.redirect(url, 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal mengimpor project CV';
    const url = new URL('/admin/projects', req.url);
    url.searchParams.set('error', message);
    return NextResponse.redirect(url, 303);
  }
}
