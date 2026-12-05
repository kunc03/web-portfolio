import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { createExperience } from '@/lib/experiences';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getRedirectUrl(req: NextRequest, params: Record<string, string>) {
  const url = new URL('/admin/experiences', req.url);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(getRedirectUrl(req, { error: 'Database belum dikonfigurasi' }), 303);
  }

  try {
    const formData = await req.formData();
    await createExperience({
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
      isVisible: formData.get('isVisible') === 'on',
    });

    revalidatePath('/');
    revalidatePath('/admin/experiences');
    return NextResponse.redirect(getRedirectUrl(req, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menambah experience';
    return NextResponse.redirect(getRedirectUrl(req, { error: message }), 303);
  }
}
