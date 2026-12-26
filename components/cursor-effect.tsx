'use client';

import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useSeason } from '@/context/season-context';
import { SEASON_VISUALS } from '@/lib/season-presets';

export default function CursorEffect() {
  const season = useSeason();
  const preset = SEASON_VISUALS[season];
  const [isDark, setIsDark] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      observer.disconnect();
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const glowColor = isDark ? preset.cursorNightRgba : preset.cursorDayRgba;

  return (
    <motion.div
      className="hidden sm:block pointer-events-none fixed top-0 left-0 z-[9999]"
      style={{
        x: cursorX,
        y: cursorY,
        translateX: '-50%',
        translateY: '-50%',
      }}
    >
      <div
        className="w-[150px] h-[150px] rounded-full transition-colors duration-1000"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(255,255,255,0) 60%)`,
          mixBlendMode: isDark ? 'soft-light' : 'multiply',
        }}
      />
    </motion.div>
  );
}
