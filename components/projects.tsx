'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import SectionHeading from './section-heading';
import Project, { isUnoptimizedImage } from './project';
import { useSectionInView } from '@/lib/hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { BsArrowUpRight, BsCheckCircleFill, BsLockFill, BsStars, BsX } from 'react-icons/bs';
import type { ProjectItem } from '@/lib/projects';

const INITIAL_COUNT = 9;

export default function Projects({ projects }: { projects: ProjectItem[] }) {
  const { ref } = useSectionInView('#projects');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAll, setShowAll] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => (p.category || 'Featured').trim()).filter(Boolean)));
    if (unique.length <= 1) return [];
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => (p.category || 'Featured').trim() === selectedCategory);
  }, [projects, selectedCategory]);

  const visible = showAll ? filteredProjects : filteredProjects.slice(0, INITIAL_COUNT);
  const hasMore = filteredProjects.length > INITIAL_COUNT;

  useEffect(() => {
    if (!activeProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setActiveProject(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject]);

  function handleSelectCategory(cat: string) {
    setSelectedCategory(cat);
    setShowAll(false);
  }

  function handleShowLess() {
    setShowAll(false);
    setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  return (
    <section
      ref={(el) => {
        ref(el);
        sectionRef.current = el;
      }}
      id="projects"
      className="scroll-mt-28 mt-24 sm:mt-28 mb-24 sm:mb-36 w-full max-w-[66rem] mx-auto relative"
    >
      <SectionHeading>Key Production &amp; Featured Projects</SectionHeading>

      <p className="text-center text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl mx-auto -mt-4 mb-7 px-2">
        Production systems, enterprise portals, and client web applications shipped across React, Next.js, TypeScript, Nuxt, Vue, Angular (v15–20), Laravel, PostgreSQL, Strapi, AWS, Supabase, and Firebase.
      </p>

      {/* Category Filter Bar */}
      {categories.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-7 px-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === 'All'
                ? projects.length
                : projects.filter((p) => (p.category || 'Featured').trim() === cat).length;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectCategory(cat)}
                className={[
                  'shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all',
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950 shadow-sm'
                    : 'bg-white/75 text-gray-700 hover:bg-white dark:bg-white/10 dark:text-gray-200 dark:hover:bg-white/15 ring-1 ring-inset ring-black/10 dark:ring-white/15',
                ].join(' ')}
              >
                <span>{cat}</span>
                <span
                  className={[
                    'rounded-full px-1.5 py-0.2 text-[11px]',
                    active ? 'bg-white/20 dark:bg-black/15' : 'bg-black/5 dark:bg-white/10',
                  ].join(' ')}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 w-full min-w-0">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((project, index) => {
            const isSpotlight = visible.length === 1 || (index === 0 && visible.length % 2 === 1);
            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className={`h-full min-w-0 w-full ${isSpotlight ? 'md:col-span-2' : ''}`}
              >
                <Project
                  id={project.id}
                  title={project.title}
                  category={project.category}
                  role={project.role}
                  clientLabel={project.clientLabel}
                  description={project.description}
                  metrics={project.metrics}
                  highlights={project.highlights}
                  tags={project.tags}
                  imageUrl={project.imageUrl}
                  linkUrl={project.linkUrl}
                  ctaLabel={project.ctaLabel}
                  isFeatured={project.isFeatured}
                  isSpotlight={isSpotlight}
                  onSelectDetails={() => setActiveProject(project)}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12 text-sm text-gray-500 dark:text-gray-400">
          No projects found in this category.
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={showAll ? handleShowLess : () => setShowAll(true)}
            className="group flex items-center gap-2.5 bg-gray-900 text-white px-7 py-3 rounded-full text-sm sm:text-base font-medium outline-none focus:scale-105 hover:scale-105 hover:bg-gray-950 active:scale-100 transition-all dark:bg-white/10 dark:hover:bg-white/20 borderBlack"
          >
            {showAll ? 'Show less projects' : `Explore all ${filteredProjects.length} projects`}
            <span className={`transition-transform duration-300 inline-block font-bold ${showAll ? 'rotate-180' : 'group-hover:translate-y-0.5'}`}>
              ↓
            </span>
          </button>
        </div>
      )}

      {/* Details Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeProject.title}
              className="relative flex flex-col w-full max-w-2xl max-h-[90dvh] sm:max-h-[86vh] overflow-hidden rounded-2xl bg-white dark:bg-gray-950 border border-black/10 dark:border-white/15 shadow-2xl"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="absolute top-3 right-3 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-900/80 text-white hover:bg-gray-900 backdrop-blur-md ring-1 ring-white/20 shadow-lg transition"
              >
                <BsX className="text-xl" />
              </button>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto no-scrollbar">
                {activeProject.imageUrl && (
                  <div className="relative w-full h-48 sm:h-64 bg-gray-100 dark:bg-slate-900/90 border-b border-black/5 dark:border-white/10">
                    <Image
                      src={activeProject.imageUrl}
                      alt={activeProject.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 672px"
                      unoptimized={isUnoptimizedImage(activeProject.imageUrl)}
                      className="object-contain p-2 sm:p-3"
                    />
                  </div>
                )}

                <div className={`p-5 sm:p-7 space-y-4 ${!activeProject.imageUrl ? 'pr-14' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProject.category && (
                      <span className="rounded-full bg-gray-900 text-white dark:bg-white/15 px-3 py-0.5 text-xs font-semibold">
                        {activeProject.category}
                      </span>
                    )}
                    {activeProject.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 text-amber-800 dark:text-amber-200 px-3 py-0.5 text-xs font-semibold">
                        <BsStars className="text-[11px]" /> Featured
                      </span>
                    )}
                    {activeProject.clientLabel && (
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                        {activeProject.clientLabel}
                      </span>
                    )}
                  </div>

                  <div>
                    {activeProject.role && (
                      <div className="text-xs sm:text-sm font-semibold text-sky-700 dark:text-sky-300 mb-1">
                        {activeProject.role}
                      </div>
                    )}
                    <h3 className="text-xl sm:text-2xl font-bold text-gray-950 dark:text-white leading-snug">
                      {activeProject.title}
                    </h3>
                  </div>

                  <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                    {activeProject.description}
                  </p>

                  {activeProject.metrics.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeProject.metrics.map((metric, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-sky-500/10 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200 ring-1 ring-inset ring-sky-500/20 px-2.5 py-1 text-xs font-semibold"
                        >
                          {metric}
                        </span>
                      ))}
                    </div>
                  )}

                  {activeProject.highlights.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Key Contributions &amp; Engineering Highlights
                      </div>
                      <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
                        {activeProject.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                            <BsCheckCircleFill className="mt-1 shrink-0 text-emerald-600 dark:text-emerald-400 text-xs" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeProject.tags.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                        Tech Stack
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="rounded-full bg-black/5 dark:bg-white/10 px-3 py-1 text-xs font-medium text-gray-800 dark:text-gray-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pinned Footer */}
              <div className="shrink-0 px-5 sm:px-7 py-3.5 sm:py-4 border-t border-black/10 dark:border-white/10 bg-gray-50/90 dark:bg-gray-900/95 backdrop-blur flex items-center justify-between gap-3">
                {activeProject.linkUrl ? (
                  activeProject.linkUrl.startsWith('/') ? (
                    <Link
                      href={activeProject.linkUrl}
                      onClick={() => setActiveProject(null)}
                      className="inline-flex items-center gap-2 rounded-full bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 px-5 py-2.5 text-xs sm:text-sm font-semibold transition active:scale-95"
                    >
                      {activeProject.ctaLabel || 'Visit Project'}
                      <BsArrowUpRight />
                    </Link>
                  ) : (
                    <a
                      href={activeProject.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 px-5 py-2.5 text-xs sm:text-sm font-semibold transition active:scale-95"
                    >
                      {activeProject.ctaLabel || 'Visit Project'}
                      <BsArrowUpRight />
                    </a>
                  )
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 px-4 py-2 text-xs font-medium">
                    <BsLockFill />
                    {activeProject.ctaLabel || 'Confidential / NDA'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/15 transition"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
