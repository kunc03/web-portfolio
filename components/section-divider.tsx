'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function SectionDivider() {
  return (
    <motion.div
      className="my-12 sm:my-14 h-12 w-px rounded-full bg-gradient-to-b from-transparent via-gray-400/50 to-transparent dark:via-white/25 hidden sm:block"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.125 }}
      aria-hidden="true"
    />
  );
}
