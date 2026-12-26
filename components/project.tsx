'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { StaticImageData } from 'next/image';
import { BsArrowRight, BsArrowUpRight, BsGithub, BsLockFill, BsStars } from 'react-icons/bs';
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

export function getProjectAccentGradient(category: string) {
  return (
    CATEGORY_GRADIENTS[category.trim().toLowerCase()] ??
    'from-white via-slate-50 to-sky-50/80 dark:from-slate-700/25 dark:via-sky-900/20 dark:to-slate-900/90'
  );
}

export function ArchitecturePreview({ title, category }: { title: string; category: string }) {
  const key = `${title} ${category}`.toLowerCase();

  if (key.includes('ocr') || key.includes('certification') || key.includes('exam')) {
    return (
      <div className="mt-3 rounded-xl border border-sky-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>Socket.io Sync Timer</span>
          <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[11px]">
            KTP OCR Verified
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">React + Redux</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">MUI Grid</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">PDF/XLS</span>
        </div>
      </div>
    );
  }

  if (key.includes('rbac') || key.includes('nfc') || key.includes('scoring')) {
    return (
      <div className="mt-3 rounded-xl border border-amber-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>27-Permission RBAC</span>
          <span className="text-sky-700 dark:text-sky-300 text-[11px]">IndexedDB Offline PWA</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">UI Guards</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Firestore Rules</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Functions v2</span>
        </div>
      </div>
    );
  }

  if (key.includes('e-commerce') || key.includes('qr-agent')) {
    return (
      <div className="mt-3 rounded-xl border border-indigo-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>EN · JA · ID · KO · ZH</span>
          <span className="text-indigo-700 dark:text-indigo-300 text-[11px]">Vitest E2E Pass</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Stripe Elements</span>
          <span>·</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">JST RPC</span>
          <span>·</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Audit Logs</span>
        </div>
      </div>
    );
  }

  if (key.includes('map') || key.includes('mall') || key.includes('retail complex') || key.includes('tenant')) {
    return (
      <div className="mt-3 rounded-xl border border-emerald-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>Mapplic Spatial Floorplan</span>
          <span className="text-emerald-700 dark:text-emerald-300 text-[11px]">Strapi CMS Sync</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Next.js</span>
          <span>+</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Shadcn UI</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Zones &amp; Directory</span>
        </div>
      </div>
    );
  }

  if (key.includes('pension') || key.includes('financial claims')) {
    return (
      <div className="mt-3 rounded-xl border border-rose-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>Angular 15–20 · RxJS 7</span>
          <span className="rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[11px]">
            AES/RSA + CSP
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">4 Portals</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">JWT Guards</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Excel/PDF</span>
        </div>
      </div>
    );
  }

  if (key.includes('recruitment') || key.includes('portal')) {
    return (
      <div className="mt-3 rounded-xl border border-sky-500/20 bg-white/90 dark:bg-gray-950/75 p-3 shadow-sm text-xs">
        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-semibold mb-1.5">
          <span>4 Integrated Portals</span>
          <span className="text-sky-700 dark:text-sky-300 text-[11px]">5 Locales</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Candidate</span>
          <span>+</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Employer</span>
          <span>→</span>
          <span className="rounded bg-black/5 dark:bg-white/10 px-2 py-0.5">Deno/Hono + RLS</span>
        </div>
      </div>
    );
  }

  return null;
}

export function ProjectVisualIcon({ title, category }: { title: string; category: string }) {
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
  if (
    haystack.includes('ocr') ||
    haystack.includes('certification') ||
    haystack.includes('exam') ||
    haystack.includes('pension') ||
    haystack.includes('financial claims')
  ) {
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
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-3.5 py-1.5 text-xs font-medium">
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
  tags,
  imageUrl,
  linkUrl,
  repoUrl = '',
  ctaLabel = '',
  isFeatured = false,
  onSelectDetails,
}: ProjectProps) {
  const hasLink = Boolean(linkUrl && linkUrl.trim());
  const hasRepo = Boolean(repoUrl && repoUrl.trim());
  const visibleTags = tags.slice(0, 3);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);

  const availabilityLabel = hasLink
    ? linkUrl.startsWith('/')
      ? 'Interactive Demo'
      : ctaLabel.trim() || 'Live Demo'
    : hasRepo
      ? 'Case Study'
      : 'NDA Project';

  return (
    <button
      type="button"
      onClick={onSelectDetails}
      aria-label={`View full details for ${title}`}
      className={[
        'group flex flex-col h-full w-full min-w-0 text-left rounded-2xl',
        'border border-black/10 dark:border-white/[0.12]',
        'bg-white/95 dark:bg-white/[0.06] backdrop-blur-md',
        'shadow-sm hover:shadow-xl hover:-translate-y-0.5 hover:border-black/20 dark:hover:border-white/25',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950',
        'transition-all duration-300 overflow-hidden cursor-pointer',
      ].join(' ')}
    >
      {/* Compact Header Preview */}
      {imageUrl ? (
        <div className="relative w-full h-40 sm:h-44 overflow-hidden bg-gray-100 dark:bg-gray-900 border-b border-black/5 dark:border-white/10">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 84vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized={isUnoptimizedImage(imageUrl)}
            className="object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
            quality={85}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/65 via-gray-950/10 to-gray-950/30 pointer-events-none" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center rounded-full bg-gray-950/80 text-white backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold">
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 text-gray-950 px-2 py-0.5 text-[11px] font-bold shadow-sm">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
          </div>

          {clientLabel && (
            <div className="absolute bottom-2.5 left-3 right-3">
              <span className="inline-flex items-center rounded-full bg-gray-950/75 text-white/95 backdrop-blur px-2.5 py-0.5 text-[11px] font-medium truncate max-w-full">
                {clientLabel}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div
          className={[
            'relative h-40 sm:h-44 w-full flex flex-col justify-between p-4 overflow-hidden bg-gradient-to-br border-b border-black/5 dark:border-white/10',
            getProjectAccentGradient(category),
          ].join(' ')}
        >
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

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 text-white dark:bg-white/15 dark:text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <FiLayers className="text-[10px]" />
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 ring-1 ring-inset ring-amber-400/40 dark:bg-amber-400/20 dark:text-amber-200 dark:ring-amber-500/30 px-2 py-0.5 text-[11px] font-semibold">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 my-auto">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/10 dark:bg-gray-950/75 dark:text-white dark:ring-white/15 group-hover:scale-105 transition-transform duration-300">
              <ProjectVisualIcon title={title} category={category} />
            </span>
            <div className="min-w-0">
              {clientLabel && (
                <div className="text-[11px] font-medium text-slate-600 dark:text-white/65 truncate">
                  {clientLabel}
                </div>
              )}
              <div className="text-xs font-semibold text-slate-800 dark:text-white/90 truncate">
                {role || category}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Concise Body */}
      <div className="flex flex-col flex-1 p-4 sm:p-5 min-w-0 w-full">
        {role && (
          <div className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 mb-0.5 truncate">
            {role}
          </div>
        )}

        <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-950 dark:text-white leading-snug line-clamp-2">
          {title}
        </h3>

        <p className="mt-1.5 text-xs sm:text-[13px] text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
          {description}
        </p>

        {/* Up to 3 Core Stack Chips */}
        {visibleTags.length > 0 && (
          <div className="mt-3 mb-4 flex flex-wrap gap-1.5">
            {visibleTags.map((tag, index) => (
              <span
                key={index}
                className="rounded-full bg-black/[0.05] dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-gray-800 dark:text-gray-200"
              >
                {tag}
              </span>
            ))}
            {extraTagCount > 0 && (
              <span className="rounded-full bg-black/[0.04] dark:bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                +{extraTagCount}
              </span>
            )}
          </div>
        )}

        {/* Simple Footer Prompt */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-black/5 dark:border-white/10 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-500 dark:text-gray-400 truncate">
            {hasLink ? (
              <BsArrowUpRight className="text-[11px] text-sky-600 dark:text-sky-400 shrink-0" />
            ) : hasRepo ? (
              <BsGithub className="text-[11px] text-gray-600 dark:text-gray-300 shrink-0" />
            ) : (
              <BsLockFill className="text-[10px] text-gray-400 shrink-0" />
            )}
            <span className="truncate">{availabilityLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-gray-900 dark:text-white shrink-0">
            Details
            <BsArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
          </span>
        </div>
      </div>
    </button>
  );
}
