'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import SectionHeading from './section-heading';
import { useSectionInView } from '@/lib/hooks';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  SiAmazonaws,
  SiAngular,
  SiBootstrap,
  SiChartdotjs,
  SiCss3,
  SiDocker,
  SiFigma,
  SiFirebase,
  SiFramer,
  SiGit,
  SiGithubactions,
  SiHtml5,
  SiJavascript,
  SiLaravel,
  SiMui,
  SiNextdotjs,
  SiNginx,
  SiNuxtdotjs,
  SiPrisma,
  SiReact,
  SiRedux,
  SiStrapi,
  SiSupabase,
  SiSvelte,
  SiTailwindcss,
  SiTypescript,
  SiVitest,
  SiVuedotjs,
  SiZod,
} from 'react-icons/si';
import { BsArrowUpRight, BsStars } from 'react-icons/bs';
import { FiCloud, FiCode, FiDatabase, FiGlobe, FiLayers, FiMapPin, FiShield, FiTerminal, FiZap } from 'react-icons/fi';

type SkillGroup = {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  glowColor: string;
  icon: React.ReactNode;
  items: string[];
};

const GROUP_RULES: Array<{
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  glowColor: string;
  match: (normalized: string) => boolean;
}> = [
  {
    id: 'frontend',
    title: 'Frontend & Design Systems',
    subtitle: 'UI frameworks, component architecture & Figma handoff',
    accent: 'text-sky-700 dark:text-sky-300 bg-sky-500/10 ring-sky-500/20',
    glowColor: 'rgba(14, 165, 233, 0.14)',
    match: (s) =>
      /\b(react|next\.?js|typescript|javascript|vue|nuxt|angular|svelte|html|css|scss|tailwind|shadcn|material-ui|mui|primevue|bootstrap|framer|gsap|three|figma|mapplic)\b/.test(
        s
      ),
  },
  {
    id: 'engineering-cloud',
    title: 'State, Data, Cloud & DevSecOps',
    subtitle: 'State management, validation, BaaS, AWS & backend delivery',
    accent: 'text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 ring-indigo-500/20',
    glowColor: 'rgba(99, 102, 241, 0.14)',
    match: (s) =>
      /\b(redux|zustand|pinia|zod|yup|chart\.js|highcharts|mapbox|jspdf|html2canvas|aws|ec2|iam|ses|cloudwatch|cloudtrail|strapi|supabase|firebase|prisma|postgres|laravel|deno|hono|docker|nginx|git|github actions|stripe)\b/.test(
        s
      ),
  },
  {
    id: 'security-perf',
    title: 'Security, Performance & Testing',
    subtitle: 'RBAC, localization, offline caching & automated verification',
    accent: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 ring-emerald-500/20',
    glowColor: 'rgba(16, 185, 129, 0.14)',
    match: (s) =>
      /\b(rbac|security|i18n|internationalization|service worker|pwa|indexeddb|caching|concurrency|vitest|testing|devtools|accessibility|responsive)\b/.test(
        s
      ),
  },
];

function getGroupIcon(id: string) {
  const cls = 'w-4 h-4';
  if (id === 'frontend') return <FiCode className={cls} aria-hidden="true" />;
  if (id === 'engineering-cloud') return <FiCloud className={cls} aria-hidden="true" />;
  return <FiShield className={cls} aria-hidden="true" />;
}

function getSkillVisual(skillName: string): { icon: React.ReactNode; colorClass: string } {
  const s = skillName.toLowerCase();
  const cls = 'w-3.5 h-3.5 shrink-0';

  if (s.includes('react')) return { icon: <SiReact className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('next')) return { icon: <SiNextdotjs className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('typescript')) return { icon: <SiTypescript className={cls} aria-hidden="true" />, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (s.includes('javascript')) return { icon: <SiJavascript className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('vue') && !s.includes('prime')) return { icon: <SiVuedotjs className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('nuxt')) return { icon: <SiNuxtdotjs className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('angular')) return { icon: <SiAngular className={cls} aria-hidden="true" />, colorClass: 'text-rose-600 dark:text-rose-400' };
  if (s.includes('svelte')) return { icon: <SiSvelte className={cls} aria-hidden="true" />, colorClass: 'text-orange-500' };
  if (s.includes('html')) return { icon: <SiHtml5 className={cls} aria-hidden="true" />, colorClass: 'text-orange-600 dark:text-orange-400' };
  if (s.includes('css')) return { icon: <SiCss3 className={cls} aria-hidden="true" />, colorClass: 'text-blue-500' };
  if (s.includes('tailwind')) return { icon: <SiTailwindcss className={cls} aria-hidden="true" />, colorClass: 'text-cyan-500' };
  if (s.includes('bootstrap')) return { icon: <SiBootstrap className={cls} aria-hidden="true" />, colorClass: 'text-violet-600 dark:text-violet-400' };
  if (s.includes('framer')) return { icon: <SiFramer className={cls} aria-hidden="true" />, colorClass: 'text-pink-500' };
  if (s.includes('figma')) return { icon: <SiFigma className={cls} aria-hidden="true" />, colorClass: 'text-fuchsia-500' };
  if (s.includes('material-ui') || s.includes('mui')) return { icon: <SiMui className={cls} aria-hidden="true" />, colorClass: 'text-blue-500' };
  if (s.includes('redux')) return { icon: <SiRedux className={cls} aria-hidden="true" />, colorClass: 'text-purple-500' };
  if (s.includes('zod')) return { icon: <SiZod className={cls} aria-hidden="true" />, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (s.includes('chart')) return { icon: <SiChartdotjs className={cls} aria-hidden="true" />, colorClass: 'text-rose-500' };
  if (s.includes('prisma')) return { icon: <SiPrisma className={cls} aria-hidden="true" />, colorClass: 'text-teal-600 dark:text-teal-300' };
  if (s.includes('strapi')) return { icon: <SiStrapi className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('supabase')) return { icon: <SiSupabase className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('mapplic')) return { icon: <FiMapPin className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('firebase')) return { icon: <SiFirebase className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('laravel')) return { icon: <SiLaravel className={cls} aria-hidden="true" />, colorClass: 'text-red-500' };
  if (s.includes('aws')) return { icon: <SiAmazonaws className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('docker')) return { icon: <SiDocker className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('nginx')) return { icon: <SiNginx className={cls} aria-hidden="true" />, colorClass: 'text-emerald-600 dark:text-emerald-400' };
  if (s.includes('github actions')) return { icon: <SiGithubactions className={cls} aria-hidden="true" />, colorClass: 'text-blue-500' };
  if (s === 'git' || s.includes('git')) return { icon: <SiGit className={cls} aria-hidden="true" />, colorClass: 'text-orange-600 dark:text-orange-400' };
  if (s.includes('vitest')) return { icon: <SiVitest className={cls} aria-hidden="true" />, colorClass: 'text-lime-600 dark:text-lime-400' };
  if (s.includes('rbac') || s.includes('security')) return { icon: <FiShield className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('i18n') || s.includes('internationalization')) return { icon: <FiGlobe className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('service worker') || s.includes('pwa') || s.includes('indexeddb')) {
    return { icon: <FiZap className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  }
  if (s.includes('devtools')) return { icon: <FiTerminal className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('zustand') || s.includes('pinia') || s.includes('highcharts')) {
    return { icon: <FiDatabase className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  }
  return { icon: <FiLayers className={cls} aria-hidden="true" />, colorClass: 'text-slate-500 dark:text-slate-300' };
}

function getSkillInsight(skillName: string): { detail: string; badge: string; demoHref?: string; demoLabel?: string } {
  const s = skillName.toLowerCase();
  if (s.includes('react')) {
    return {
      badge: 'Enterprise Portals & Interactive UI',
      detail: 'Built large-scale certification/OCR exam portals (Redux + MUI), QR tax-refund apps, and the live React 19 ESG & RBAC Console.',
      demoHref: '/showcase/esg-analytics',
      demoLabel: 'Open React ESG Demo',
    };
  }
  if (s.includes('next')) {
    return {
      badge: 'SSR, App Router & Full-Stack',
      detail: 'Shipped production multi-step web apps, Server Actions, PostgreSQL CMS APIs, and dynamic Open Graph / SEO pipelines.',
      demoHref: '/showcase/esg-analytics',
      demoLabel: 'View Case Study',
    };
  }
  if (s.includes('typescript')) {
    return {
      badge: 'Type-Safe Architecture',
      detail: 'Enforced strict typed contracts across API payloads, RBAC permission matrices, Zod schemas, and multi-framework enterprise frontends.',
    };
  }
  if (s.includes('tailwind')) {
    return {
      badge: 'Responsive Design Systems',
      detail: 'Translated Figma UI specs into responsive, accessible dark/light component libraries across React, Next.js, and Nuxt applications.',
    };
  }
  if (s.includes('figma')) {
    return {
      badge: 'Design Handoff & Slicing',
      detail: 'Collaborated closely with UI/UX designers in Figma—inspecting tokens, spacing, and responsive breakpoints for pixel-accurate UI slicing.',
    };
  }
  if (s.includes('vue') || s.includes('nuxt')) {
    return {
      badge: '10+ Production Applications',
      detail: 'Primary frontend developer across 5-language B2B2C e-commerce (570+ commits), 7+ Japanese campaign portals (1,400+ commits), and risk dashboards.',
    };
  }
  if (s.includes('angular') || s.includes('svelte')) {
    return {
      badge: 'Multi-Framework Adaptability',
      detail: 'Delivered enterprise web modules in Angular and explored component-driven UI patterns across modern reactive frameworks.',
    };
  }
  if (s.includes('zustand') || s.includes('pinia') || s.includes('redux')) {
    return {
      badge: 'Predictable Client State',
      detail: 'Managed multi-step workflows, Chrome-tabbed admin consoles, exam timers, and optimistic UI updates across enterprise apps.',
    };
  }
  if (s.includes('zod')) {
    return {
      badge: 'Runtime Schema Validation',
      detail: 'Validated complex multi-step forms, QR/OCR inputs, and API boundaries to prevent malformed client submissions.',
    };
  }
  if (s.includes('strapi')) {
    return {
      badge: 'Headless CMS Architecture',
      detail: 'Integrated Strapi headless CMS APIs with Next.js for dynamic tenant directories, facility guides, events, and interactive map pins.',
    };
  }
  if (s.includes('mapplic')) {
    return {
      badge: 'Interactive Spatial Mapping',
      detail: 'Implemented category-filtered Mapplic floorplan navigation (/map?category=...) synced with Strapi CMS across commercial retail destinations.',
    };
  }
  if (s.includes('supabase')) {
    return {
      badge: 'PostgreSQL, RLS & Edge RPCs',
      detail: 'Implemented Row-Level Security (RLS), database-driven JST delivery cutoff RPCs, and Edge Functions for cross-border client apps.',
    };
  }
  if (s.includes('firebase')) {
    return {
      badge: '27-Permission RBAC & Offline Sync',
      detail: 'Engineered 27-permission RBAC across UI, Firestore Security Rules, and Cloud Functions v2 with IndexedDB multi-tab offline caching.',
    };
  }
  if (s.includes('prisma')) {
    return {
      badge: 'Relational Data Modeling',
      detail: 'Structured PostgreSQL schemas and typed database queries for full-stack Next.js applications.',
    };
  }
  if (s.includes('aws')) {
    return {
      badge: 'Cloud Forensics & Hardening',
      detail: 'Conducted read-only security forensics and hardening via EC2, EBS Snapshots, Security Groups, IAM, IMDSv2, CloudTrail, CloudWatch, Amazon SES, and CloudShell.',
    };
  }
  if (s.includes('rbac') || s.includes('security')) {
    return {
      badge: 'Defense-in-Depth Access Control',
      detail: 'Built 27-permission RBAC matrices, httpOnly HMAC-SHA256 sessions, Nginx execution hardening, and secret rotation plans.',
      demoHref: '/showcase/esg-analytics',
      demoLabel: 'Test RBAC Matrix',
    };
  }
  if (s.includes('vitest')) {
    return {
      badge: 'Automated Unit & E2E Testing',
      detail: 'Authored automated Vitest unit and E2E test suites protecting checkout flows, billing lifecycles, and agent workflows.',
    };
  }
  if (s.includes('i18n') || s.includes('internationalization')) {
    return {
      badge: '5–6 Locale Localization',
      detail: 'Delivered multi-language experiences (EN, JA, ID, KO, ZH) with locale-aware date/number formatting and timezone RPCs.',
      demoHref: '/showcase/esg-analytics',
      demoLabel: 'Try 4-Locale Switcher',
    };
  }
  if (s.includes('service worker') || s.includes('indexeddb') || s.includes('pwa')) {
    return {
      badge: 'Offline Resilience & Caching',
      detail: 'Configured Service Worker asset caching and IndexedDB multi-tab persistence for fast repeat loads on mobile browsers.',
    };
  }
  if (s.includes('git')) {
    return {
      badge: 'Version Control & Supply-Chain Audit',
      detail: 'Shipped thousands of production commits and audited 113k+ commits across 74 org repositories for security compliance.',
    };
  }
  if (s.includes('framer')) {
    return {
      badge: 'Accessible Motion UX',
      detail: 'Crafted tactile UI transitions, modal states, and reduced-motion-safe interactions for modern web apps.',
    };
  }
  if (s.includes('shadcn') || s.includes('primevue') || s.includes('material-ui') || s.includes('bootstrap')) {
    return {
      badge: 'Enterprise Component Libraries',
      detail: 'Accelerated data-dense tables, accessible dialogs, and multi-tabbed admin consoles using proven UI primitives.',
    };
  }
  return {
    badge: 'Production Engineering Stack',
    detail: `Applied ${skillName} in real client deliverables with a focus on maintainability, clean architecture, and reliable user experiences.`,
  };
}

function SpotlightSkillCard({
  group,
  index,
  spanFull,
  selectedSkill,
  onSelectSkill,
  prefersReducedMotion,
}: {
  group: SkillGroup;
  index: number;
  spanFull: boolean;
  selectedSkill: string;
  onSelectSkill: (skill: string) => void;
  prefersReducedMotion: boolean | null;
}) {
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.28, delay: index * 0.06 }}
      onMouseMove={(e) => {
        if (prefersReducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        setPointer({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
      }}
      onMouseLeave={() => setPointer((prev) => ({ ...prev, active: false }))}
      className={[
        'group relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/80 dark:bg-white/[0.06] backdrop-blur-md p-5 shadow-sm transition-colors duration-300 hover:border-black/20 dark:hover:border-white/25',
        spanFull ? 'md:col-span-2' : '',
      ].join(' ')}
    >
      {/* Interactive radial spotlight following pointer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pointer.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${pointer.x}px ${pointer.y}px, ${group.glowColor}, transparent 72%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${group.accent}`}>
              {group.icon}
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white leading-tight">{group.title}</h3>
              <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5">{group.subtitle}</p>
            </div>
          </div>
          <span className="rounded-full bg-black/5 dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600 dark:text-gray-300 shrink-0">
            {group.items.length}
          </span>
        </div>

        <ul className="flex flex-wrap gap-2">
          {group.items.map((skill) => {
            const visual = getSkillVisual(skill);
            const isSelected = selectedSkill === skill;
            return (
              <li key={skill}>
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => onSelectSkill(skill)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-medium border transition-all',
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900 dark:bg-sky-500/25 dark:text-white dark:border-sky-400/60 shadow-sm'
                      : 'bg-white text-gray-800 border-black/[0.08] hover:border-black/25 dark:bg-white/10 dark:text-white/90 dark:border-white/15 dark:hover:bg-white/15 dark:hover:border-white/30',
                  ].join(' ')}
                >
                  <span className={isSelected ? 'text-sky-300 dark:text-sky-300' : visual.colorClass}>{visual.icon}</span>
                  <span>{skill}</span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
}

export default function Skills({ skills }: { skills: string[] }) {
  const { ref } = useSectionInView('#skills');
  const prefersReducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'grouped' | 'all'>('grouped');
  const defaultSkill = useMemo(() => skills.find((s) => s.toLowerCase() === 'react') ?? skills[0] ?? 'React', [skills]);
  const [selectedSkill, setSelectedSkill] = useState<string>(defaultSkill);

  const groupedSkills = useMemo<SkillGroup[]>(() => {
    const buckets = new Map<string, string[]>();
    for (const rule of GROUP_RULES) buckets.set(rule.id, []);
    const other: string[] = [];

    for (const rawSkill of skills) {
      const skill = rawSkill.trim();
      if (!skill) continue;
      const lower = skill.toLowerCase();
      const matched = GROUP_RULES.find((rule) => rule.match(lower));
      if (matched) {
        buckets.get(matched.id)!.push(skill);
      } else {
        other.push(skill);
      }
    }

    const result: SkillGroup[] = GROUP_RULES.map((rule) => ({
      id: rule.id,
      title: rule.title,
      subtitle: rule.subtitle,
      accent: rule.accent,
      glowColor: rule.glowColor,
      icon: getGroupIcon(rule.id),
      items: buckets.get(rule.id) ?? [],
    })).filter((g) => g.items.length > 0);

    if (other.length > 0) {
      result.push({
        id: 'other',
        title: 'Additional Technologies',
        subtitle: 'Supporting libraries & workflows',
        accent: 'text-slate-700 dark:text-slate-300 bg-slate-500/10 ring-slate-500/20',
        glowColor: 'rgba(148, 163, 184, 0.14)',
        icon: <FiLayers className="w-4 h-4" aria-hidden="true" />,
        items: other,
      });
    }

    return result;
  }, [skills]);

  const activeSkill = skills.includes(selectedSkill) ? selectedSkill : defaultSkill;
  const activeVisual = getSkillVisual(activeSkill);
  const activeInsight = getSkillInsight(activeSkill);
  const marqueeSkills = useMemo(() => (skills.length > 0 ? [...skills, ...skills] : []), [skills]);

  return (
    <section ref={ref} id="skills" className="mb-24 w-full max-w-[60rem] scroll-mt-28 text-center pb-12 sm:pb-20 relative">
      <SectionHeading>Technical Skills</SectionHeading>

      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 -mt-4 mb-5 px-2">
        Click any technology pill below to inspect how I apply it in production systems.
      </p>

      {/* View Mode Switch */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setViewMode('grouped')}
          className={[
            'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
            viewMode === 'grouped'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950 shadow-sm'
              : 'bg-white/80 text-gray-700 hover:bg-white dark:bg-white/10 dark:text-gray-200 ring-1 ring-inset ring-black/10 dark:ring-white/15',
          ].join(' ')}
        >
          Categorized
        </button>
        <button
          type="button"
          onClick={() => setViewMode('all')}
          className={[
            'rounded-full px-3.5 py-1.5 text-xs font-medium transition',
            viewMode === 'all'
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950 shadow-sm'
              : 'bg-white/80 text-gray-700 hover:bg-white dark:bg-white/10 dark:text-gray-200 ring-1 ring-inset ring-black/10 dark:ring-white/15',
          ].join(' ')}
        >
          All ({skills.length})
        </button>
      </div>

      {/* Interactive Flowing Tech Ribbon */}
      {marqueeSkills.length > 0 && (
        <div
          className="relative overflow-hidden mb-6 py-1"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          }}
        >
          <div className="flex w-max gap-2.5 animate-skills-marquee">
            {marqueeSkills.map((skill, idx) => {
              const vis = getSkillVisual(skill);
              const isSelected = activeSkill === skill;
              return (
                <button
                  key={`${skill}-${idx}`}
                  type="button"
                  onClick={() => setSelectedSkill(skill)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition shrink-0',
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900 dark:bg-sky-500/25 dark:text-white dark:border-sky-400/50'
                      : 'bg-white/80 text-gray-700 border-black/[0.08] hover:bg-white dark:bg-white/[0.07] dark:text-white/90 dark:border-white/15 dark:hover:bg-white/15',
                  ].join(' ')}
                >
                  <span className={isSelected ? 'text-sky-300' : vis.colorClass}>{vis.icon}</span>
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === 'grouped' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {groupedSkills.map((group, idx) => {
            const isOddLastCard = groupedSkills.length % 2 === 1 && idx === groupedSkills.length - 1;
            return (
              <SpotlightSkillCard
                key={group.id}
                group={group}
                index={idx}
                spanFull={isOddLastCard}
                selectedSkill={activeSkill}
                onSelectSkill={setSelectedSkill}
                prefersReducedMotion={prefersReducedMotion}
              />
            );
          })}
        </div>
      ) : (
        <ul className="flex flex-wrap justify-center gap-2.5 text-sm sm:text-base mt-2">
          {skills.map((skill, index) => {
            const visual = getSkillVisual(skill);
            const isSelected = activeSkill === skill;
            return (
              <motion.li
                key={skill}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(0.02 * index, 0.3) }}
              >
                <motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.04 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => setSelectedSkill(skill)}
                  className={[
                    'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 border font-medium transition-all',
                    isSelected
                      ? 'bg-gray-900 text-white border-gray-900 dark:bg-sky-500/25 dark:text-white dark:border-sky-400/60 shadow-sm'
                      : 'bg-white text-gray-800 border-black/10 hover:border-black/25 dark:bg-white/10 dark:text-white/90 dark:border-white/15 dark:hover:bg-white/15 dark:hover:border-white/30',
                  ].join(' ')}
                >
                  <span className={isSelected ? 'text-sky-300' : visual.colorClass}>{visual.icon}</span>
                  <span>{skill}</span>
                </motion.button>
              </motion.li>
            );
          })}
        </ul>
      )}

      {/* Interactive Skill Production Insight Bar */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSkill}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="mt-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/90 dark:bg-white/[0.07] backdrop-blur-md p-4 sm:p-5 text-left shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black/5 dark:bg-white/10 ${activeVisual.colorClass}`}>
              {activeVisual.icon}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-base font-bold text-gray-950 dark:text-white">{activeSkill}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200 ring-1 ring-inset ring-sky-500/20 px-2.5 py-0.5 text-[11px] font-semibold">
                  <BsStars className="text-[10px]" />
                  {activeInsight.badge}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{activeInsight.detail}</p>
            </div>
          </div>

          {activeInsight.demoHref && (
            <Link
              href={activeInsight.demoHref}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-gray-900 text-white hover:bg-gray-800 dark:bg-white dark:text-gray-950 dark:hover:bg-gray-200 px-4 py-2 text-xs font-semibold transition"
            >
              {activeInsight.demoLabel}
              <BsArrowUpRight className="text-[11px]" />
            </Link>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
