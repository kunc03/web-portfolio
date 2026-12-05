import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { updateExperience } from '@/lib/experiences';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getRedirectUrl(req: NextRequest, id: unknown, params: Record<string, string>) {
  const numericId = Number(String(id ?? ''));
  const path = Number.isFinite(numericId) && numericId > 0 ? `/admin/experiences/${numericId}` : '/admin/experiences';
  const url = new URL(path, req.url);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(new URL('/admin/experiences?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  let experienceId: unknown = '';
  try {
    const formData = await req.formData();
    experienceId = formData.get('id');

    await updateExperience({
      id: experienceId,
      entryType: formData.get('entryType'),
      date: formData.get('date'),
      title: formData.get('title'),
      company: formData.get('company'),
      location: formData.get('location'),
      role: formData.get('role'),
      category: formData.get('category'),
      description: formData.get('description'),
      highlights: formData.get('highlights'),
      techStack: formData.get('techStack'),
      linkUrl: formData.get('linkUrl'),
      icon: formData.get('icon'),
      isFeatured: formData.get('isFeatured') === 'on',
      sortOrder: formData.get('sortOrder'),
      isVisible: formData.get('isVisible') === 'on',
    });

    revalidatePath('/');
    revalidatePath('/admin/experiences');
    revalidatePath(`/admin/experiences/${String(experienceId ?? '')}`);
    return NextResponse.redirect(getRedirectUrl(req, experienceId, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan perubahan experience';
    return NextResponse.redirect(getRedirectUrl(req, experienceId, { error: message }), 303);
  }
}
