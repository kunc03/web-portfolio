'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-gray-800 dark:text-gray-100 hover:bg-black/10 dark:hover:bg-white/15 transition"
          >
            {mobileOpen ? <HiX className="text-lg" /> : <HiMenuAlt3 className="text-lg" />}
          </button>
        </motion.div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="mt-2 rounded-2xl p-2.5 border border-black/10 dark:border-white/10 bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl shadow-2xl"
            >
              <ul className="grid grid-cols-2 gap-1.5">
                {menuLinks.map((link) => {
                  const isActive = activeSection === link.href;
                  return (
                    <li key={link.id}>
                      <Link
                        href={resolveMenuHref(link.href)}
                        onClick={() => handleNavClick(link.href)}
                        className={clsx(
                          'flex items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium transition select-none active:scale-[0.98]',
                          isActive
                            ? 'bg-gray-900 text-white dark:bg-white/15 dark:text-white'
                            : 'text-gray-700 active:bg-black/10 dark:text-gray-300 dark:active:bg-white/15 sm:hover:bg-black/5 dark:sm:hover:bg-white/10'
                        )}
                      >
                        {link.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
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
