import React from 'react';

type SectionHeadingProps = {
  children: React.ReactNode;
  eyebrow?: string;
  subtitle?: string;
};

export default function SectionHeading({ children, eyebrow, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-7 sm:mb-9 text-center px-2">
      {eyebrow && (
        <div className="mb-2 inline-flex items-center rounded-full border border-black/[0.08] dark:border-white/[0.14] bg-white/75 dark:bg-white/[0.06] backdrop-blur-sm px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">
          {eyebrow}
        </div>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight capitalize text-gray-900 dark:text-white">
        {children}
      </h2>
      {subtitle && (
        <p className="mt-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
