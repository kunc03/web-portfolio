'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { BsArrowUpRight, BsCheckCircleFill } from 'react-icons/bs';
import SectionHeading from './section-heading';
import ExperienceIcon from './experience-icon';
import { useSectionInView } from '@/lib/hooks';
import type { ExperienceItem } from '@/lib/experiences';

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  'full-time': 'bg-emerald-500/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200 ring-emerald-500/20',
  internship: 'bg-amber-500/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200 ring-amber-500/20',
  academic: 'bg-slate-500/10 text-slate-700 dark:bg-white/10 dark:text-white/80 ring-black/10 dark:ring-white/15',
  contract: 'bg-sky-500/10 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200 ring-sky-500/20',
  freelance: 'bg-violet-500/10 text-violet-800 dark:bg-violet-400/15 dark:text-violet-200 ring-violet-500/20',
};

function getUniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.map((v) => v.trim()).filter(Boolean)));
}

function isCurrentPeriod(date: string): boolean {
  return /\b(present|sekarang|now)\b/i.test(date);
}

function getCategoryBadgeStyle(category: string): string {
  const key = category.trim().toLowerCase();
  return CATEGORY_BADGE_STYLES[key] ?? 'bg-black/[0.05] text-gray-700 dark:bg-white/10 dark:text-white/80 ring-black/10 dark:ring-white/15';
}

function HighlightText({ text }: { text: string }) {
  const match = text.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  if (match) {
    return (
      <span>
        <strong className="font-semibold text-gray-900 dark:text-white">{match[1]}</strong>
        {match[2] ? ` ${match[2]}` : ''}
      </span>
    );
  }
  return <span>{text}</span>;
}

function WorkTimelineCard({ item, index }: { item: ExperienceItem; index: number }) {
  const techStack = getUniqueStrings(item.techStack);
  const isCurrent = isCurrentPeriod(item.date);

  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.06, 0.24) }}
      className="relative flex items-start gap-3.5 sm:gap-5"
    >
      <div className="relative z-10 pt-1 shrink-0">
        <span
          className={[
            'flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border bg-white/95 dark:bg-gray-900/95 backdrop-blur-md shadow-sm',
            isCurrent
              ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300 ring-4 ring-emerald-500/10'
              : 'border-black/10 dark:border-white/20 text-gray-700 dark:text-white/90',
          ].join(' ')}
        >
          <ExperienceIcon icon={item.icon} entryType="work" className="w-4 h-4" />
        </span>
      </div>

      <article className="flex-1 min-w-0 text-left rounded-2xl p-4 sm:p-6 border border-black/[0.08] dark:border-white/[0.12] bg-white/85 dark:bg-white/[0.05] backdrop-blur-md shadow-sm hover:border-black/15 dark:hover:border-white/20 transition lg:grid lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4 flex flex-col justify-between gap-3">
          <div>
            {item.date && (
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium bg-black/[0.04] dark:bg-white/[0.08] text-gray-700 dark:text-white/80 border border-black/[0.06] dark:border-white/[0.1]">
                {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />}
                {item.date}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-white leading-snug">
                {item.title}
              </h3>
              {item.category && (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${getCategoryBadgeStyle(item.category)}`}
                >
                  {item.category}
                </span>
              )}
            </div>

            {(item.company || item.location) && (
              <p className="mt-1.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-white/70 leading-relaxed">
                {item.company}
                {item.company && item.location && (
                  <span className="mx-1.5 text-gray-400 dark:text-white/40" aria-hidden="true">
                    ·
                  </span>
                )}
                {item.location}
              </p>
            )}
          </div>

          {item.linkUrl && (
            <div className="hidden lg:block pt-2">
              <a
                href={item.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-white hover:underline"
              >
                View Reference
                <BsArrowUpRight className="text-[11px]" />
              </a>
            </div>
          )}
        </div>

        <div className="mt-3 lg:mt-0 lg:col-span-8 lg:border-l lg:border-black/[0.06] dark:lg:border-white/[0.08] lg:pl-6 flex flex-col justify-center">
          {item.description && (
            <p className="text-sm leading-relaxed text-gray-700 dark:text-white/80">
              {item.description}
            </p>
          )}

          {item.highlights.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-gray-700 dark:text-white/75">
              {item.highlights.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <BsCheckCircleFill className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400 text-[11px]" />
                  <HighlightText text={point} />
                </li>
              ))}
            </ul>
          )}

          {techStack.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-medium bg-black/[0.04] dark:bg-white/[0.08] text-gray-700 dark:text-white/80 border border-black/[0.06] dark:border-white/[0.1]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {item.linkUrl && (
            <div className="mt-4 pt-3 border-t border-black/[0.06] dark:border-white/[0.08] lg:hidden">
              <a
                href={item.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-white hover:underline"
              >
                View Reference
                <BsArrowUpRight className="text-[11px]" />
              </a>
            </div>
          )}
        </div>
      </article>
    </motion.li>
  );
}

const Experiences = ({ experiences }: { experiences: ExperienceItem[] }) => {
  const { ref } = useSectionInView('#experiences');
  const workExperiences = experiences.filter((item) => item.entryType !== 'project');
  const displayItems = workExperiences.length > 0 ? workExperiences : experiences;

  return (
    <section
      ref={ref}
      id="experiences"
      className="my-8 sm:my-10 py-8 sm:py-12 w-full max-w-[68rem] mx-auto scroll-mt-28 text-center relative"
    >
      <SectionHeading
        eyebrow="04 · Career"
        subtitle="Progression from internship to shipping enterprise production systems."
      >
        Work Experience
      </SectionHeading>

      <div className="relative mt-2 text-left">
        <div
          className="absolute left-[17px] sm:left-[19px] top-5 bottom-5 w-px bg-gradient-to-b from-gray-300 via-gray-300/70 to-transparent dark:from-white/30 dark:via-white/15 dark:to-transparent"
          aria-hidden="true"
        />

        <ol className="space-y-5">
          {displayItems.map((item, index) => (
            <WorkTimelineCard key={item.id ?? `${item.title}-${index}`} item={item} index={index} />
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Experiences;
