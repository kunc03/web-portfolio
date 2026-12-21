'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { StaticImageData } from 'next/image';
import { BsArrowUpRight, BsCheckCircleFill, BsGithub, BsLockFill, BsStars } from 'react-icons/bs';
import { FiBox, FiCode, FiCpu, FiGlobe, FiLayers, FiMapPin, FiShield, FiShoppingBag, FiZap } from 'react-icons/fi';

export type ProjectProps = {
  id?: number;
  title: string;
  category?: string;
  role?: string;
  clientLabel?: string;
  description: string;
  metrics?: string[];
  highlights?: string[];
  tags: string[];
  imageUrl: StaticImageData | null;
  linkUrl: string;
  repoUrl?: string;
  ctaLabel?: string;
  isFeatured?: boolean;
  isSpotlight?: boolean;
  onSelectDetails?: () => void;
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  production:
    'from-white via-sky-50/90 to-emerald-50/90 dark:from-sky-500/20 dark:via-emerald-500/10 dark:to-slate-900/90',
  client:
    'from-white via-indigo-50/90 to-sky-50/90 dark:from-indigo-500/20 dark:via-sky-500/10 dark:to-slate-900/90',
  personal:
    'from-white via-violet-50/90 to-fuchsia-50/80 dark:from-violet-500/20 dark:via-fuchsia-500/10 dark:to-slate-900/90',
};

function getProjectAccentGradient(category: string) {
  return (
    CATEGORY_GRADIENTS[category.trim().toLowerCase()] ??
    'from-white via-slate-50 to-sky-50/80 dark:from-slate-700/25 dark:via-sky-900/20 dark:to-slate-900/90'
  );
}

function ArchitecturePreview({ title, category }: { title: string; category: string }) {
  const key = `${title} ${category}`.toLowerCase();

  if (key.includes('ocr') || key.includes('certification') || key.includes('exam')) {
    return (
      <div className="mt-2 rounded-xl border border-sky-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>Socket.io Sync Timer</span>
          <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5">KTP OCR Verified</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">React + Redux</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">MUI Grid</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">PDF/XLS</span>
        </div>
      </div>
    );
  }

  if (key.includes('rbac') || key.includes('nfc') || key.includes('scoring')) {
    return (
      <div className="mt-2 rounded-xl border border-amber-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>27-Permission RBAC</span>
          <span className="text-sky-700 dark:text-sky-300">IndexedDB Offline PWA</span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">UI Guards</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Firestore Rules</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Functions v2</span>
        </div>
      </div>
    );
  }

  if (key.includes('e-commerce') || key.includes('qr-agent')) {
    return (
      <div className="mt-2 rounded-xl border border-indigo-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>EN · JA · ID · KO · ZH</span>
          <span className="text-indigo-700 dark:text-indigo-300">Vitest E2E Pass</span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Stripe Elements</span>
          <span>·</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">JST RPC</span>
          <span>·</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Audit Logs</span>
        </div>
      </div>
    );
  }

  if (key.includes('map') || key.includes('mall') || key.includes('retail complex') || key.includes('tenant')) {
    return (
      <div className="mt-2 rounded-xl border border-emerald-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>Mapplic Spatial Floorplan</span>
          <span className="text-emerald-700 dark:text-emerald-300">Strapi CMS Sync</span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Next.js</span>
          <span>+</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Shadcn UI</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Zones &amp; Directory</span>
        </div>
      </div>
    );
  }

  if (key.includes('pension') || key.includes('financial claims')) {
    return (
      <div className="mt-2 rounded-xl border border-rose-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>Angular 15–20 · RxJS 7</span>
          <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5">AES/RSA + CSP</span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">4 Portals</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">JWT Guards</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Excel/PDF</span>
        </div>
      </div>
    );
  }

  if (key.includes('recruitment') || key.includes('portal')) {
    return (
      <div className="mt-2 rounded-xl border border-sky-500/20 bg-white/90 dark:bg-gray-950/75 p-2.5 shadow-sm text-[10px]">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1">
          <span>4 Integrated Portals</span>
          <span className="text-sky-700 dark:text-sky-300">5 Locales</span>
        </div>
        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Candidate</span>
          <span>+</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Employer</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5">Deno/Hono + RLS</span>
        </div>
      </div>
    );
  }

  return null;
}

function ProjectVisualIcon({ title, category }: { title: string; category: string }) {
  const haystack = `${title} ${category}`.toLowerCase();
  const cls = 'w-5 h-5';
  if (haystack.includes('map') || haystack.includes('mall') || haystack.includes('tenant')) {
    return <FiMapPin className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('e-commerce') || haystack.includes('commerce') || haystack.includes('store')) {
    return <FiShoppingBag className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('nfc') || haystack.includes('real-time') || haystack.includes('scoring')) {
    return <FiZap className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('recruitment') || haystack.includes('portal') || haystack.includes('global')) {
    return <FiGlobe className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('ocr') || haystack.includes('certification') || haystack.includes('exam') || haystack.includes('pension') || haystack.includes('financial claims')) {
    return <FiShield className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('3d') || haystack.includes('portfolio')) {
    return <FiBox className={cls} aria-hidden="true" />;
  }
  if (haystack.includes('analytics') || haystack.includes('risk')) {
    return <FiCpu className={cls} aria-hidden="true" />;
  }
  if (category.trim().toLowerCase() === 'personal') {
    return <FiCode className={cls} aria-hidden="true" />;
  }
  return <FiLayers className={cls} aria-hidden="true" />;
}

export function isUnoptimizedImage(imageUrl: StaticImageData | null): boolean {
  if (!imageUrl) return false;
  const src = typeof imageUrl === 'string' ? imageUrl : imageUrl.src;
  if (!src) return false;
  if (src.startsWith('/api/')) return true;
  if (src.startsWith('http://') || src.startsWith('https://')) {
    try {
      const { hostname } = new URL(src);
      return hostname !== 'images.unsplash.com' && !hostname.endsWith('.public.blob.vercel-storage.com');
    } catch {
      return true;
    }
  }
  return false;
}

export function ProjectActionLinks({
  linkUrl,
  repoUrl,
  ctaLabel = '',
  size = 'sm',
  onInternalNavigate,
}: {
  linkUrl?: string;
  repoUrl?: string;
  ctaLabel?: string;
  size?: 'sm' | 'md';
  onInternalNavigate?: () => void;
}) {
  const cleanLink = (linkUrl ?? '').trim();
  const cleanRepo = (repoUrl ?? '').trim();
  const hasLink = Boolean(cleanLink);
  const hasRepo = Boolean(cleanRepo);
  const resolvedCta = ctaLabel.trim() || 'Visit Project';

  const primaryBtnCls = [
    'inline-flex items-center justify-center gap-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-800',
    'dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 font-semibold transition active:scale-95',
    size === 'md' ? 'gap-2 px-5 py-2.5 text-xs sm:text-sm' : 'px-4 py-2 text-xs sm:text-sm',
  ].join(' ');

  const repoBtnCls = [
    'inline-flex items-center justify-center gap-1.5 rounded-full bg-black/[0.05] text-gray-900 hover:bg-black/10',
    'dark:bg-white/10 dark:text-white dark:hover:bg-white/20 ring-1 ring-inset ring-black/10 dark:ring-white/15',
    'font-medium transition active:scale-95',
    size === 'md' ? 'px-4 py-2.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-xs sm:text-sm',
  ].join(' ');

  if (!hasLink && !hasRepo) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-3.5 py-1.5 text-xs font-medium">
        <BsLockFill className="text-[11px] text-gray-500 dark:text-gray-400" />
        {ctaLabel.trim() || 'Confidential / NDA'}
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasLink &&
        (cleanLink.startsWith('/') ? (
          <Link href={cleanLink} onClick={onInternalNavigate} className={primaryBtnCls}>
            {resolvedCta}
            <BsArrowUpRight className="text-xs" />
          </Link>
        ) : (
          <a href={cleanLink} target="_blank" rel="noopener noreferrer" className={primaryBtnCls}>
            {resolvedCta}
            <BsArrowUpRight className="text-xs" />
          </a>
        ))}

      {!hasLink && hasRepo && ctaLabel.trim() && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-3 py-1.5 text-xs font-medium">
          <BsLockFill className="text-[11px] text-gray-500 dark:text-gray-400" />
          {ctaLabel.trim()}
        </span>
      )}

      {hasRepo && (
        <a href={cleanRepo} target="_blank" rel="noopener noreferrer" className={repoBtnCls}>
          <BsGithub className="text-xs" />
          Case Study
        </a>
      )}
    </div>
  );
}

export default function Project({
  title,
  category = 'Featured',
  role = '',
  clientLabel = '',
  description,
  metrics = [],
  highlights = [],
  tags,
  imageUrl,
  linkUrl,
  repoUrl = '',
  ctaLabel = '',
  isFeatured = false,
  isSpotlight = false,
  onSelectDetails,
}: ProjectProps) {
  const hasLink = Boolean(linkUrl && linkUrl.trim());
  const hasRepo = Boolean(repoUrl && repoUrl.trim());
  const visibleMetrics = (metrics.length > 0 ? metrics : tags.slice(0, 3)).slice(0, 3);
  const visibleHighlights = highlights.slice(0, isSpotlight ? 3 : 2);
  const visibleTags = tags.slice(0, isSpotlight ? 8 : 6);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);
  const hasMoreDetails =
    highlights.length > visibleHighlights.length || extraTagCount > 0 || description.length > 160;
  const spotlightBorderClass = isSpotlight
    ? 'border-b md:border-b-0 md:border-r border-black/5 dark:border-white/10'
    : 'border-b border-black/5 dark:border-white/10';
  const imageHeaderHeightClass = isSpotlight
    ? 'h-56 sm:h-60 md:h-full md:min-h-[19rem]'
    : 'h-56 sm:h-60';
  const blueprintHeaderHeightClass = isSpotlight
    ? 'min-h-[14rem] sm:h-60 md:h-full md:min-h-[19rem]'
    : 'min-h-[14rem] sm:h-60';

  return (
    <article
      className={[
        'group flex flex-col h-full w-full min-w-0 rounded-2xl',
        'border border-black/10 dark:border-white/[0.12]',
        'bg-white/95 dark:bg-white/[0.06] backdrop-blur-md',
        'shadow-sm hover:shadow-xl hover:border-black/20 dark:hover:border-white/25 transition-all duration-300 overflow-hidden',
        isSpotlight ? 'md:grid md:grid-cols-[1.08fr_1fr]' : '',
      ].join(' ')}
    >
      {/* Top / Left Visual: Screenshot OR Architectural Production Showcase */}
      {imageUrl ? (
        <div
          className={[
            'relative w-full overflow-hidden bg-gray-100 dark:bg-gray-900',
            imageHeaderHeightClass,
            spotlightBorderClass,
          ].join(' ')}
        >
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes={isSpotlight ? '(max-width: 768px) 100vw, 55vw' : '(max-width: 768px) 100vw, 50vw'}
            unoptimized={isUnoptimizedImage(imageUrl)}
            className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
            quality={90}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/75 via-gray-950/15 to-gray-950/35 pointer-events-none" />

          {/* Top Floating Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center rounded-full bg-gray-950/80 text-white backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold tracking-wide">
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 text-gray-950 px-2.5 py-0.5 text-[11px] font-bold shadow-sm">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
            {clientLabel && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-white/90 text-gray-900 px-2.5 py-0.5 text-[11px] font-medium truncate max-w-[13rem] shadow-sm">
                {clientLabel}
              </span>
            )}
          </div>

          {/* Bottom Metric Pills over Screenshot */}
          {visibleMetrics.length > 0 && (
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
              {visibleMetrics.map((metric) => (
                <span
                  key={metric}
                  className="inline-flex items-center rounded-lg bg-gray-950/75 text-white/95 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-medium"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div
          className={[
            'relative flex flex-col justify-between p-5 overflow-hidden bg-gradient-to-br',
            getProjectAccentGradient(category),
            blueprintHeaderHeightClass,
            spotlightBorderClass,
          ].join(' ')}
        >
          {/* Subtle Architectural Dot Pattern (faded toward upper-right so text stays crisp) */}
          <div
            className="absolute inset-0 text-slate-900/[0.07] dark:text-white/[0.11] pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
              backgroundSize: '18px 18px',
              WebkitMaskImage: 'radial-gradient(ellipse at 85% 20%, black 10%, transparent 72%)',
              maskImage: 'radial-gradient(ellipse at 85% 20%, black 10%, transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Top Row */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 text-white dark:bg-white/15 dark:text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <FiLayers className="text-[11px]" />
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-inset ring-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
            {clientLabel && (
              <span className="inline-flex items-center rounded-full bg-white/90 text-slate-700 ring-1 ring-inset ring-slate-900/10 dark:bg-white/10 dark:text-white/80 dark:ring-white/15 px-2.5 py-0.5 text-[11px] font-medium truncate max-w-[13rem]">
                {clientLabel}
              </span>
            )}
          </div>

          {/* Center Architectural Emblem + Mini Schematic */}
          <div className="relative z-10 my-auto pt-3 pb-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/10 dark:bg-gray-950/70 dark:text-white dark:ring-white/15">
                <ProjectVisualIcon title={title} category={category} />
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-white/60">
                  {hasLink
                    ? linkUrl.startsWith('/')
                      ? 'Interactive Live Demo'
                      : hasRepo && clientLabel.toLowerCase().includes('nda')
                        ? 'Anonymized Live Demo · Case Study'
                        : 'Live Full-Stack Build'
                    : hasRepo
                      ? 'Clean-Room Case Study · NDA'
                      : 'Enterprise Architecture · NDA'}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {role || title}
                </div>
              </div>
            </div>
            <ArchitecturePreview title={title} category={category} />
          </div>

          {/* Bottom Metric Pills */}
          {visibleMetrics.length > 0 && (
            <div className="relative z-10 flex flex-wrap gap-1.5 pt-1">
              {visibleMetrics.map((metric) => (
                <span
                  key={metric}
                  className="inline-flex items-center rounded-lg bg-white text-slate-800 ring-1 ring-inset ring-slate-900/10 shadow-sm dark:bg-gray-950/75 dark:text-white/90 dark:backdrop-blur-md dark:ring-white/15 px-2.5 py-1 text-[11px] font-medium"
                >
                  {metric}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 sm:p-6 min-w-0">
        {imageUrl && clientLabel && (
          <div className="sm:hidden text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-1">
            {clientLabel}
          </div>
        )}

        {role && (
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 mb-1">
            {role}
          </div>
        )}

        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-950 dark:text-white leading-snug break-words">
          {title}
        </h3>

        <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-3 break-words">
          {description}
        </p>

        {/* Key Highlights */}
        {visibleHighlights.length > 0 && (
          <ul className="mt-3.5 space-y-1.5 text-xs sm:text-[13px] text-gray-700 dark:text-gray-300">
            {visibleHighlights.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <BsCheckCircleFill className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400 text-[11px]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Tech Tags */}
        {visibleTags.length > 0 && (
          <div className="mt-4 mb-5 flex flex-wrap gap-1.5">
            {visibleTags.map((tag, index) => (
              <span
                key={index}
                className="rounded-full bg-black/[0.05] dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-gray-800 dark:text-gray-200"
              >
                {tag}
              </span>
            ))}
            {extraTagCount > 0 && (
              <button
                type="button"
                onClick={onSelectDetails}
                className="rounded-full bg-black/[0.06] dark:bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-gray-600 dark:text-gray-300 hover:bg-black/10 transition"
              >
                +{extraTagCount}
              </button>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-black/5 dark:border-white/10">
          <ProjectActionLinks linkUrl={linkUrl} repoUrl={repoUrl} ctaLabel={ctaLabel} size="sm" />

          {onSelectDetails && (hasMoreDetails || highlights.length > 0) && (
            <button
              type="button"
              onClick={onSelectDetails}
              className="inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/15 transition"
            >
              View Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
