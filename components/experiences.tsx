"use client";

import { useSectionInView } from "@/lib/hooks";
import SectionHeading from "./section-heading";
import { Timeline } from "primereact/timeline";
import { motion } from "framer-motion";
import type { ExperienceItem } from "@/lib/experiences";

function getUniqueTechStack(techStack: string[]): string[] {
  return Array.from(new Set(techStack.map((tech) => tech.trim()).filter(Boolean)));
}

function isCurrentPeriod(date: string): boolean {
  return /\b(present|sekarang|now)\b/i.test(date);
}

function ExperienceMarkerIcon({ icon }: { icon: string }) {
  const iconClass = icon?.trim() || "pi pi-briefcase";
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 dark:border-white/20 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md text-gray-700 dark:text-white/90 shadow-sm">
      <i className={`${iconClass} text-sm`} aria-hidden="true" />
    </span>
  );
}

function ExperienceCard({
  item,
  showDateBadge = false,
}: {
  item: ExperienceItem;
  showDateBadge?: boolean;
}) {
  const techStack = getUniqueTechStack(item.techStack);
  const isCurrent = isCurrentPeriod(item.date);

  return (
    <div className="text-left rounded-2xl p-4 sm:p-5 min-w-0 break-words border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-white/[0.06] backdrop-blur-md shadow-sm dark:shadow-none">
      {showDateBadge && (
        <div className="mb-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide bg-black/[0.04] dark:bg-white/[0.08] text-gray-600 dark:text-white/75 border border-black/[0.06] dark:border-white/[0.08]">
            {isCurrent && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            )}
            {item.date}
          </span>
        </div>
      )}

      <h3 className="text-base sm:text-lg font-semibold tracking-tight text-gray-900 dark:text-white leading-snug">
        {item.title}
      </h3>

      <p className="mt-0.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-white/70 leading-relaxed">
        <span>{item.company}</span>
        {item.location ? (
          <>
            <span className="mx-1.5 text-gray-400 dark:text-white/35" aria-hidden="true">
              ·
            </span>
            <span>{item.location}</span>
          </>
        ) : null}
      </p>

      <p className="mt-2.5 text-sm leading-relaxed text-gray-700 dark:text-white/75">
        {item.description}
      </p>

      {techStack.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5 sm:gap-2">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-full px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-medium bg-black/[0.04] dark:bg-white/[0.08] text-gray-700 dark:text-white/80 border border-black/[0.06] dark:border-white/[0.1]"
            >
              {tech}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const Experiences = ({ experiences }: { experiences: ExperienceItem[] }) => {
  const { ref } = useSectionInView("#experiences");

  return (
    <section
      ref={ref}
      id="experiences"
      className="mb-28 w-full max-w-[53rem] scroll-mt-28 text-center pb-20 relative"
    >
      <SectionHeading>My Timeline</SectionHeading>

      {/* Mobile: clean single-column left-rail timeline */}
      <div className="sm:hidden relative mt-2 text-left">
        <div
          className="absolute left-[17px] top-4 bottom-4 w-px bg-gradient-to-b from-gray-300 via-gray-300/60 to-transparent dark:from-white/30 dark:via-white/15 dark:to-transparent"
          aria-hidden="true"
        />

        <ol className="space-y-5">
          {experiences.map((item, index) => (
            <motion.li
              key={item.id ?? `${item.title}-${index}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="relative flex items-start gap-3.5"
            >
              <div className="relative z-10 pt-0.5">
                <ExperienceMarkerIcon icon={item.icon} />
              </div>

              <div className="flex-1 min-w-0">
                <ExperienceCard item={item} showDateBadge />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Desktop: alternating timeline */}
      <div className="hidden sm:block">
        <Timeline
          value={experiences}
          align="alternate"
          className="pl-2"
          opposite={(item) => (
            <div className="text-sm font-medium text-gray-500 dark:text-white/60 min-w-[100px] pt-2">
              {item.date}
            </div>
          )}
          content={(item) => (
            <div className="mb-4">
              <ExperienceCard item={item} />
            </div>
          )}
          marker={(item) => <ExperienceMarkerIcon icon={item.icon} />}
        />
      </div>
    </section>
  );
};

export default Experiences;
