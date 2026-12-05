import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { quickToggleExperience } from '@/lib/experiences';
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
    await quickToggleExperience({ id: body.id, field, value: body.value });
    revalidatePath('/');
    revalidatePath('/admin/experiences');
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update experience';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
