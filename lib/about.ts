import { getDbPool, isDbConfigured } from '@/lib/db';

export type AboutContent = {
  paragraphs: string[];
};

const DEFAULT_ABOUT: AboutContent = {
  paragraphs: [
    "I'm a Frontend & Full-Stack Software Engineer with 2.5+ years of production experience building secure enterprise portals, financial risk dashboards, and multilingual web applications for Japanese and Indonesian clients — from analyzing requirements and signing Statements of Work (SOW) to shipping 10+ production systems. Promoted from Intern to Full-Time within 3 months, I focus on transforming complex workflows into intuitive, maintainable user experiences.",
    "My core stack spans React, Next.js, TypeScript, Vue 3 / Nuxt 3–4, and Angular (v15–20, RxJS) alongside Shadcn UI, Material-UI, Angular Material, PrimeNG, PrimeVue, Tailwind CSS, Laravel, PostgreSQL/Supabase, Firebase, and Strapi CMS. On the engineering and security side, I build 27-permission RBAC architectures, JWT/OAuth2 flows, hybrid AES/RSA request encryption, 5–6 language localization (i18n), offline caching (Service Workers & IndexedDB), automated Vitest & Jasmine/Karma test suites, and AWS cloud forensics & zero-data-loss CVE patching across EC2, EBS, IAM, SES, CloudWatch, and CloudTrail.",
    "While I hold a Bachelor's degree in Fisheries from Pekalongan University (GPA 3.81), serving four semesters as a teaching assistant and training in UKM Menwa built the analytical discipline and leadership I apply daily in Agile teams — collaborating closely with UI/UX Designers (Figma design handoff & responsive UI slicing), Product Owners, Backend Engineers, and Customer Success.",
  ],
};

async function ensureAboutTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS about_content (
      content_key TEXT PRIMARY KEY,
      paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function seedAboutIfEmpty() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO about_content (content_key, paragraphs, updated_at)
      VALUES ('about', $1::jsonb, NOW())
      ON CONFLICT (content_key) DO NOTHING
    `,
    [JSON.stringify(DEFAULT_ABOUT.paragraphs)]
  );
}

function normalizeParagraphs(value: unknown) {
  if (Array.isArray(value)) {
    const items = value.map((v) => String(v ?? '').trim()).filter(Boolean);
    return Array.from(new Set(items)).slice(0, 50);
  }

  const raw = String(value ?? '').replace(/\r\n/g, '\n').trim();
  if (!raw) return [];
  const parts = raw
    .split(/\n\s*\n/g)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.slice(0, 50);
}

export async function getAbout() {
  if (!isDbConfigured()) return DEFAULT_ABOUT;

  try {
    await ensureAboutTable();
    await seedAboutIfEmpty();

    const pool = getDbPool();
    const { rows } = await pool.query<{ paragraphs: unknown }>(
      `
        SELECT paragraphs
        FROM about_content
        WHERE content_key = 'about'
        LIMIT 1
      `
    );

    const paragraphs = Array.isArray(rows[0]?.paragraphs) ? (rows[0]!.paragraphs as unknown[]).map((v) => String(v ?? '').trim()).filter(Boolean) : [];
    return { paragraphs: paragraphs.length ? paragraphs : DEFAULT_ABOUT.paragraphs };
  } catch {
    return DEFAULT_ABOUT;
  }
}

export async function updateAbout(input: { paragraphs: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureAboutTable();

  const paragraphs = normalizeParagraphs(input.paragraphs);
  if (paragraphs.length === 0) throw new Error('About wajib diisi');

  const pool = getDbPool();
  await pool.query(
    `
      INSERT INTO about_content (content_key, paragraphs, updated_at)
      VALUES ('about', $1::jsonb, NOW())
      ON CONFLICT (content_key)
      DO UPDATE SET paragraphs = EXCLUDED.paragraphs, updated_at = NOW()
    `,
    [JSON.stringify(paragraphs)]
  );
}

export async function syncAboutFromCv() {
  await updateAbout({ paragraphs: DEFAULT_ABOUT.paragraphs });
  return DEFAULT_ABOUT;
}

