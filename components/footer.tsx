import React from 'react';

export default function Footer() {
  return (
    <footer
      id="site-footer"
      className="pb-24 sm:pb-16 pt-6 px-4 max-w-[68rem] mx-auto text-center text-gray-500 dark:text-gray-400 border-t border-black/[0.06] dark:border-white/[0.08]"
    >
      <small className="mb-2 block text-xs">
        &copy; {new Date().getFullYear()} Kunc. All rights reserved.
      </small>
      <p className="text-xs">
        <span className="font-semibold">About this website:</span> build with React & Next.js (App Router & Server Actions), TypeScript, Tailwind CSS, Framer Motion, React Email, Resend, Vercel hosting.
      </p>
    </footer>
  );
}
