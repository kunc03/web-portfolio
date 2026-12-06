'use client';

import { motion, useReducedMotion } from 'framer-motion';
import React from 'react';

export default function BackgroundBlobs() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="absolute inset-x-0 top-0 bottom-0 overflow-hidden -z-10 select-none pointer-events-none" aria-hidden="true">
      <motion.div
        className="bg-[#fbe2e3] absolute top-[4%] right-[-12%] h-[32rem] w-[32rem] rounded-full blur-[9rem] sm:w-[46rem] dark:bg-[#946263] opacity-50 will-change-transform"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['-12vw', '12vw', '-12vw'],
                y: ['-4vh', '4vh', '-4vh'],
                scale: [1, 1.04, 1],
              }
        }
        transition={{ repeat: Infinity, duration: 28, ease: 'easeInOut' }}
      />

      <motion.div
        className="bg-[#dbd5ff] absolute top-[18%] left-[-14%] h-[32rem] w-[32rem] rounded-full blur-[9rem] sm:w-[46rem] dark:bg-[#676394] opacity-50 will-change-transform"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['-10vw', '14vw', '-10vw'],
                y: ['4vh', '-6vh', '4vh'],
                scale: [1, 0.96, 1],
              }
        }
        transition={{ repeat: Infinity, duration: 32, ease: 'easeInOut' }}
      />

      <motion.div
        className="bg-cyan-100 absolute top-[48%] right-[-12%] h-[30rem] w-[30rem] rounded-full blur-[9rem] sm:w-[42rem] dark:bg-cyan-900 opacity-35 dark:opacity-25 will-change-transform"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['-10vw', '10vw', '-10vw'],
                y: ['-5vh', '5vh', '-5vh'],
              }
        }
        transition={{ repeat: Infinity, duration: 30, ease: 'easeInOut' }}
      />

      <motion.div
        className="bg-emerald-100 absolute top-[78%] left-[-12%] h-[30rem] w-[30rem] rounded-full blur-[9rem] sm:w-[42rem] dark:bg-teal-900 opacity-35 dark:opacity-20 will-change-transform"
        animate={
          prefersReducedMotion
            ? undefined
            : {
                x: ['-8vw', '14vw', '-8vw'],
                y: ['5vh', '-5vh', '5vh'],
              }
        }
        transition={{ repeat: Infinity, duration: 34, ease: 'easeInOut' }}
      />
    </div>
  );
}
