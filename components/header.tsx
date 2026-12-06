'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { HiMenuAlt3, HiX } from 'react-icons/hi';
import { useActiveSectionContext } from '@/context/active-section';

type MenuLink = {
  id: number;
  name: string;
  href: string;
};

type IndicatorRect = { left: number; top: number; width: number; height: number };

const DEFAULT_MENU_LINKS: MenuLink[] = [
  { id: -1, name: 'Home', href: '#home' },
  { id: -2, name: 'About', href: '#about' },
  { id: -3, name: 'Projects', href: '#projects' },
  { id: -4, name: 'Skills', href: '#skills' },
  { id: -5, name: 'Experiences', href: '#experiences' },
  { id: -6, name: 'Contact', href: '#contact' },
];

export default function Header() {
  const pathname = usePathname();
  const { activeSection, setActiveSection, setTimeOfLastClick } = useActiveSectionContext();
  const [menuLinks, setMenuLinks] = useState<MenuLink[]>(DEFAULT_MENU_LINKS);
  const [mobileOpen, setMobileOpen] = useState(false);

  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [indicatorRect, setIndicatorRect] = useState<IndicatorRect | null>(null);

  // Fetch menu from API
  useEffect(() => {
    let cancelled = false;
    fetch('/api/menu')
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as MenuLink[];
      })
      .then((data) => {
        if (!data || cancelled) return;
        setMenuLinks(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Measure and update desktop indicator position
  useEffect(() => {
    const updateRect = () => {
      const activeEl = itemRefs.current.get(activeSection);
      if (!activeEl) return;
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = activeEl;
      if (offsetWidth === 0) return;
      setIndicatorRect({ left: offsetLeft, top: offsetTop, width: offsetWidth, height: offsetHeight });
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [activeSection, menuLinks]);

  // Close mobile menu on outside click or Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen]);

  const activeLabel = menuLinks.find((l) => l.href === activeSection)?.name ?? 'Home';

  function resolveMenuHref(href: string) {
    if (href.startsWith('#') && pathname !== '/') {
      return `/${href}`;
    }
    return href;
  }

  function handleNavClick(href: string) {
    setActiveSection(href);
    setTimeOfLastClick(Date.now());
    setMobileOpen(false);
  }

  return (
    <header className="z-[999] relative">
      {/* Mobile Header: Compact Floating Pill + Expandable 2-Col Menu */}
      <div
        ref={mobileMenuRef}
        className="sm:hidden fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] max-w-md z-[999]"
      >
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'tween', ease: 'easeOut', duration: 0.35 }}
          className="h-12 px-4 rounded-full border border-white/40 bg-white/90 shadow-lg shadow-black/[0.06] backdrop-blur-md dark:bg-gray-950/80 dark:border-white/10 flex items-center justify-between gap-3"
        >
          <Link
            href={resolveMenuHref('#home')}
            onClick={() => handleNavClick('#home')}
            className="flex items-center gap-2 min-w-0"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {activeLabel}
            </span>
          </Link>

          <MotionConfig reducedMotion="user">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={clsx(
                'relative inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-800 dark:text-gray-100 transition-colors duration-200',
                mobileOpen
                  ? 'bg-black/10 dark:bg-white/15 ring-1 ring-black/10 dark:ring-white/15'
                  : 'bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15'
              )}
            >
              <span className="relative inline-flex h-5 w-5 items-center justify-center">
                <AnimatePresence initial={false}>
                  {mobileOpen ? (
                    <motion.span
                      key="close-icon"
                      initial={{ opacity: 0, rotate: -90, scale: 0.55 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -90, scale: 0.55 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 inline-flex items-center justify-center"
                    >
                      <HiX className="text-lg" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="menu-icon"
                      initial={{ opacity: 0, rotate: 90, scale: 0.55 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 90, scale: 0.55 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 inline-flex items-center justify-center"
                    >
                      <HiMenuAlt3 className="text-lg" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </motion.button>
          </MotionConfig>
        </motion.div>

        <MotionConfig reducedMotion="user">
          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.nav
                aria-label="Mobile navigation"
                initial="closed"
                animate="open"
                exit="closed"
                variants={{
                  closed: {
                    opacity: 0,
                    y: -12,
                    scale: 0.95,
                    transition: { duration: 0.18, ease: [0.4, 0, 0.2, 1] },
                  },
                  open: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      type: 'spring',
                      stiffness: 400,
                      damping: 30,
                      mass: 0.8,
                    },
                  },
                }}
                className="mt-2 origin-top rounded-2xl p-2.5 border border-black/10 dark:border-white/10 bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl shadow-2xl"
              >
                <motion.ul
                  className="grid grid-cols-2 gap-1.5"
                  variants={{
                    open: {
                      transition: {
                        staggerChildren: 0.03,
                        delayChildren: 0.04,
                      },
                    },
                    closed: {
                      transition: {
                        staggerChildren: 0,
                      },
                    },
                  }}
                >
                  {menuLinks.map((link) => {
                    const isActive = activeSection === link.href;
                    return (
                      <motion.li
                        key={link.id}
                        variants={{
                          closed: {
                            opacity: 0,
                            y: -6,
                            transition: { duration: 0.12, ease: 'easeIn' },
                          },
                          open: {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                          },
                        }}
                      >
                        <Link
                          href={resolveMenuHref(link.href)}
                          onClick={() => handleNavClick(link.href)}
                          className={clsx(
                            'flex items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 select-none active:scale-[0.98]',
                            isActive
                              ? 'bg-gray-900 text-white dark:bg-white/15 dark:text-white'
                              : 'text-gray-700 active:bg-black/10 dark:text-gray-300 dark:active:bg-white/15 sm:hover:bg-black/5 dark:sm:hover:bg-white/10'
                          )}
                        >
                          {link.name}
                        </Link>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </MotionConfig>
      </div>

      {/* Desktop Header: Original Floating Pill with Sliding Active Indicator */}
      <motion.div
        className="hidden sm:flex fixed left-1/2 -translate-x-1/2 overflow-hidden border border-white border-opacity-40 bg-white bg-opacity-80 shadow-lg shadow-black/[0.03] backdrop-blur-[0.5rem] dark:bg-gray-950 dark:border-black/40 dark:bg-opacity-75 rounded-full w-[35rem] h-[3.5rem] top-[.85rem] items-center justify-center"
        initial={{ y: -80, x: '-50%', opacity: 0 }}
        animate={{ y: 0, x: '-50%', opacity: 1 }}
        transition={{ type: 'tween', ease: 'easeOut', duration: 0.4 }}
      >
        <nav className="w-full h-full flex items-center justify-center">
          <ul className="relative flex items-center justify-center gap-5 text-[14px] font-medium text-gray-500">
            {indicatorRect && (
              <motion.span
                className="absolute bg-gray-100 rounded-full -z-10 dark:bg-gray-800 pointer-events-none"
                animate={{
                  left: indicatorRect.left,
                  top: indicatorRect.top,
                  width: indicatorRect.width,
                  height: indicatorRect.height,
                }}
                transition={{ type: 'tween', ease: 'easeInOut', duration: 0.22 }}
              />
            )}

            {menuLinks.map((link) => (
              <li
                key={link.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(link.href, el);
                }}
                className="h-3/4 flex items-center justify-center"
              >
                <Link
                  className={clsx(
                    'flex w-full items-center justify-center p-3 hover:text-gray-950 transition-colors duration-200 dark:text-gray-500 dark:hover:text-gray-300',
                    { 'text-gray-950 dark:text-gray-200': activeSection === link.href }
                  )}
                  href={resolveMenuHref(link.href)}
                  onClick={() => handleNavClick(link.href)}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </motion.div>
    </header>
  );
}
