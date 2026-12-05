import { getDbPool, isDbConfigured } from '@/lib/db';
import { PROJECT_IMAGE_KEYS, isExternalImageUrl, resolveProjectImage } from '@/lib/project-images';
import type { StaticImageData } from 'next/image';

export type ProjectItem = {
  id: number;
  title: string;
  category: string;
  role: string;
  clientLabel: string;
  description: string;
  metrics: string[];
  highlights: string[];
  tags: string[];
  imageKey: string;
  imageUrl: StaticImageData | null;
  linkUrl: string;
  ctaLabel: string;
  isFeatured: boolean;
  sortOrder: number;
  isVisible: boolean;
};

type StoredProject = Omit<ProjectItem, 'imageUrl'>;

export const CV_FEATURED_PROJECTS: Array<Omit<StoredProject, 'id' | 'sortOrder'>> = [
  {
    title: 'Configurable Gamification & Event Platform',
    category: 'Production',
    role: 'Lead Frontend & Full-Stack Contributor',
    clientLabel: '7+ Live Japan Campaigns · NDA',
    description:
      'Dynamically configurable gacha/spin gamification platform powering 7+ live regional tourism, shopping-district, and corporate exhibition campaigns across Japan.',
    metrics: ['7+ Live Campaigns', '1,400+ FE / 850+ BE Commits', '6 Locales · 100k+ CSV'],
    highlights: [
      'Implemented interactive spin animations with double-trigger prevention, one-time attribution surveys, and Mapbox GL event maps.',
      'Built real-time monitoring dashboards (Echo/Pusher), SSR Open Graph sharing, Service Worker media caching, and 6-locale i18n.',
      'Delivered Laravel backend upgrades including signed streaming CSV exports (100k+ rows), dynamic level-cap migration, and Docker/FrankenPHP hardening.',
    ],
    tags: ['Nuxt 3/4', 'Vue 3', 'TypeScript', 'PrimeVue 4', 'Pinia', 'Tailwind CSS', 'Laravel', 'Mapbox GL', 'Service Workers', 'i18n'],
    imageKey: 'gachaEndoji',
    linkUrl: '',
    ctaLabel: '7+ Live Campaigns · NDA',
    isFeatured: true,
    isVisible: true,
  },
  {
    title: 'Multilingual E-Commerce & QR-Agent Platform',
    category: 'Production',
    role: 'Primary Frontend Developer (570+ Commits)',
    clientLabel: 'Japan B2B2C Client · NDA',
    description:
      '5-language (EN, JA, ID, KO, ZH) e-commerce storefront and Chrome-tabbed admin console for QR-agent product ordering, inventory control, and subscription billing.',
    metrics: ['570+ Commits', '5 Languages (EN/JA/ID/KO/ZH)', 'Stripe & Vitest E2E'],
    highlights: [
      'Integrated Stripe Elements checkout and subscription lifecycles (mid-cycle cancellation, tax calculation, shipping bundles).',
      'Built real-time stock control, CSV bulk imports, activity audit logs, and database-driven JST holiday/delivery cutoff RPCs.',
      'Authored automated Vitest unit and E2E test suites across critical checkout and agent management workflows.',
    ],
    tags: ['Nuxt 4', 'Vue 3', 'TypeScript', 'Shadcn-Vue', 'Tailwind CSS', 'Pinia', 'Stripe', 'Supabase', 'Firebase', 'Vitest'],
    imageKey: 'none',
    linkUrl: '',
    ctaLabel: 'Confidential / NDA',
    isFeatured: true,
    isVisible: true,
  },
  {
    title: 'Real-Time Venue Session, NFC & Scoring Engine',
    category: 'Production',
    role: 'Core Frontend & Firebase Engineer',
    clientLabel: 'Hospitality & Club Client · NDA',
    description:
      'Real-time table session management and automated scoring engine for physical tabletop club venues with Web NFC player check-in and public leaderboards.',
    metrics: ['Web NFC Check-In', '27-Permission RBAC', 'Firestore Offline PWA'],
    highlights: [
      'Built NFC card check-in, automatic dealer/wind rotation, live club standings, and a Smart Auto-Grouping Hand Parser.',
      'Engineered a 27-permission RBAC system enforced across UI, Firestore Security Rules, and Cloud Functions v2.',
      'Configured real-time Firestore onSnapshot listeners with IndexedDB multi-tab offline caching and PWA support.',
    ],
    tags: ['Nuxt 4', 'Vue 3.5', 'Nuxt UI 4', 'Tailwind CSS 4', 'Pinia 3', 'Firebase', 'Cloud Functions v2', 'Web NFC', 'PWA', 'Vitest'],
    imageKey: 'none',
    linkUrl: '',
    ctaLabel: 'Confidential / NDA',
    isFeatured: true,
    isVisible: true,
  },
  {
    title: 'Multi-Portal Recruitment & Internship Ecosystem',
    category: 'Production',
    role: 'Frontend & Full-Stack Contributor',
    clientLabel: 'Japan–Indonesia Talent Platform · NDA',
    description:
      'Cross-border recruitment ecosystem connecting Candidate Portal, Corporate Employer Portal, Admin Panel, and Deno/Hono API.',
    metrics: ['4 Integrated Portals', '5 Language Locales', 'Deno + Hono · Supabase'],
    highlights: [
      'Delivered job listing & candidate portfolio pages, dynamic hero banners, and responsive UI slicing across 5 language locales.',
      'Integrated Supabase (PostgreSQL, Edge Functions), Google Maps location pickers, and Highcharts analytics.',
    ],
    tags: ['Nuxt 3/4', 'Vue 3', 'PrimeVue', 'Tailwind CSS', 'Pinia', 'Deno', 'Hono', 'Supabase', 'Google Maps', 'Highcharts'],
    imageKey: 'none',
    linkUrl: '',
    ctaLabel: 'Confidential / NDA',
    isFeatured: true,
    isVisible: true,
  },
  {
    title: 'Enterprise Certification, Exam & ID-OCR Portal',
    category: 'Production',
    role: 'Frontend Engineer',
    clientLabel: 'Financial / Insurance Association · NDA',
    description:
      'Large-scale certification, online examination, and membership portal featuring automated KTP/NIK OCR verification and real-time exam timers.',
    metrics: ['PaddleJS + Tesseract OCR', 'Socket.io Exam Sync', 'Bulk PDF/Excel Export'],
    highlights: [
      'Implemented server-time online exam synchronization and live countdown timers via Socket.io.',
      'Improved fuzzy OCR KTP/NIK validation, bulk membership card expiration workflows, and tab-synced Excel/PDF exports.',
    ],
    tags: ['React', 'Redux', 'Material-UI', 'PaddleJS OCR', 'Tesseract.js', 'Socket.io', 'Amazon Chime SDK', 'Chart.js', 'jsPDF'],
    imageKey: 'none',
    linkUrl: '',
    ctaLabel: 'Confidential / NDA',
    isFeatured: true,
    isVisible: true,
  },
  {
    title: 'Tourist Tax-Refund QR Web App',
    category: 'Client',
    role: 'Frontend Developer',
    clientLabel: 'Japan Retail Client',
    description:
      'Online tax-refund claim application enabling international tourists in Japan to submit purchases and scan receipts via QR/barcode.',
    metrics: ['QR/Barcode (@zxing)', 'Zustand + Zod', 'Framer Motion + GSAP'],
    highlights: [
      'Built camera-based QR/barcode scanning with @zxing/browser and Zod-validated multi-step forms with Zustand.',
      'Crafted smooth interactive motion flows using Framer Motion and GSAP.',
    ],
    tags: ['Next.js', 'React', 'Tailwind CSS', 'Zustand', 'Zod', 'Framer Motion', 'GSAP', '@zxing/browser'],
    imageKey: 'jprefund',
    linkUrl: '',
    ctaLabel: 'Client Project',
    isFeatured: false,
    isVisible: true,
  },
  {
    title: 'Investment Risk Analytics Dashboard',
    category: 'Client',
    role: 'Frontend Developer',
    clientLabel: 'Financial Client',
    description:
      'Data-dense investment risk management dashboard with interactive tables, visual analytics charts, and instant PDF report generation.',
    metrics: ['Chart.js Analytics', 'PrimeVue Data Tables', 'jsPDF + html2canvas'],
    highlights: [
      'Built interactive financial charts and filterable tables using Chart.js, PrimeVue, and date-fns.',
      'Implemented client-side PDF report exports using jsPDF and html2canvas.',
    ],
    tags: ['Nuxt.js', 'Vue 3', 'PrimeVue', 'Pinia', 'Tailwind CSS', 'Chart.js', 'jsPDF', 'html2canvas'],
    imageKey: 'manrisk',
    linkUrl: '',
    ctaLabel: 'Client Project',
    isFeatured: false,
    isVisible: true,
  },
  {
    title: 'Aesthetic Clinic Showcase Web App',
    category: 'Client',
    role: 'Frontend Developer',
    clientLabel: 'Healthcare Client',
    description:
      'Responsive skincare and aesthetic treatment showcase featuring high-resolution galleries and Service Worker offline asset caching.',
    metrics: ['Service Worker Cache', 'Responsive Galleries', 'Nuxt + PrimeVue'],
    highlights: [
      'Built responsive treatment catalogs with PrimeVue and Pinia state management.',
      'Configured Service Worker caching for fast repeat loads on mobile browsers.',
    ],
    tags: ['Nuxt.js', 'Vue 3', 'PrimeVue', 'Pinia', 'Tailwind CSS', 'Service Workers'],
    imageKey: 'dclinic',
    linkUrl: '',
    ctaLabel: 'Client Project',
    isFeatured: false,
    isVisible: true,
  },
  {
    title: '3D Interactive Web Portfolio & Admin CMS',
    category: 'Personal',
    role: 'Full-Stack Developer',
    clientLabel: 'Personal Full-Stack Project',
    description:
      'Interactive Three.js developer portfolio backed by a custom PostgreSQL Admin CMS (Home, Menu, About, Projects, Skills, Experiences).',
    metrics: ['Three.js / R3F 3D', 'Next.js 16 + React 19', 'PostgreSQL Custom CMS'],
    highlights: [
      'Built dynamic Admin Panel with live preview, drag-and-drop reordering, and PostgreSQL binary media fallback storage.',
      'Integrated Three.js / React Three Fiber visuals, Framer Motion animations, and Resend email delivery.',
    ],
    tags: ['Next.js 16', 'React 19', 'TypeScript', 'Three.js', 'Tailwind CSS', 'PostgreSQL', 'Framer Motion', 'Resend'],
    imageKey: 'none',
    linkUrl: 'https://mypkunc.vercel.app',
    ctaLabel: 'Visit Live Site',
    isFeatured: true,
    isVisible: true,
  },
];

const DEFAULT_PROJECTS: Array<Omit<StoredProject, 'id'>> = CV_FEATURED_PROJECTS.map((p, idx) => ({
  ...p,
  sortOrder: idx + 1,
}));

async function ensureProjectsTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Featured',
      role TEXT NOT NULL DEFAULT '',
      client_label TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL,
      metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
      highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
      tags JSONB NOT NULL DEFAULT '[]'::jsonb,
      image_key TEXT NOT NULL DEFAULT 'none',
      link_url TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT '',
      is_featured BOOLEAN NOT NULL DEFAULT FALSE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT NOT NULL DEFAULT 'Featured';`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS client_label TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS metrics JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS highlights JSONB NOT NULL DEFAULT '[]'::jsonb;`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS cta_label TEXT NOT NULL DEFAULT '';`);
  await pool.query(`ALTER TABLE projects ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;`);
}

async function seedProjectsIfEmpty() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  const { rows } = await pool.query<{ count: string }>('SELECT COUNT(*)::text as count FROM projects');
  const count = Number(rows[0]?.count ?? '0');
  if (count > 0) return;

  for (const p of DEFAULT_PROJECTS) {
    await pool.query(
      `
        INSERT INTO projects
          (title, category, role, client_label, description, metrics, highlights, tags, image_key, link_url, cta_label, is_featured, sort_order, is_visible)
        VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      `,
      [
        p.title,
        p.category,
        p.role,
        p.clientLabel,
        p.description,
        JSON.stringify(p.metrics),
        JSON.stringify(p.highlights),
        JSON.stringify(p.tags),
        p.imageKey,
        p.linkUrl,
        p.ctaLabel,
        p.isFeatured,
        p.sortOrder,
        p.isVisible,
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

function normalizeOptionalText(value: unknown, fallback = '', maxLen = 200) {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  return s.slice(0, maxLen);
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

function normalizeTags(value: unknown) {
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

function normalizeMetrics(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(new Set(value.map((v) => String(v ?? '').trim()).filter(Boolean))).slice(0, 6);
  }
  const s = String(value ?? '').trim();
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) {
        return Array.from(new Set(parsed.map((v) => String(v ?? '').trim()).filter(Boolean))).slice(0, 6);
      }
    } catch {
      // fall back to comma split
    }
  }
  return Array.from(
    new Set(
      s
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
    )
  ).slice(0, 6);
}

function normalizeHighlights(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v ?? '').trim()).filter(Boolean).slice(0, 15);
  }
  const raw = String(value ?? '').replace(/\r\n/g, '\n').trim();
  if (!raw) return [];
  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v ?? '').trim()).filter(Boolean).slice(0, 15);
      }
    } catch {
      // fall back to line split
    }
  }
  return raw
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 15);
}

function normalizeImageKey(value: unknown) {
  const key = String(value ?? '').trim();
  if (!key || key === 'none') return 'none';
  if (isExternalImageUrl(key)) return key;
  if ((PROJECT_IMAGE_KEYS as readonly string[]).includes(key)) return key;
  return 'none';
}

export async function getProjects(input?: { includeHidden?: boolean }): Promise<ProjectItem[]> {
  const includeHidden = Boolean(input?.includeHidden);

  if (!isDbConfigured()) {
    return DEFAULT_PROJECTS.map((p, idx) => ({
      id: -(idx + 1),
      ...p,
      imageUrl: resolveProjectImage(p.imageKey),
    })).filter((p) => includeHidden || p.isVisible);
  }

  try {
    await ensureProjectsTable();
    await seedProjectsIfEmpty();

    const pool = getDbPool();
    const { rows } = await pool.query<{
      id: number;
      title: string;
      category: string;
      role: string;
      client_label: string;
      description: string;
      metrics: unknown;
      highlights: unknown;
      tags: unknown;
      image_key: string;
      link_url: string;
      cta_label: string;
      is_featured: boolean;
      sort_order: number;
      is_visible: boolean;
    }>(
      `
        SELECT
          id,
          title,
          category,
          role,
          client_label,
          description,
          metrics,
          highlights,
          tags,
          image_key,
          link_url,
          cta_label,
          is_featured,
          sort_order,
          is_visible
        FROM projects
        ${includeHidden ? '' : 'WHERE is_visible = TRUE'}
        ORDER BY sort_order ASC, id ASC
      `
    );

    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category || 'Featured',
      role: r.role || '',
      clientLabel: r.client_label || '',
      description: r.description,
      metrics: Array.isArray(r.metrics) ? (r.metrics as unknown[]).map((v) => String(v)).filter(Boolean) : [],
      highlights: Array.isArray(r.highlights) ? (r.highlights as unknown[]).map((v) => String(v)).filter(Boolean) : [],
      tags: Array.isArray(r.tags) ? (r.tags as unknown[]).map((v) => String(v)).filter(Boolean) : [],
      imageKey: r.image_key,
      imageUrl: resolveProjectImage(r.image_key),
      linkUrl: r.link_url || '',
      ctaLabel: r.cta_label || '',
      isFeatured: Boolean(r.is_featured),
      sortOrder: r.sort_order,
      isVisible: r.is_visible,
    }));
  } catch {
    return DEFAULT_PROJECTS.map((p, idx) => ({
      id: -(idx + 1),
      ...p,
      imageUrl: resolveProjectImage(p.imageKey),
    })).filter((p) => includeHidden || p.isVisible);
  }
}

export async function createProject(input: {
  title: unknown;
  category?: unknown;
  role?: unknown;
  clientLabel?: unknown;
  description: unknown;
  metrics?: unknown;
  highlights?: unknown;
  tags: unknown;
  imageKey: unknown;
  linkUrl?: unknown;
  ctaLabel?: unknown;
  isFeatured?: unknown;
  sortOrder?: unknown;
  isVisible?: unknown;
}) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

  const title = normalizeRequiredText(input.title, 'Title', 200);
  const category = normalizeOptionalText(input.category, 'Featured', 60);
  const role = normalizeOptionalText(input.role, '', 140);
  const clientLabel = normalizeOptionalText(input.clientLabel, '', 140);
  const description = normalizeRequiredText(input.description, 'Description', 5000);
  const metrics = normalizeMetrics(input.metrics);
  const highlights = normalizeHighlights(input.highlights);
  const tags = normalizeTags(input.tags);
  const imageKey = normalizeImageKey(input.imageKey);
  const linkUrl = normalizeLinkUrl(input.linkUrl);
  const ctaLabel = normalizeOptionalText(input.ctaLabel, '', 60);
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
      (await pool.query<{ next_sort_order: number }>('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort_order FROM projects;')).rows[0]
        ?.next_sort_order ?? 1
    );
  await pool.query(
    `
      INSERT INTO projects
        (title, category, role, client_label, description, metrics, highlights, tags, image_key, link_url, cta_label, is_featured, sort_order, is_visible)
      VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
    `,
    [
      title,
      category,
      role,
      clientLabel,
      description,
      JSON.stringify(metrics),
      JSON.stringify(highlights),
      JSON.stringify(tags),
      imageKey,
      linkUrl,
      ctaLabel,
      isFeatured,
      finalSortOrder,
      isVisible,
    ]
  );
}

export async function updateProject(input: {
  id: unknown;
  title: unknown;
  category?: unknown;
  role?: unknown;
  clientLabel?: unknown;
  description: unknown;
  metrics?: unknown;
  highlights?: unknown;
  tags: unknown;
  imageKey: unknown;
  linkUrl?: unknown;
  ctaLabel?: unknown;
  isFeatured?: unknown;
  sortOrder: unknown;
  isVisible: unknown;
}) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const title = normalizeRequiredText(input.title, 'Title', 200);
  const category = normalizeOptionalText(input.category, 'Featured', 60);
  const role = normalizeOptionalText(input.role, '', 140);
  const clientLabel = normalizeOptionalText(input.clientLabel, '', 140);
  const description = normalizeRequiredText(input.description, 'Description', 5000);
  const metrics = normalizeMetrics(input.metrics);
  const highlights = normalizeHighlights(input.highlights);
  const tags = normalizeTags(input.tags);
  const imageKey = normalizeImageKey(input.imageKey);
  const linkUrl = normalizeLinkUrl(input.linkUrl);
  const ctaLabel = normalizeOptionalText(input.ctaLabel, '', 60);
  const isFeatured = normalizeBoolean(input.isFeatured ?? false);
  const sortOrder = normalizeSortOrder(input.sortOrder);
  const isVisible = normalizeBoolean(input.isVisible);

  const pool = getDbPool();
  await pool.query(
    `
      UPDATE projects
      SET
        title = $2,
        category = $3,
        role = $4,
        client_label = $5,
        description = $6,
        metrics = $7,
        highlights = $8,
        tags = $9,
        image_key = $10,
        link_url = $11,
        cta_label = $12,
        is_featured = $13,
        sort_order = $14,
        is_visible = $15,
        updated_at = NOW()
      WHERE id = $1
    `,
    [
      id,
      title,
      category,
      role,
      clientLabel,
      description,
      JSON.stringify(metrics),
      JSON.stringify(highlights),
      JSON.stringify(tags),
      imageKey,
      linkUrl,
      ctaLabel,
      isFeatured,
      sortOrder,
      isVisible,
    ]
  );
}

export async function quickToggleProject(input: { id: unknown; field: 'isVisible' | 'isFeatured'; value: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const boolVal = normalizeBoolean(input.value);
  const col = input.field === 'isFeatured' ? 'is_featured' : 'is_visible';

  const pool = getDbPool();
  await pool.query(`UPDATE projects SET ${col} = $2, updated_at = NOW() WHERE id = $1`, [id, boolVal]);
}

export async function seedCvProjects(): Promise<{ added: number; updated: number; skipped: number }> {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

  const pool = getDbPool();
  const { rows: existingRows } = await pool.query<{
    id: number;
    title: string;
    metrics: unknown;
    image_key: string;
  }>('SELECT id, title, metrics, image_key FROM projects');
  const existingByTitle = new Map(existingRows.map((r) => [r.title.trim().toLowerCase(), r]));

  const toInsert = CV_FEATURED_PROJECTS.filter((p) => !existingByTitle.has(p.title.trim().toLowerCase()));
  let updated = 0;

  await pool.query('BEGIN');
  try {
    // Enrich already-imported CV projects with KPI metrics (and gamification cover preview if still 'none')
    for (const cv of CV_FEATURED_PROJECTS) {
      const existing = existingByTitle.get(cv.title.trim().toLowerCase());
      if (!existing) continue;
      const hasMetrics = Array.isArray(existing.metrics) && existing.metrics.length > 0;
      const shouldUpgradeImage = existing.image_key === 'none' && cv.imageKey !== 'none';
      if (!hasMetrics || shouldUpgradeImage) {
        await pool.query(
          `
            UPDATE projects
            SET
              metrics = CASE WHEN jsonb_array_length(metrics) = 0 THEN $2 ELSE metrics END,
              image_key = CASE WHEN image_key = 'none' THEN $3 ELSE image_key END,
              updated_at = NOW()
            WHERE id = $1
          `,
          [existing.id, JSON.stringify(cv.metrics), cv.imageKey]
        );
        updated++;
      }
    }

    if (toInsert.length > 0) {
      // Shift existing projects down so imported CV featured projects appear prominently at the top,
      // preserving relative order of existing items.
      await pool.query('UPDATE projects SET sort_order = sort_order + $1, updated_at = NOW()', [toInsert.length]);
      for (let i = 0; i < toInsert.length; i++) {
        const p = toInsert[i]!;
        await pool.query(
          `
            INSERT INTO projects
              (title, category, role, client_label, description, metrics, highlights, tags, image_key, link_url, cta_label, is_featured, sort_order, is_visible)
            VALUES
              ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          `,
          [
            p.title,
            p.category,
            p.role,
            p.clientLabel,
            p.description,
            JSON.stringify(p.metrics),
            JSON.stringify(p.highlights),
            JSON.stringify(p.tags),
            p.imageKey,
            p.linkUrl,
            p.ctaLabel,
            p.isFeatured,
            i + 1,
            p.isVisible,
          ]
        );
      }
    }
    await pool.query('COMMIT');
  } catch (err) {
    await pool.query('ROLLBACK');
    throw err;
  }

  return {
    added: toInsert.length,
    updated,
    skipped: Math.max(0, CV_FEATURED_PROJECTS.length - toInsert.length - updated),
  };
}

export async function deleteProject(input: { id: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

  const id = Number(String(input.id));
  if (!Number.isFinite(id) || id <= 0) throw new Error('Invalid id');

  const pool = getDbPool();
  await pool.query('DELETE FROM projects WHERE id = $1', [id]);
}

export async function reorderProjects(input: { orderedIds: unknown }) {
  if (!isDbConfigured()) throw new Error('Database is not configured');
  await ensureProjectsTable();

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
      await pool.query('UPDATE projects SET sort_order = $2, updated_at = NOW() WHERE id = $1', [id, sortOrder]);
    }
    await pool.query('COMMIT');
  } catch (e) {
    await pool.query('ROLLBACK');
    throw e;
  }
}
