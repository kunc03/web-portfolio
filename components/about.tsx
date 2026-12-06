"use client";

import SectionHeading from "./section-heading";
import { motion } from "framer-motion";
import { useSectionInView } from "@/lib/hooks";

const ABOUT_PILLS = [
  "2.5+ Years Production",
  "10+ Shipped Systems",
  "React · Next.js · Vue/Nuxt · AWS",
] as const;

export default function About({ paragraphs = [] }: { paragraphs?: string[] }) {
  const { ref } = useSectionInView("#about");

  return (
    <motion.section
      className="pb-16 sm:pb-0 w-full max-w-[45rem] h-auto sm:min-h-[60vh] text-center leading-relaxed sm:leading-8 scroll-mt-28 text-sm sm:text-base relative"
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.175 }}
      id="about"
      ref={ref}
    >
      <SectionHeading>About me</SectionHeading>

      <div className="flex flex-wrap items-center justify-center gap-2 -mt-3 mb-6">
        {ABOUT_PILLS.map((pill) => (
          <span
            key={pill}
            className="rounded-full bg-white/80 dark:bg-white/10 border border-black/10 dark:border-white/15 px-3 py-1 text-xs font-semibold text-gray-800 dark:text-white/90 shadow-sm"
          >
            {pill}
          </span>
        ))}
      </div>

      {paragraphs.map((text, idx) => (
        <p key={idx} className="mb-3.5 text-left sm:text-justify text-gray-700 dark:text-gray-200">
          {text}
        </p>
      ))}
    </motion.section>
  );
}
