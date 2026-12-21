import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { resolveProjectFormImageKey } from '@/lib/project-upload';
import { updateProject } from '@/lib/projects';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getRedirectUrl(req: NextRequest, id: unknown, params: Record<string, string>) {
  const numericId = Number(String(id ?? ''));
  const path = Number.isFinite(numericId) && numericId > 0 ? `/admin/projects/${numericId}` : '/admin/projects';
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
    return NextResponse.redirect(new URL('/admin/projects?error=Database+belum+dikonfigurasi', req.url), 303);
  }

  let projectId: unknown = '';
  try {
    const formData = await req.formData();
    projectId = formData.get('id');
    const imageKey = await resolveProjectFormImageKey(formData);

    await updateProject({
      id: projectId,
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
      sortOrder: formData.get('sortOrder'),
      isVisible: formData.get('isVisible') === 'on',
    });

    revalidatePath('/');
    revalidatePath('/admin/projects');
    revalidatePath(`/admin/projects/${String(projectId ?? '')}`);
    return NextResponse.redirect(getRedirectUrl(req, projectId, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan perubahan project';
    return NextResponse.redirect(getRedirectUrl(req, projectId, { error: message }), 303);
  }
}
