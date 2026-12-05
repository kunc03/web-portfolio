import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { deleteExperience } from '@/lib/experiences';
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
    const formData = await req.formData();
    await deleteExperience({ id: formData.get('id') });

    revalidatePath('/');
    revalidatePath('/admin/experiences');
    return NextResponse.redirect(new URL('/admin/experiences?deleted=1', req.url), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghapus experience';
    const url = new URL('/admin/experiences', req.url);
    url.searchParams.set('error', message);
    return NextResponse.redirect(url, 303);
  }
}
