import { resolveProjectPreviewSrc } from '@/lib/project-images';
import { getProjects } from '@/lib/projects';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await getProjects();
  return NextResponse.json(
    items.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      role: p.role,
      clientLabel: p.clientLabel,
      description: p.description,
      metrics: p.metrics,
      highlights: p.highlights,
      tags: p.tags,
      imageKey: p.imageKey,
      imageSrc: resolveProjectPreviewSrc(p.imageKey),
      linkUrl: p.linkUrl,
      repoUrl: p.repoUrl,
      ctaLabel: p.ctaLabel,
      isFeatured: p.isFeatured,
      sortOrder: p.sortOrder,
      isVisible: p.isVisible,
    }))
  );
}
