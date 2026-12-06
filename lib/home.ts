import { getDbPool, isDbConfigured } from '@/lib/db';

export type HomeContent = {
  headline: string;
  profileImageUrl: string;
  profileAlt: string;
  contactLabel: string;
  contactHref: string;
  cvLabel: string;
  cvUrl: string;
  linkedinUrl: string;
  showLinkedin: boolean;
  githubUrl: string;
  showGithub: boolean;
};

export const DEFAULT_HOME: HomeContent = {
  headline:
    "**Hello, I'm Bagus Kuncoro Aziz.** A *Frontend Software Engineer* building secure, localized **React**, **Next.js** & **Vue/Nuxt** enterprise web apps.",
  profileImageUrl: '/Bisa2.png',
  profileAlt: 'Kunc portrait',
  contactLabel: 'Contact me here',
  contactHref: '#contact',
  cvLabel: 'Download CV',
  cvUrl: '/CV.pdf',
  linkedinUrl: 'https://www.linkedin.com/in/bagus-kuncoro-851636275/',
  showLinkedin: true,
  githubUrl: 'https://github.com/kunc03/',
  showGithub: true,
};

async function ensureHomeTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS home_content (
      content_key TEXT PRIMARY KEY,
      headline TEXT NOT NULL,
      profile_image_url TEXT NOT NULL,
      profile_alt TEXT NOT NULL,
      contact_label TEXT NOT NULL,
      contact_href TEXT NOT NULL,
      cv_label TEXT NOT NULL,
      cv_url TEXT NOT NULL,
      linkedin_url TEXT NOT NULL,
      show_linkedin BOOLEAN NOT NULL DEFAULT TRUE,
      github_url TEXT NOT NULL,
      show_github BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function seedHomeIfEmpty() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO home_content (
        content_key,
        headline,
        profile_image_url,
        profile_alt,
        contact_label,
        contact_href,
        cv_label,
        cv_url,
        linkedin_url,
        show_linkedin,
        github_url,
        show_github,
        updated_at
      )
      VALUES ('home', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (content_key) DO NOTHING
    `,
    [
      DEFAULT_HOME.headline,
      DEFAULT_HOME.profileImageUrl,
      DEFAULT_HOME.profileAlt,
      DEFAULT_HOME.contactLabel,
      DEFAULT_HOME.contactHref,
      DEFAULT_HOME.cvLabel,
      DEFAULT_HOME.cvUrl,
      DEFAULT_HOME.linkedinUrl,
      DEFAULT_HOME.showLinkedin,
      DEFAULT_HOME.githubUrl,
      DEFAULT_HOME.showGithub,
    ]
  );
}

function normalizeText(value: unknown, fallback: string, maxLength: number, requiredLabel?: string): string {
  const str = String(value ?? '').replace(/\r\n/g, '\n').trim();
  if (!str) {
    if (requiredLabel) throw new Error(`${requiredLabel} wajib diisi`);
    return fallback;
  }
  if (str.length > maxLength) {
    throw new Error(`${requiredLabel ?? 'Teks'} maksimal ${maxLength} karakter`);
  }
  return str;
}

function normalizeSafeLink(
  value: unknown,
  opts: { fallback?: string; allowEmpty?: boolean; allowHash?: boolean; allowRelative?: boolean; label: string }
): string {
  const raw = String(value ?? '').trim();
  if (!raw) {
    if (opts.allowEmpty) return '';
    if (opts.fallback !== undefined) return opts.fallback;
    throw new Error(`${opts.label} wajib diisi`);
  }

  if (opts.allowHash && raw.startsWith('#') && raw.length > 1) {
    return raw;
  }

  if (opts.allowRelative && raw.startsWith('/') && !raw.startsWith('//')) {
    return raw;
  }

  try {
    const parsed = new URL(raw);
    if (['https:', 'http:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    // Fall through to error below
  }

  throw new Error(`${opts.label} harus berupa URL valid (https://, http://, mailto:, atau path /)`);
}

function normalizeBoolean(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'on' || value === 'true' || value === '1') return true;
  return false;
}

export async function getHome(): Promise<HomeContent> {
  if (!isDbConfigured()) return DEFAULT_HOME;

  try {
    await ensureHomeTable();
    await seedHomeIfEmpty();

    const pool = getDbPool();
    const { rows } = await pool.query<{
      headline: string;
      profile_image_url: string;
      profile_alt: string;
      contact_label: string;
      contact_href: string;
      cv_label: string;
      cv_url: string;
      linkedin_url: string;
      show_linkedin: boolean;
      github_url: string;
      show_github: boolean;
    }>(
      `
        SELECT
          headline,
          profile_image_url,
          profile_alt,
          contact_label,
          contact_href,
          cv_label,
          cv_url,
          linkedin_url,
          show_linkedin,
          github_url,
          show_github
        FROM home_content
        WHERE content_key = 'home'
        LIMIT 1
      `
    );

    const row = rows[0];
    if (!row) return DEFAULT_HOME;

    return {
      headline: row.headline || DEFAULT_HOME.headline,
      profileImageUrl: row.profile_image_url || DEFAULT_HOME.profileImageUrl,
      profileAlt: row.profile_alt || DEFAULT_HOME.profileAlt,
      contactLabel: row.contact_label || DEFAULT_HOME.contactLabel,
      contactHref: row.contact_href || DEFAULT_HOME.contactHref,
      cvLabel: row.cv_label || DEFAULT_HOME.cvLabel,
      cvUrl: row.cv_url || DEFAULT_HOME.cvUrl,
      linkedinUrl: row.linkedin_url ?? DEFAULT_HOME.linkedinUrl,
      showLinkedin: row.show_linkedin ?? DEFAULT_HOME.showLinkedin,
      githubUrl: row.github_url ?? DEFAULT_HOME.githubUrl,
      showGithub: row.show_github ?? DEFAULT_HOME.showGithub,
    };
  } catch {
    return DEFAULT_HOME;
  }
}

export async function updateHome(input: {
  headline: unknown;
  profileImageUrl: unknown;
  profileAlt?: unknown;
  contactLabel: unknown;
  contactHref: unknown;
  cvLabel: unknown;
  cvUrl: unknown;
  linkedinUrl: unknown;
  showLinkedin: unknown;
  githubUrl: unknown;
  showGithub: unknown;
}): Promise<HomeContent> {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureHomeTable();

  const next: HomeContent = {
    headline: normalizeText(input.headline, DEFAULT_HOME.headline, 500, 'Teks Headline'),
    profileImageUrl: normalizeSafeLink(input.profileImageUrl, {
      fallback: DEFAULT_HOME.profileImageUrl,
      allowRelative: true,
      label: 'URL Foto Profil',
    }),
    profileAlt: normalizeText(input.profileAlt, DEFAULT_HOME.profileAlt, 120),
    contactLabel: normalizeText(input.contactLabel, DEFAULT_HOME.contactLabel, 60, 'Teks Tombol Contact'),
    contactHref: normalizeSafeLink(input.contactHref, {
      allowHash: true,
      allowRelative: true,
      label: 'Link Tombol Contact',
    }),
    cvLabel: normalizeText(input.cvLabel, DEFAULT_HOME.cvLabel, 60, 'Teks Tombol CV'),
    cvUrl: normalizeSafeLink(input.cvUrl, {
      allowRelative: true,
      label: 'URL File CV',
    }),
    linkedinUrl: normalizeSafeLink(input.linkedinUrl, {
      allowEmpty: true,
      label: 'URL LinkedIn',
    }),
    showLinkedin: normalizeBoolean(input.showLinkedin),
    githubUrl: normalizeSafeLink(input.githubUrl, {
      allowEmpty: true,
      label: 'URL GitHub / Git',
    }),
    showGithub: normalizeBoolean(input.showGithub),
  };

  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO home_content (
        content_key,
        headline,
        profile_image_url,
        profile_alt,
        contact_label,
        contact_href,
        cv_label,
        cv_url,
        linkedin_url,
        show_linkedin,
        github_url,
        show_github,
        updated_at
      )
      VALUES ('home', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (content_key)
      DO UPDATE SET
        headline = EXCLUDED.headline,
        profile_image_url = EXCLUDED.profile_image_url,
        profile_alt = EXCLUDED.profile_alt,
        contact_label = EXCLUDED.contact_label,
        contact_href = EXCLUDED.contact_href,
        cv_label = EXCLUDED.cv_label,
        cv_url = EXCLUDED.cv_url,
        linkedin_url = EXCLUDED.linkedin_url,
        show_linkedin = EXCLUDED.show_linkedin,
        github_url = EXCLUDED.github_url,
        show_github = EXCLUDED.show_github,
        updated_at = NOW()
    `,
    [
      next.headline,
      next.profileImageUrl,
      next.profileAlt,
      next.contactLabel,
      next.contactHref,
      next.cvLabel,
      next.cvUrl,
      next.linkedinUrl,
      next.showLinkedin,
      next.githubUrl,
      next.showGithub,
    ]
  );

  return next;
}
