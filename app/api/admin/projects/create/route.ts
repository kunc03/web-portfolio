import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { resolveProjectFormImageKey } from '@/lib/project-upload';
import { createProject } from '@/lib/projects';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getRedirectUrl(req: NextRequest, params: Record<string, string>) {
  const url = new URL('/admin/projects', req.url);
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
    const imageKey = await resolveProjectFormImageKey(formData);

    await createProject({
      title: formData.get('title'),
      category: formData.get('category'),
      role: formData.get('role'),
      clientLabel: formData.get('clientLabel'),
      description: formData.get('description'),
      metrics: formData.get('metrics'),
      highlights: formData.get('highlights'),
      tags: formData.get('tags'),
      imageKey,
      linkUrl: formData.get('linkUrl'),
      repoUrl: formData.get('repoUrl'),
      ctaLabel: formData.get('ctaLabel'),
      isFeatured: formData.get('isFeatured') === 'on',
      isVisible: formData.get('isVisible') === 'on',
    });

    revalidatePath('/');
    revalidatePath('/admin/projects');
    return NextResponse.redirect(getRedirectUrl(req, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menambah project';
    return NextResponse.redirect(getRedirectUrl(req, { error: message }), 303);
  }
}
