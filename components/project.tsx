'use client';

import Image from 'next/image';
import type { StaticImageData } from 'next/image';
import { BsArrowUpRight, BsCheckCircleFill, BsLockFill, BsStars } from 'react-icons/bs';
import { FiLayers } from 'react-icons/fi';

export type ProjectProps = {
  id?: number;
  title: string;
  category?: string;
  role?: string;
  clientLabel?: string;
  description: string;
  highlights?: string[];
  tags: string[];
  imageUrl: StaticImageData | null;
  linkUrl: string;
  ctaLabel?: string;
  isFeatured?: boolean;
  onSelectDetails?: () => void;
};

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

export default function Project({
  title,
  category = 'Featured',
  role = '',
  clientLabel = '',
  description,
  highlights = [],
  tags,
  imageUrl,
  linkUrl,
  ctaLabel = '',
  isFeatured = false,
  onSelectDetails,
}: ProjectProps) {
  const hasLink = Boolean(linkUrl && linkUrl.trim());
  const visibleHighlights = highlights.slice(0, 2);
  const visibleTags = tags.slice(0, 6);
  const extraTagCount = Math.max(0, tags.length - visibleTags.length);
  const hasMoreDetails = highlights.length > 2 || tags.length > 6 || description.length > 160;
  const resolvedCta = ctaLabel || (hasLink ? 'Visit Project' : 'Confidential / NDA');

  return (
    <article className="group flex flex-col h-full w-full min-w-0 rounded-2xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/[0.06] backdrop-blur-md shadow-sm hover:shadow-xl hover:border-black/20 dark:hover:border-white/25 transition-all duration-300 overflow-hidden">
      {/* Top Visual: Screenshot OR Clean Enterprise Header */}
      {imageUrl ? (
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-900 border-b border-black/5 dark:border-white/10">
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized={isUnoptimizedImage(imageUrl)}
            className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
            quality={90}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20 pointer-events-none" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center rounded-full bg-gray-950/75 text-white backdrop-blur px-2.5 py-0.5 text-[11px] font-semibold tracking-wide">
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/90 text-gray-950 px-2.5 py-0.5 text-[11px] font-bold">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
            {clientLabel && (
              <span className="hidden sm:inline-flex items-center rounded-full bg-white/90 text-gray-900 px-2.5 py-0.5 text-[11px] font-medium truncate max-w-[12rem]">
                {clientLabel}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="px-5 pt-5 pb-3 border-b border-black/5 dark:border-white/10 bg-gradient-to-br from-slate-100/90 via-white/40 to-sky-50/70 dark:from-slate-900/70 dark:via-white/[0.03] dark:to-sky-950/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center gap-1 rounded-full bg-gray-900 text-white dark:bg-white/15 dark:text-white px-2.5 py-0.5 text-[11px] font-semibold">
                  <FiLayers className="text-[11px]" />
                  {category}
                </span>
              )}
              {isFeatured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200 ring-1 ring-inset ring-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold">
                  <BsStars className="text-[10px]" />
                  Featured
                </span>
              )}
            </div>
            {clientLabel && (
              <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300 truncate">
                {clientLabel}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 sm:p-6">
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
              <span className="rounded-full bg-black/[0.04] dark:bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                +{extraTagCount}
              </span>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-black/5 dark:border-white/10">
          {hasLink ? (
            <a
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 px-4 py-2 text-xs sm:text-sm font-semibold transition active:scale-95"
            >
              {resolvedCta}
              <BsArrowUpRight className="text-xs" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-3.5 py-1.5 text-xs font-medium">
              <BsLockFill className="text-[11px] text-gray-500 dark:text-gray-400" />
              {resolvedCta}
            </span>
          )}

          {(onSelectDetails && (hasMoreDetails || highlights.length > 0)) && (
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
