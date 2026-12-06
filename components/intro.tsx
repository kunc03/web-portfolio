'use client';

import Image from 'next/image';
import React from 'react';
import profile from '@/public/Bisa2.png';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BsArrowRight, BsLinkedin } from 'react-icons/bs';
import { HiDownload } from 'react-icons/hi';
import { FaGitSquare } from 'react-icons/fa';
import { useSectionInView } from '@/lib/hooks';
import { useActiveSectionContext } from '@/context/active-section';
import { parseHeadlineTokens } from '@/lib/home-format';
import type { HomeContent } from '@/lib/home';

const FALLBACK_HOME: HomeContent = {
  headline:
    "**Hello, I'm Bagus Kuncoro Aziz.** A *Frontend Software Engineer* building secure, localized **React**, **Next.js** & **Vue/Nuxt** enterprise web apps.",
  profileImageUrl: '/Bisa2.png',
  profileAlt: 'Kunc portrait',
  contactLabel: 'Contact me here',
  contactHref: '#contact',
  cvLabel: 'Download CV',
  cvUrl: '/CV.pdf',
  linkedinUrl: 'https://www.linkedin.com/in/bagus-kuncoro-851636275/',
  showLinkedin: true,
  githubUrl: 'https://github.com/kunc03/',
  showGithub: true,
};

function isExternalUrl(url: string) {
  return url.startsWith('https://') || url.startsWith('http://');
}

function isAllowedNextImageHost(url: string) {
  if (url.startsWith('/api/')) return false;
  if (!isExternalUrl(url)) return true;
  try {
    const { hostname } = new URL(url);
    return hostname === 'images.unsplash.com' || hostname.endsWith('.public.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

export default function Intro({ home = FALLBACK_HOME }: { home?: HomeContent }) {
  const { ref } = useSectionInView('#home');
  const { setActiveSection, setTimeOfLastClick } = useActiveSectionContext();

  const tokens = parseHeadlineTokens(home.headline);
  const useStaticDefaultProfile = home.profileImageUrl === '/Bisa2.png';
  const contactIsAnchor = home.contactHref.startsWith('#');
  const contactIsHttp = isExternalUrl(home.contactHref);
  const cvIsHttp = isExternalUrl(home.cvUrl);

  return (
    <section ref={ref} className="mb-24 w-full max-w-[50rem] text-center sm:mb-0 scroll-mt-[100rem]" id="home">
      <div className="flex items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'tween', duration: 0.2 }}>
          <Image
            width={192}
            height={192}
            quality={95}
            priority={true}
            unoptimized={!isAllowedNextImageHost(home.profileImageUrl)}
            src={useStaticDefaultProfile ? profile : home.profileImageUrl}
            alt={home.profileAlt || 'Profile portrait'}
            className="h-28 w-28 rounded-full object-cover border-[0.35rem] border-white shadow-xl"
          />
        </motion.div>
      </div>
      <motion.h1
        className="mb-8 sm:mb-10 mt-5 sm:mt-4 px-2 sm:px-4 text-2xl sm:text-4xl font-medium !leading-[1.45] sm:!leading-[1.5] text-gray-900 dark:text-white"
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {tokens.map((tok, idx) => {
          if (tok.type === 'bold') {
            return (
              <span key={idx} className="font-bold">
                {tok.value}
              </span>
            );
          }
          if (tok.type === 'italic') {
            return (
              <span key={idx} className="italic">
                {tok.value}
              </span>
            );
          }
          return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
        })}
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-2.5 px-2 sm:px-4 text-sm sm:text-lg font-medium"
      >
        {contactIsAnchor ? (
          <Link
            href={home.contactHref}
            className="group w-full max-w-[15rem] sm:w-auto sm:max-w-none justify-center bg-gray-900 text-white px-6 sm:px-7 py-3 flex items-center gap-2 rounded-full outline-none focus:scale-105 hover:scale-105 hover:bg-gray-950 active:scale-100 transition"
            onClick={() => {
              setActiveSection(home.contactHref);
              setTimeOfLastClick(Date.now());
            }}
          >
            {home.contactLabel}
            <BsArrowRight className="opacity-70 group-hover:translate-x-1 transition" />
          </Link>
        ) : (
          <a
            href={home.contactHref}
            target={contactIsHttp ? '_blank' : undefined}
            rel={contactIsHttp ? 'noopener noreferrer' : undefined}
            className="group w-full max-w-[15rem] sm:w-auto sm:max-w-none justify-center bg-gray-900 text-white px-6 sm:px-7 py-3 flex items-center gap-2 rounded-full outline-none focus:scale-105 hover:scale-105 hover:bg-gray-950 active:scale-100 transition"
          >
            {home.contactLabel}
            <BsArrowRight className="opacity-70 group-hover:translate-x-1 transition" />
          </a>
        )}

        <a
          className="group w-full max-w-[15rem] sm:w-auto sm:max-w-none justify-center bg-white px-6 sm:px-7 py-3 flex items-center gap-2 rounded-full outline-none focus:scale-105 hover:scale-105 active:scale-100 transition cursor-pointer borderBlack text-gray-900 dark:text-white dark:bg-white/10"
          href={home.cvUrl}
          download={cvIsHttp ? undefined : true}
          target={cvIsHttp ? '_blank' : undefined}
          rel={cvIsHttp ? 'noopener noreferrer' : undefined}
        >
          {home.cvLabel} <HiDownload className="opacity-60 group-hover:translate-y-1 transition " />
        </a>

        {((home.showLinkedin && home.linkedinUrl) || (home.showGithub && home.githubUrl)) && (
          <div className="flex gap-2">
            {home.showLinkedin && home.linkedinUrl && (
              <a
                aria-label="LinkedIn"
                className="bg-white text-gray-700 dark:text-white/70 hover:text-gray-900 dark:hover:text-white px-7 py-3 flex items-center gap-2 rounded-full focus:scale-[1.15] hover:scale-[1.15] active:scale-105 transition cursor-pointer borderBlack dark:bg-white/10"
                href={home.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <BsLinkedin />
              </a>
            )}
            {home.showGithub && home.githubUrl && (
              <a
                aria-label="GitHub"
                className="bg-white text-gray-700 dark:text-white/70 hover:text-gray-900 dark:hover:text-white px-7 py-3 flex items-center gap-2 rounded-full focus:scale-[1.15] hover:scale-[1.15] active:scale-105 transition cursor-pointer borderBlack dark:bg-white/10"
                href={home.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FaGitSquare />
              </a>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
