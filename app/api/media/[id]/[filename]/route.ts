import { getMediaFileById } from '@/lib/media';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string; filename: string }> }
) {
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isFinite(numericId) || numericId <= 0) {
    return new NextResponse('Invalid media ID', { status: 400 });
  }

  const file = await getMediaFileById(numericId);
  if (!file) {
    return new NextResponse('File not found', { status: 404 });
  }

  const dispositionType = req.nextUrl.searchParams.get('download') === '1' ? 'attachment' : 'inline';
  const safeFilename = file.filename.replace(/"/g, '');

  return new NextResponse(new Uint8Array(file.data), {
    status: 200,
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(file.data.length),
      'Content-Disposition': `${dispositionType}; filename="${safeFilename}"`,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
