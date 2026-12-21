import type { HomeContent } from '@/lib/home';
import type { ProjectItem } from '@/lib/projects';
import type { SkillItem } from '@/lib/skills';

const DEFAULT_SITE_URL = 'https://mypkunc.vercel.app';

export function getSiteUrl(): string {
  const candidates = [process.env.NEXT_PUBLIC_SITE_URL, DEFAULT_SITE_URL];
  for (const raw of candidates) {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall back to canonical production origin if env var is malformed
    }
  }
  return DEFAULT_SITE_URL;
}

export const SEO_CONFIG = {
  personName: 'Bagus Kuncoro Aziz',
  shortName: 'Bagus Kuncoro',
  alternateName: 'Kunc',
  roleTitle: 'Frontend & Full-Stack Software Engineer',
  siteName: 'Bagus Kuncoro Aziz',
  siteTitleDefault: 'Bagus Kuncoro Aziz | Frontend & Full-Stack Engineer',
  siteTitleTemplate: '%s | Bagus Kuncoro Aziz',
  ogTitle: 'Bagus Kuncoro Aziz — Frontend & Full-Stack Software Engineer',
  description:
    '2.5+ years shipping 10+ enterprise web apps with React, Next.js, TypeScript, Vue/Nuxt, 27-perm RBAC security, 5-language i18n, and AWS cloud hardening.',
  ogImagePath: '/og-image.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Bagus Kuncoro Aziz — Frontend & Full-Stack Software Engineer Portfolio',
  keywords: [
    'Bagus Kuncoro Aziz',
    'Bagus Kuncoro',
    'Frontend Software Engineer',
    'Full-Stack Web Developer',
    'React Developer',
    'Next.js Portfolio',
    'TypeScript',
    'Vue.js',
    'Nuxt.js',
    'Angular',
    'RxJS',
    'Laravel',
    'PostgreSQL',
    'Enterprise Web Applications',
    'RBAC Security Architecture',
    'AWS Cloud Security',
    'Localization i18n',
    'Tailwind CSS',
    'Indonesia Software Engineer',
  ],
} as const;

export function resolveAbsoluteUrl(pathOrUrl: string, baseUrl = getSiteUrl()): string {
  const trimmed = String(pathOrUrl ?? '').trim();
  if (!trimmed) return baseUrl;

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    return `${baseUrl}${trimmed}`;
  }

  return `${baseUrl}/${trimmed}`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildPortfolioJsonLd(input: {
  home: HomeContent;
  skills: SkillItem[];
  projects: ProjectItem[];
}) {
  const siteUrl = getSiteUrl();
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const profileId = `${siteUrl}/#profile`;
  const ogImageUrl = resolveAbsoluteUrl(SEO_CONFIG.ogImagePath, siteUrl);

  const portraitUrl = input.home.profileImageUrl
    ? resolveAbsoluteUrl(input.home.profileImageUrl, siteUrl)
    : ogImageUrl;

  const sameAs = [input.home.linkedinUrl, input.home.githubUrl]
    .map((url) => String(url ?? '').trim())
    .filter((url) => url.startsWith('https://') || url.startsWith('http://'));

  const knowsAbout = Array.from(
    new Set([
      ...input.skills.map((s) => s.name).filter(Boolean),
      'Frontend Architecture',
      'RBAC Security',
      'Multilingual i18n',
      'AWS Cloud Hardening',
    ])
  ).slice(0, 30);

  const showcasedProjects = input.projects
    .filter((p) => p.isVisible)
    .slice(0, 6)
    .map((project) => ({
      '@type': 'CreativeWork',
      name: project.title,
      description: project.description,
      keywords: project.tags.slice(0, 8).join(', '),
      ...(project.linkUrl && (project.linkUrl.startsWith('https://') || project.linkUrl.startsWith('http://'))
        ? { url: project.linkUrl }
        : {}),
      ...(project.repoUrl && (project.repoUrl.startsWith('https://') || project.repoUrl.startsWith('http://'))
        ? { sameAs: project.repoUrl }
        : {}),
      author: { '@id': personId },
    }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: siteUrl,
        name: SEO_CONFIG.siteName,
        description: SEO_CONFIG.description,
        inLanguage: 'en-US',
        publisher: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: SEO_CONFIG.personName,
        alternateName: SEO_CONFIG.alternateName,
        jobTitle: SEO_CONFIG.roleTitle,
        description: SEO_CONFIG.description,
        url: siteUrl,
        image: portraitUrl,
        worksFor: {
          '@type': 'Organization',
          name: 'PT Dynamic Talenta Navigator',
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Pekalongan University',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Semarang',
          addressCountry: 'ID',
        },
        sameAs,
        knowsAbout,
      },
      {
        '@type': 'ProfilePage',
        '@id': profileId,
        url: siteUrl,
        name: SEO_CONFIG.ogTitle,
        description: SEO_CONFIG.description,
        inLanguage: 'en-US',
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ogImageUrl,
          width: SEO_CONFIG.ogImageWidth,
          height: SEO_CONFIG.ogImageHeight,
        },
        ...(showcasedProjects.length > 0 ? { hasPart: showcasedProjects } : {}),
      },
    ],
  };
}
