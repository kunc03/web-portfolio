'use client';

import SectionHeading from './section-heading';
import { motion } from 'framer-motion';
import { useSectionInView } from '@/lib/hooks';
import { FiCode, FiLayers, FiMapPin, FiShield } from 'react-icons/fi';

const SNAPSHOT_STATS = [
  { value: '2.5+ Yrs', label: 'Production Experience' },
  { value: '10+', label: 'Shipped Systems' },
  { value: '3 Months', label: 'Intern to Full-Time' },
  { value: '4 Stacks', label: 'React · Next · Vue · Angular' },
] as const;

const CORE_FOCUS = [
  'Enterprise Portals',
  '27-Permission RBAC',
  'Multilingual i18n',
  'Offline PWA & IndexedDB',
  'AWS Security Hardening',
] as const;

export default function About({ paragraphs = [] }: { paragraphs?: string[] }) {
  const { ref } = useSectionInView('#about');

  return (
    <motion.section
      className="w-full max-w-[68rem] mx-auto scroll-mt-28 py-8 sm:py-12 relative"
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.3 }}
      id="about"
      ref={ref}
    >
      <SectionHeading
        eyebrow="01 · Profile"
        subtitle="Building high-clarity interfaces, resilient offline workflows, and production systems across Japan & Indonesia."
      >
        About me
      </SectionHeading>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch text-left">
        {/* Career Snapshot Bento Card */}
        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/85 dark:bg-white/[0.05] backdrop-blur-md p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                <FiLayers className="text-sm" aria-hidden="true" />
                Engineering Snapshot
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200 px-2.5 py-0.5 text-[11px] font-medium">
                <FiMapPin className="text-[10px]" aria-hidden="true" />
                Indonesia
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {SNAPSHOT_STATS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-black/[0.06] dark:border-white/[0.1] bg-black/[0.02] dark:bg-white/[0.04] p-3"
                >
                  <div className="text-base sm:text-lg font-bold tracking-tight text-gray-950 dark:text-white">
                    {item.value}
                  </div>
                  <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-300 leading-snug">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
            <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              <FiShield className="text-xs" aria-hidden="true" />
              Core Engineering Focus
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CORE_FOCUS.map((focus) => (
                <span
                  key={focus}
                  className="rounded-full bg-black/[0.04] dark:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.1] px-2.5 py-0.5 text-[11px] font-medium text-gray-700 dark:text-gray-200"
                >
                  {focus}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Narrative Card */}
        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/85 dark:bg-white/[0.05] backdrop-blur-md p-5 sm:p-7 shadow-sm flex flex-col justify-center">
          <div className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            <FiCode className="text-sm text-sky-600 dark:text-sky-400" aria-hidden="true" />
            Background &amp; Approach
          </div>
          <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed sm:leading-[1.75] text-gray-700 dark:text-gray-200">
            {paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
