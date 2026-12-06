import type { MetadataRoute } from 'next';
import { SEO_CONFIG } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SEO_CONFIG.ogTitle,
    short_name: SEO_CONFIG.shortName,
    description: SEO_CONFIG.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#070b14',
    theme_color: '#0ea5e9',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '128x128',
        type: 'image/x-icon',
      },
    ],
  };
}
