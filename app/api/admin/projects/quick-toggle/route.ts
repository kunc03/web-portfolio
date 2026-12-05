import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { quickToggleProject } from '@/lib/projects';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isDbConfigured()) return NextResponse.json({ error: 'Database not configured' }, { status: 400 });

  try {
    const body = (await req.json()) as { id?: unknown; field?: unknown; value?: unknown };
    const field = body.field === 'isFeatured' ? 'isFeatured' : 'isVisible';
    await quickToggleProject({ id: body.id, field, value: body.value });
    revalidatePath('/');
    revalidatePath('/admin/projects');
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update project';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
