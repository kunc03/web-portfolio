import { getDbPool, isDbConfigured } from '@/lib/db';

export type ExperienceEntryType = 'work' | 'project';

export type ExperienceItem = {
  id: number;
  entryType: ExperienceEntryType;
  date: string;
  title: string;
  company: string;
  location: string;
  role: string;
  category: string;
  description: string;
  highlights: string[];
  techStack: string[];
  linkUrl: string;
  icon: string;
  isFeatured: boolean;
  sortOrder: number;
  isVisible: boolean;
};

/**
 * Work Experience entries derived from the CV.
 * Key Production & Featured Projects are showcased separately in the Projects section.
 */
export const CV_EXPERIENCES: Array<Omit<ExperienceItem, 'id' | 'sortOrder'>> = [
  {
    entryType: 'work',
    date: 'Oct 2024 – Present',
    title: 'Frontend & Full-Stack Web Developer',
    company: 'PT Dynamic Talenta Navigator',
    location: 'Onsite · Semarang, Indonesia',
    role: 'Full-Time Developer',
    category: 'Full-Time',
    description:
      'Led frontend architecture and shipped secure, full-stack features across 10+ production web applications for Japanese and Indonesian enterprise clients, spanning React/Next.js, Vue/Nuxt, Angular (v15–20), Laravel, PostgreSQL/Supabase, and AWS infrastructure hardening.',
    highlights: [
      '**Enterprise Portals & Multi-Client Delivery:** Shipped 10+ production web applications across React, Next.js, TypeScript, Nuxt 3/4, Vue 3, Angular (v15–20), Laravel, PostgreSQL/Supabase, and Firebase—modernizing enterprise certification, pension claims, risk analytics, and multi-tenant workflows.',
      '**E-Commerce, Gamification & Automated Testing:** Engineered a configurable gamification platform across 7+ live Japanese campaigns (1,400+ FE / 850+ Laravel BE commits) and served as primary frontend developer (570+ commits) for a 5-language B2B2C platform with Stripe Elements checkout, JST cutoff RPCs, and Vitest E2E suites.',
      '**Enterprise Pension & Financial Systems (Angular 15–20):** Shipped workflow validations, security improvements, and Angular 15 → 20 upgrades across a 4-portal pension & financial claims platform—implementing RxJS caching/token-refresh flows (BehaviorSubject, shareReplay, switchMap), JWT/OAuth2 guards, AES/RSA payload encryption interceptors, Jasmine/Karma tests, and ExcelJS/jsPDF exports.',
      '**RBAC, Real-Time Sync & Concurrency:** Engineered a 27-permission RBAC matrix enforced across UI, Firestore Security Rules, and Cloud Functions v2, alongside IndexedDB offline caching, WebSocket sync (Socket.io / Pusher / Echo), KTP/NIK OCR workflows, and anti-double-submit locks.',
      '**AWS Cloud Forensics & Incident Hardening:** Led read-only AWS security forensics across 9+ containerized production apps using EC2, EBS Snapshot comparison, CloudShell, CloudWatch, CloudTrail, IAM, and Amazon SES—restricting VPC/RDS security groups, enforcing IMDSv2, and auditing 113k+ Git commits across 74 repositories.',
      '**Zero-Data-Loss CVE Patching & Optimization:** Patched critical unauthenticated RCE vulnerabilities across 9 live Docker/FrankenPHP services via two-stage image validation (~30–40s swap, zero data loss), Nginx CSP & `/storage` execution blocks, signed 100k+ row streaming CSV exports, and Service Worker caching.',
    ],
    techStack: [
      'React',
      'Next.js',
      'TypeScript',
      'Nuxt 3/4',
      'Vue 3',
      'Angular (v15–20)',
      'RxJS 7',
      'Laravel',
      'PostgreSQL',
      'Stripe Elements',
      'RBAC & Web Security',
      'AWS (EC2, IAM, SES, CloudWatch, CloudTrail)',
      'Docker',
      'Supabase',
      'Firebase',
      'Vitest',
      'Jasmine & Karma',
      'i18n',
    ],
    linkUrl: '',
    icon: 'pi pi-briefcase',
    isFeatured: true,
    isVisible: true,
  },
  {
    entryType: 'work',
    date: 'Jul 2024 – Sep 2024',
    title: 'Frontend Developer Intern',
    company: 'PT Dynamic Talenta Navigator',
    location: 'Onsite · Semarang, Indonesia',
    role: 'Intern',
    category: 'Internship',
    description:
      'Built modular, accessible UI components and multi-step forms with modern validation and internationalization practices.',
    highlights: [
      '**Reusable UI & Validation Architecture:** Built modular, accessible components and multi-step forms from Figma design specs using Next.js, React, Zustand, Zod, Tailwind CSS, and Shadcn UI following modern i18n practices.',
      '**Accelerated Promotion:** Demonstrated strong ownership and code quality across client deliverables, earning a full-time promotion within 3 months.',
    ],
    techStack: ['Next.js', 'React', 'Zustand', 'Zod', 'Tailwind CSS', 'Shadcn UI', 'i18n'],
    linkUrl: '',
    icon: 'pi pi-code',
    isFeatured: false,
    isVisible: true,
  },
  {
    entryType: 'work',
    date: '4 Semesters',
    title: 'Lecturer Assistant (Teaching Assistant)',
    company: 'Faculty of Fisheries, Pekalongan University',
    location: 'Pekalongan, Indonesia',
    role: 'Teaching Assistant',
    category: 'Academic',
    description:
      'Supported practical laboratory instruction, technical guidance, grading, and student mentoring across 4 consecutive semesters.',
    highlights: [
      '**Instruction & Mentorship:** Assisted lecturers with instructional material preparation, laboratory guidance, grading, and student mentoring.',
    ],
    techStack: ['Mentoring', 'Instruction', 'Lab Supervision', 'Technical Guidance'],
    linkUrl: '',
    icon: 'pi pi-book',
    isFeatured: false,
    isVisible: true,
  },
];

const DEFAULT_EXPERIENCES: Array<Omit<ExperienceItem, 'id'>> = CV_EXPERIENCES.map((e, idx) => ({
  ...e,
  sortOrder: idx + 1,
}));

async function ensureExperiencesTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS experiences (
      id SERIAL PRIMARY KEY,
      entry_type TEXT NOT NULL DEFAULT 'work',
      date TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      company TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
      link_url TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT '',
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS entry_type TEXT NOT NULL DEFAULT 'work';`);
  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS highlights JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS link_url TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE experiences ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;`);
}

async function seedExperiencesIfEmpty() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  const { rows } = await pool.query<{ count: string }>('SELECT COUNT(*)::text as count FROM experiences');
  const count = Number(rows[0]?.count ?? '0');
  if (count > 0) return;

  for (const e of DEFAULT_EXPERIENCES) {
    await pool.query(
      `
        INSERT INTO experiences
          (entry_type, date, title, company, location, role, category, description, highlights, tech_stack, link_url, icon, is_featured, sort_order, is_visible)
        VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      `,
      [
        e.entryType,
        e.date,
        e.title,
        e.company,
        e.location,
        e.role,
        e.category,
        e.description,
        JSON.stringify(e.highlights),
        JSON.stringify(e.techStack),
        e.linkUrl,
        e.icon,
        e.isFeatured,
        e.sortOrder,
        e.isVisible,
      ]
    );
  }
}

function normalizeRequiredText(value: unknown, label: string, maxLen = 5000) {
  const s = String(value ?? '').trim();
  if (!s) throw new Error(`${label} wajib diisi`);
  if (s.length > maxLen) throw new Error(`${label} terlalu panjang`);
  return s;
}

function normalizeOptionalText(value: unknown, fallback = '', maxLen = 5000) {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  return s.slice(0, maxLen);
}

function normalizeEntryType(value: unknown): ExperienceEntryType {
  return String(value ?? '').trim().toLowerCase() === 'project' ? 'project' : 'work';
}

function normalizeLinkUrl(value: unknown) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw.slice(0, 500);
  try {
    const parsed = new URL(raw);
    if (['https:', 'http:'].includes(parsed.protocol)) {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    // fall through
  }
  throw new Error('Link URL harus berupa URL http(s) yang valid atau dikosongkan');
}

function normalizeSortOrder(value: unknown) {
  const n = Number(String(value ?? '0'));
  if (!Number.isFinite(n)) throw new Error('Sort order tidak valid');
  return Math.trunc(n);
}

function normalizeBoolean(value: unknown) {
  if (typeof value === 'boolean') return value;
  if (value === 'on' || value === 'true' || value === '1') return true;
  if (value === 'false' || value === '0') return false;
  return Boolean(value);
}

function normalizeTechStack(value: unknown) {
  if (Array.isArray(value)) {
    const items = value.map((v) => String(v ?? '').trim()).filter(Boolean);
    return Array.from(new Set(items)).slice(0, 50);
  }

  const s = String(value ?? '').trim();
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        return Array.from(new Set(parsed.map((v) => String(v ?? '').trim()).filter(Boolean))).slice(0, 50);
      }
    } catch {
      // fall back to comma split
    }
  }
  const items = s
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  return Array.from(new Set(items)).slice(0, 50);
}

function normalizeHighlights(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v ?? '').trim()).filter(Boolean).slice(0, 20);
  }
  const raw = String(value ?? '').replace(/\r\n/g, '\n').trim();
  if (!raw) return [];
  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v ?? '').trim()).filter(Boolean).slice(0, 20);
      }
    } catch {
      // fall back to line split
    }
  }
  return raw
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 20);
}

export async function getExperiences(input?: { includeHidden?: boolean }): Promise<ExperienceItem[]> {
  const includeHidden = Boolean(input?.includeHidden);

  if (!isDbConfigured()) {
    return DEFAULT_EXPERIENCES.map((e, idx) => ({ id: -(idx + 1), ...e })).filter((e) => includeHidden || e.isVisible);
  }

  try {
    await ensureExperiencesTable();
    await seedExperiencesIfEmpty();

    const pool = getDbPool();
    const { rows } = await pool.query<{
      id: number;
      entry_type: string;
      date: string;
      title: string;
      company: string;
      location: string;
      role: string;
      category: string;
      description: string;
      highlights: unknown;
      tech_stack: unknown;
      link_url: string;
      icon: string;
      is_featured: boolean;
      sort_order: number;
      is_visible: boolean;
    }>(
      `
        SELECT
          id,
          entry_type,
          date,
          title,
          company,
          location,
          role,
          category,
          description,
          highlights,
          tech_stack,
          link_url,
          icon,
          is_featured,
          sort_order,
          is_visible
        FROM experiences
        ${includeHidden ? '' : 'WHERE is_visible = TRUE'}
        ORDER BY sort_order ASC, id ASC
      `
    );

    return rows.map((r) => ({
      id: r.id,
      entryType: normalizeEntryType(r.entry_type),
      date: r.date || '',
      title: r.title,
      company: r.company || '',
      location: r.location || '',
      role: r.role || '',
      category: r.category || '',
      description: r.description || '',
      highlights: Array.isArray(r.highlights) ? (r.highlights as unknown[]).map((v) => String(v)).filter(Boolean) : [],
      techStack: Array.isArray(r.tech_stack) ? (r.tech_stack as unknown[]).map((v) => String(v)).filter(Boolean) : [],
      linkUrl: r.link_url || '',
      icon: r.icon || '',
      isFeatured: Boolean(r.is_featured),
      sortOrder: r.sort_order,
      isVisible: r.is_visible,
    }));
  } catch {
    return DEFAULT_EXPERIENCES.map((e, idx) => ({ id: -(idx + 1), ...e })).filter((e) => includeHidden || e.isVisible);
  }
}

export async function createExperience(input: {
  entryType?: unknown;
  date?: unknown;
  title: unknown;
  company?: unknown;
  location?: unknown;
  role?: unknown;
  category?: unknown;
  description?: unknown;
  highlights?: unknown;
  techStack: unknown;
  linkUrl?: unknown;
  icon?: unknown;
  isFeatured?: unknown;
  sortOrder?: unknown;
  isVisible?: unknown;
}) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  const entryType = normalizeEntryType(input.entryType);
  const title = normalizeRequiredText(input.title, 'Jabatan / Role', 200);
  const date = normalizeOptionalText(input.date, '', 200);
  const company = normalizeOptionalText(input.company, '', 200);
  const location = normalizeOptionalText(input.location, '', 200);
  const role = normalizeOptionalText(input.role, '', 160);
  const category = normalizeOptionalText(input.category, 'Full-Time', 60);
  const description = normalizeOptionalText(input.description, '', 5000);
  const highlights = normalizeHighlights(input.highlights);
  if (!description && highlights.length === 0) {
    throw new Error('Isi minimal ringkasan deskripsi atau 1 poin highlight');
  }
  const techStack = normalizeTechStack(input.techStack);
  const linkUrl = normalizeLinkUrl(input.linkUrl);
  const icon = normalizeOptionalText(input.icon, 'pi pi-briefcase', 100);
  const isFeatured = normalizeBoolean(input.isFeatured ?? false);
  const sortOrder =
    input.sortOrder === undefined || input.sortOrder === null || String(input.sortOrder).trim() === ''
      ? null
      : normalizeSortOrder(input.sortOrder);
  const isVisible = normalizeBoolean(input.isVisible ?? true);

  const pool = getDbPool();
  const finalSortOrder =
    sortOrder ??
    Number(
      (await pool.query<{ next_sort_order: number }>('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort_order FROM experiences;')).rows[0]
        ?.next_sort_order ?? 1
    );

  await pool.query(
    `
      INSERT INTO experiences
        (entry_type, date, title, company, location, role, category, description, highlights, tech_stack, link_url, icon, is_featured, sort_order, is_visible)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `,
    [
      entryType,
      date,
      title,
      company,
      location,
      role,
      category,
      description,
      JSON.stringify(highlights),
      JSON.stringify(techStack),
      linkUrl,
      icon,
      isFeatured,
      finalSortOrder,
      isVisible,
    ]
  );
}

export async function updateExperience(input: {
  id: unknown;
  entryType?: unknown;
  date?: unknown;
  title: unknown;
  company?: unknown;
  location?: unknown;
  role?: unknown;
  category?: unknown;
  description?: unknown;
  highlights?: unknown;
  techStack: unknown;
  linkUrl?: unknown;
  icon?: unknown;
  isFeatured?: unknown;
  sortOrder: unknown;
  isVisible: unknown;
}) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const entryType = normalizeEntryType(input.entryType);
  const title = normalizeRequiredText(input.title, 'Jabatan / Role', 200);
  const date = normalizeOptionalText(input.date, '', 200);
  const company = normalizeOptionalText(input.company, '', 200);
  const location = normalizeOptionalText(input.location, '', 200);
  const role = normalizeOptionalText(input.role, '', 160);
  const category = normalizeOptionalText(input.category, 'Full-Time', 60);
  const description = normalizeOptionalText(input.description, '', 5000);
  const highlights = normalizeHighlights(input.highlights);
  if (!description && highlights.length === 0) {
    throw new Error('Isi minimal ringkasan deskripsi atau 1 poin highlight');
  }
  const techStack = normalizeTechStack(input.techStack);
  const linkUrl = normalizeLinkUrl(input.linkUrl);
  const icon = normalizeOptionalText(input.icon, 'pi pi-briefcase', 100);
  const isFeatured = normalizeBoolean(input.isFeatured ?? false);
  const sortOrder = normalizeSortOrder(input.sortOrder);
  const isVisible = normalizeBoolean(input.isVisible);

  const pool = getDbPool();
  await pool.query(
    `
      UPDATE experiences
      SET
        entry_type = $2,
        date = $3,
        title = $4,
        company = $5,
        location = $6,
        role = $7,
        category = $8,
        description = $9,
        highlights = $10,
        tech_stack = $11,
        link_url = $12,
        icon = $13,
        is_featured = $14,
        sort_order = $15,
        is_visible = $16,
        updated_at = NOW()
      WHERE id = $1
    `,
    [
      id,
      entryType,
      date,
      title,
      company,
      location,
      role,
      category,
      description,
      JSON.stringify(highlights),
      JSON.stringify(techStack),
      linkUrl,
      icon,
      isFeatured,
      sortOrder,
      isVisible,
    ]
  );
}

export async function quickToggleExperience(input: { id: unknown; field: 'isVisible' | 'isFeatured'; value: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const boolVal = normalizeBoolean(input.value);
  const col = input.field === 'isFeatured' ? 'is_featured' : 'is_visible';

  const pool = getDbPool();
  await pool.query(`UPDATE experiences SET ${col} = $2, updated_at = NOW() WHERE id = $1`, [id, boolVal]);
}

/**
 * Imports missing CV Work Experience entries into `experiences` and upgrades legacy seed rows
 * only if they do not have highlights yet.
 */
export async function seedCvExperiences(): Promise<{ added: number; updated: number; skipped: number }> {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  const pool = getDbPool();
  const { rows: existingRows } = await pool.query<{
    id: number;
    entry_type: string;
    title: string;
    company: string;
    highlights: unknown;
    sort_order: number;
  }>('SELECT id, entry_type, title, company, highlights, sort_order FROM experiences ORDER BY sort_order ASC, id ASC');

  const existingByKey = new Set(existingRows.map((r) => `${normalizeEntryType(r.entry_type)}::${r.title.trim().toLowerCase()}`));
  let maxSortOrder = existingRows.reduce((max, r) => Math.max(max, r.sort_order), 0);

  let added = 0;
  let updated = 0;
  let skipped = 0;

  await pool.query('BEGIN');
  try {
    const fullTimeCv = CV_EXPERIENCES[0]!;
    const existingFullTime = existingRows.find(
      (r) =>
        normalizeEntryType(r.entry_type) === 'work' &&
        r.company.trim().toLowerCase() === 'pt dynamic talenta navigator' &&
        (r.title.trim().toLowerCase() === 'frontend developer' || r.title.trim().toLowerCase() === fullTimeCv.title.toLowerCase())
    );
    if (existingFullTime) {
      await pool.query(
        `
          UPDATE experiences
          SET
            title = $2,
            role = $3,
            category = $4,
            description = $5,
            highlights = $6,
            tech_stack = $7,
            is_featured = $8,
            updated_at = NOW()
          WHERE id = $1
        `,
        [
          existingFullTime.id,
          fullTimeCv.title,
          fullTimeCv.role,
          fullTimeCv.category,
          fullTimeCv.description,
          JSON.stringify(fullTimeCv.highlights),
          JSON.stringify(fullTimeCv.techStack),
          fullTimeCv.isFeatured,
        ]
      );
      existingByKey.add(`work::${fullTimeCv.title.toLowerCase()}`);
      updated++;
    }

    const internCv = CV_EXPERIENCES[1]!;
    const legacyIntern = existingRows.find(
      (r) =>
        normalizeEntryType(r.entry_type) === 'work' &&
        r.title.trim().toLowerCase() === internCv.title.toLowerCase() &&
        r.company.trim().toLowerCase() === 'pt dynamic talenta navigator' &&
        (!Array.isArray(r.highlights) || r.highlights.length === 0)
    );
    if (legacyIntern) {
      await pool.query(
        `
          UPDATE experiences
          SET
            role = $2,
            category = $3,
            description = $4,
            highlights = $5,
            tech_stack = $6,
            updated_at = NOW()
          WHERE id = $1
        `,
        [
          legacyIntern.id,
          internCv.role,
          internCv.category,
          internCv.description,
          JSON.stringify(internCv.highlights),
          JSON.stringify(internCv.techStack),
        ]
      );
      updated++;
    }

    for (const item of CV_EXPERIENCES) {
      const key = `${item.entryType}::${item.title.trim().toLowerCase()}`;
      if (existingByKey.has(key)) {
        skipped++;
        continue;
      }

      maxSortOrder += 1;
      await pool.query(
        `
          INSERT INTO experiences
            (entry_type, date, title, company, location, role, category, description, highlights, tech_stack, link_url, icon, is_featured, sort_order, is_visible)
          VALUES
            ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        `,
        [
          item.entryType,
          item.date,
          item.title,
          item.company,
          item.location,
          item.role,
          item.category,
          item.description,
          JSON.stringify(item.highlights),
          JSON.stringify(item.techStack),
          item.linkUrl,
          item.icon,
          item.isFeatured,
          maxSortOrder,
          item.isVisible,
        ]
      );
      existingByKey.add(key);
      added++;
    }

    await pool.query('COMMIT');
  } catch (err) {
    await pool.query('ROLLBACK');
    throw err;
  }

  return { added, updated, skipped: Math.max(0, skipped - updated) };
}

export async function deleteExperience(input: { id: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const pool = getDbPool();
  await pool.query('DELETE FROM experiences WHERE id = $1', [id]);
}

export async function reorderExperiences(input: { orderedIds: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureExperiencesTable();

  if (!Array.isArray(input.orderedIds)) throw new Error('Invalid ordered ids');
  const orderedIds = input.orderedIds.map((v) => Number(v)).filter((v) => Number.isFinite(v));
  if (orderedIds.length === 0) throw new Error('Invalid ordered ids');
  if (orderedIds.some((id) => id <= 0)) throw new Error('Invalid ordered ids');
  const unique = new Set(orderedIds);
  if (unique.size !== orderedIds.length) throw new Error('Invalid ordered ids');

  const pool = getDbPool();
  await pool.query('BEGIN');
  try {
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i]!;
      const sortOrder = i + 1;
      await pool.query('UPDATE experiences SET sort_order = $2, updated_at = NOW() WHERE id = $1', [id, sortOrder]);
    }
    await pool.query('COMMIT');
  } catch (e) {
    await pool.query('ROLLBACK');
    throw e;
  }
}
