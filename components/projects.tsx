'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import SectionHeading from './section-heading';
import Project, {
  ArchitecturePreview,
  getProjectAccentGradient,
  isUnoptimizedImage,
  ProjectActionLinks,
  ProjectVisualIcon,
} from './project';
import { useSectionInView } from '@/lib/hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { BsCheckCircleFill, BsChevronLeft, BsChevronRight, BsStars, BsX } from 'react-icons/bs';
import { FiLayers } from 'react-icons/fi';
import type { ProjectItem } from '@/lib/projects';

function ModalBannerImage({ src, alt }: { src: NonNullable<ProjectItem['imageUrl']>; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  const handleImgRef = useCallback((el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    <div className="relative w-full h-48 sm:h-64 bg-gray-100 dark:bg-slate-900/90 border-b border-black/5 dark:border-white/10 overflow-hidden">
      {!loaded && (
        <div
          className="absolute inset-0 bg-gradient-to-br from-gray-100 via-gray-50 to-slate-100 dark:from-slate-900 dark:via-slate-800/70 dark:to-slate-900 animate-pulse"
          aria-hidden="true"
        />
      )}
      <Image
        ref={handleImgRef}
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 672px"
        unoptimized={isUnoptimizedImage(src)}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`object-contain p-2 sm:p-3 transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export default function Projects({ projects }: { projects: ProjectItem[] }) {
  const { ref } = useSectionInView('#projects');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [activeDotIndex, setActiveDotIndex] = useState(0);
  const [visibleRange, setVisibleRange] = useState<{ start: number; end: number }>({
    start: 1,
    end: 1,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const isModalOpen = Boolean(activeProject);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => (p.category || 'Featured').trim()).filter(Boolean)));
    if (unique.length <= 1) return [];
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => (p.category || 'Featured').trim() === selectedCategory);
  }, [projects, selectedCategory]);

  const activeIndex = useMemo(() => {
    if (!activeProject) return -1;
    return filteredProjects.findIndex((p) => p.id === activeProject.id);
  }, [activeProject, filteredProjects]);

  const prevModalProject = activeIndex > 0 ? filteredProjects[activeIndex - 1] ?? null : null;
  const nextModalProject =
    activeIndex >= 0 && activeIndex < filteredProjects.length - 1
      ? filteredProjects[activeIndex + 1] ?? null
      : null;

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el || filteredProjects.length === 0) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      setActiveDotIndex(0);
      setVisibleRange({ start: 0, end: 0 });
      return;
    }

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < maxScroll - 4);

    const firstCard = el.firstElementChild as HTMLElement | null;
    const gap = window.innerWidth >= 640 ? 20 : 16;
    const step = firstCard ? firstCard.offsetWidth + gap : Math.max(1, el.clientWidth);
    const startIdx = Math.min(
      filteredProjects.length - 1,
      Math.max(0, Math.round(el.scrollLeft / Math.max(1, step)))
    );
    const cardsInView = Math.max(1, Math.round((el.clientWidth + gap) / Math.max(1, step)));
    const endIdx = Math.min(filteredProjects.length, startIdx + cardsInView);

    setActiveDotIndex(startIdx);
    setVisibleRange({ start: startIdx + 1, end: endIdx });
  }, [filteredProjects.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    updateScrollState();
    const rafId = requestAnimationFrame(updateScrollState);
    el.addEventListener('scroll', updateScrollState, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateScrollState);
      resizeObserver.observe(el);
    }
    window.addEventListener('resize', updateScrollState);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', updateScrollState);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  useEffect(() => {
    if (!isModalOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevClientWidth = html.clientWidth;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevHtmlPaddingRight = html.style.paddingRight;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    // Lock scrolling without toggling body position:fixed or html height:100%,
    // preventing scrollY jumps, StarryBackground canvas shifts, and header/nav flicker.
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    const layoutWidthShift = Math.max(0, html.clientWidth - prevClientWidth);
    if (layoutWidthShift > 0) {
      html.style.paddingRight = `${layoutWidthShift}px`;
    }
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    let touchStartY = 0;

    const preventBackgroundWheel = (e: WheelEvent) => {
      const modalEl = modalBodyRef.current;
      if (!modalEl || !modalEl.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }

      const { scrollTop, scrollHeight, clientHeight } = modalEl;
      const canScroll = scrollHeight > clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        return;
      }

      if ((e.deltaY < 0 && scrollTop <= 0) || (e.deltaY > 0 && scrollTop + clientHeight >= scrollHeight - 1)) {
        e.preventDefault();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0]!.clientY;
      }
    };

    const preventBackgroundTouchMove = (e: TouchEvent) => {
      const modalEl = modalBodyRef.current;
      if (!modalEl || !modalEl.contains(e.target as Node) || e.touches.length !== 1) {
        e.preventDefault();
        return;
      }

      const { scrollTop, scrollHeight, clientHeight } = modalEl;
      const canScroll = scrollHeight > clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        return;
      }

      const currentY = e.touches[0]!.clientY;
      const deltaY = touchStartY - currentY;
      if ((deltaY < 0 && scrollTop <= 0) || (deltaY > 0 && scrollTop + clientHeight >= scrollHeight - 1)) {
        e.preventDefault();
      }
    };

    document.addEventListener('wheel', preventBackgroundWheel, { passive: false });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', preventBackgroundTouchMove, { passive: false });

    return () => {
      document.removeEventListener('wheel', preventBackgroundWheel);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', preventBackgroundTouchMove);

      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      html.style.paddingRight = prevHtmlPaddingRight;
      body.style.overflow = prevBodyOverflow;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [isModalOpen]);

  useEffect(() => {
    if (!activeProject) return;
    modalBodyRef.current?.scrollTo({ top: 0 });
    modalBodyRef.current?.focus({ preventScroll: true });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setActiveProject(null);
      } else if (e.key === 'ArrowLeft' && prevModalProject) {
        setActiveProject(prevModalProject);
      } else if (e.key === 'ArrowRight' && nextModalProject) {
        setActiveProject(nextModalProject);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject, prevModalProject, nextModalProject]);

  function handleSelectCategory(cat: string) {
    setSelectedCategory(cat);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }

  function scrollByDirection(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const gap = window.innerWidth >= 640 ? 20 : 16;
    const singleStep = firstCard ? firstCard.offsetWidth + gap : el.clientWidth * 0.85;
    const desktopStep = el.clientWidth >= 640 ? Math.max(singleStep, el.clientWidth * 0.72) : singleStep;
    el.scrollBy({ left: desktopStep * direction, behavior: 'smooth' });
  }

  function scrollToIndex(idx: number) {
    const el = trackRef.current;
    if (!el) return;
    const targetChild = el.children[idx] as HTMLElement | undefined;
    if (targetChild) {
      el.scrollTo({
        left: idx === 0 ? 0 : Math.max(0, targetChild.offsetLeft - 4),
        behavior: 'smooth',
      });
    }
  }

  const rangeText =
    filteredProjects.length === 0
      ? '0 / 0'
      : visibleRange.start === visibleRange.end
        ? `${String(visibleRange.start).padStart(2, '0')} / ${String(filteredProjects.length).padStart(2, '0')}`
        : `${String(visibleRange.start).padStart(2, '0')}–${String(visibleRange.end).padStart(2, '0')} / ${String(filteredProjects.length).padStart(2, '0')}`;

  return (
    <section
      ref={(el) => {
        ref(el);
        sectionRef.current = el;
      }}
      id="projects"
      className="scroll-mt-28 mt-24 sm:mt-28 mb-24 sm:mb-36 w-full max-w-[68rem] mx-auto relative"
    >
      <SectionHeading>Key Production &amp; Featured Projects</SectionHeading>

      <p className="text-center text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl mx-auto -mt-4 mb-6 px-2">
        Swipe or browse horizontally to scan featured work, then click any card for full architecture &amp; engineering details.
      </p>

      {/* Filter & Slider Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 px-1">
        {/* Category Pills */}
        {categories.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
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
                    'shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all',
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
        ) : (
          <div />
        )}

        {/* Slider Prev / Next Controls + Counter */}
        {filteredProjects.length > 0 && (
          <div className="flex items-center justify-center sm:justify-end gap-2.5 shrink-0">
            <span
              aria-live="polite"
              className="text-xs font-semibold tabular-nums text-gray-600 dark:text-gray-300 px-2"
            >
              {rangeText}
            </span>
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous projects"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-gray-900 ring-1 ring-black/10 shadow-sm hover:bg-white dark:bg-white/10 dark:text-white dark:ring-white/15 dark:hover:bg-white/20 transition disabled:opacity-35 disabled:pointer-events-none"
            >
              <BsChevronLeft className="text-sm" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              disabled={!canScrollNext}
              aria-label="Next projects"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-gray-900 ring-1 ring-black/10 shadow-sm hover:bg-white dark:bg-white/10 dark:text-white dark:ring-white/15 dark:hover:bg-white/20 transition disabled:opacity-35 disabled:pointer-events-none"
            >
              <BsChevronRight className="text-sm" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Carousel Track */}
      {filteredProjects.length > 0 ? (
        <div
          ref={trackRef}
          data-testid="projects-slider-track"
          tabIndex={0}
          aria-label="Featured projects horizontal slider"
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              scrollByDirection(-1);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              scrollByDirection(1);
            }
          }}
          className="relative flex items-stretch gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar px-1 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 rounded-2xl"
        >
          {filteredProjects.map((project, index) => (
            <motion.div
              key={`${selectedCategory}-${project.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.18) }}
              className="w-[84%] max-w-[20.5rem] sm:w-[calc((100%-1.25rem)/2)] sm:max-w-none lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start flex"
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
                repoUrl={project.repoUrl}
                ctaLabel={project.ctaLabel}
                isFeatured={project.isFeatured}
                onSelectDetails={() => setActiveProject(project)}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-sm text-gray-500 dark:text-gray-400">
          No projects found in this category.
        </div>
      )}

      {/* Subtle Progress Dots */}
      {filteredProjects.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 px-2" aria-label="Project slide indicators">
          {filteredProjects.map((proj, idx) => {
            const isActive = idx === activeDotIndex;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Jump to project ${idx + 1}: ${proj.title}`}
                aria-current={isActive ? 'true' : undefined}
                className={[
                  'h-1.5 rounded-full transition-all duration-300',
                  isActive
                    ? 'w-6 bg-gray-900 dark:bg-white'
                    : 'w-1.5 bg-black/20 hover:bg-black/40 dark:bg-white/25 dark:hover:bg-white/50',
                ].join(' ')}
              />
            );
          })}
        </div>
      )}

      {/* Details Modal rendered in a top-level portal to prevent section/canvas compositor flicker */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {activeProject && (
              <motion.div
                key="project-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                onClick={() => setActiveProject(null)}
                style={{ willChange: 'opacity' }}
                className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-slate-950/70 dark:bg-black/80 p-2 sm:p-6 overscroll-none touch-none"
              >
                <motion.div
                  key="project-modal-dialog"
                  initial={{ opacity: 0, scale: 0.97, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: 6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{ willChange: 'transform, opacity' }}
                  role="dialog"
                  aria-modal="true"
                  aria-label={activeProject.title}
                  className="relative flex flex-col w-full max-w-2xl max-h-[90dvh] sm:max-h-[86vh] overflow-hidden rounded-2xl bg-white dark:bg-gray-950 border border-black/10 dark:border-white/15 shadow-2xl overscroll-contain touch-auto"
                >
                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    aria-label="Close project details"
                    className="absolute top-3 right-3 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-900/85 text-white hover:bg-gray-900 ring-1 ring-white/20 shadow-lg transition"
                  >
                    <BsX className="text-xl" />
                  </button>

                  {/* Scrollable Content */}
                  <div
                    ref={modalBodyRef}
                    tabIndex={-1}
                    className="flex-1 overflow-y-auto overscroll-contain no-scrollbar touch-pan-y outline-none focus:outline-none"
                  >
                    {activeProject.imageUrl ? (
                      <ModalBannerImage
                        key={activeProject.id}
                        src={activeProject.imageUrl}
                        alt={activeProject.title}
                      />
                    ) : (
                  <div
                    className={[
                      'relative p-5 sm:p-6 pr-14 overflow-hidden bg-gradient-to-br border-b border-black/5 dark:border-white/10',
                      getProjectAccentGradient(activeProject.category),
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
                    <div className="relative z-10 flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-slate-900 shadow-sm ring-1 ring-slate-900/10 dark:bg-gray-950/75 dark:text-white dark:ring-white/15">
                        <ProjectVisualIcon title={activeProject.title} category={activeProject.category} />
                      </span>
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-white/65">
                          <FiLayers className="text-[11px]" />
                          <span>{activeProject.category || 'Featured'} Architecture Overview</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {activeProject.clientLabel || activeProject.role || activeProject.title}
                        </div>
                      </div>
                    </div>
                    <div className="relative z-10">
                      <ArchitecturePreview title={activeProject.title} category={activeProject.category} />
                    </div>
                  </div>
                )}

                <div className={`p-5 sm:p-7 space-y-4 ${activeProject.imageUrl ? '' : 'pt-5'}`}>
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

              {/* Pinned Footer with External Links + Prev/Next Modal Navigation */}
              <div className="shrink-0 px-5 sm:px-7 py-3.5 sm:py-4 border-t border-black/10 dark:border-white/10 bg-gray-50 dark:bg-gray-900 flex flex-wrap items-center justify-between gap-3">
                <ProjectActionLinks
                  linkUrl={activeProject.linkUrl}
                  repoUrl={activeProject.repoUrl}
                  ctaLabel={activeProject.ctaLabel}
                  size="md"
                  onInternalNavigate={() => setActiveProject(null)}
                />

                <div className="flex items-center gap-2 ml-auto">
                  {filteredProjects.length > 1 && activeIndex >= 0 && (
                    <div className="inline-flex items-center gap-1 rounded-full bg-black/[0.04] dark:bg-white/[0.08] p-1">
                      <button
                        type="button"
                        onClick={() => prevModalProject && setActiveProject(prevModalProject)}
                        disabled={!prevModalProject}
                        aria-label="Previous project details"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-white/15 transition disabled:opacity-35 disabled:pointer-events-none"
                      >
                        <BsChevronLeft className="text-xs" />
                      </button>
                      <span className="px-1.5 text-[11px] font-semibold tabular-nums text-gray-600 dark:text-gray-300">
                        {activeIndex + 1}/{filteredProjects.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => nextModalProject && setActiveProject(nextModalProject)}
                        disabled={!nextModalProject}
                        aria-label="Next project details"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-white/15 transition disabled:opacity-35 disabled:pointer-events-none"
                      >
                        <BsChevronRight className="text-xs" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveProject(null)}
                    className="rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/15 transition"
                  >
                    Close
                  </button>
                </div>
              </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
