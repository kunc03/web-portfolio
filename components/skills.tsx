'use client';

import React, { useMemo, useState } from 'react';
import SectionHeading from './section-heading';
import { useSectionInView } from '@/lib/hooks';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  SiAmazonaws,
  SiAngular,
  SiBootstrap,
  SiChartdotjs,
  SiCss3,
  SiDeno,
  SiDocker,
  SiFigma,
  SiFirebase,
  SiFramer,
  SiGit,
  SiGithubactions,
  SiGooglemaps,
  SiGreensock,
  SiHtml5,
  SiJasmine,
  SiJavascript,
  SiJsonwebtokens,
  SiLaravel,
  SiMapbox,
  SiMui,
  SiMysql,
  SiNextdotjs,
  SiNginx,
  SiNuxtdotjs,
  SiPostgresql,
  SiPrisma,
  SiReact,
  SiReactivex,
  SiRedux,
  SiSocketdotio,
  SiStrapi,
  SiStripe,
  SiSupabase,
  SiSvelte,
  SiTailwindcss,
  SiThreedotjs,
  SiTypescript,
  SiVitest,
  SiVuedotjs,
  SiZod,
} from 'react-icons/si';
import { BsStars } from 'react-icons/bs';
import {
  FiBarChart2,
  FiCamera,
  FiCheckCircle,
  FiCode,
  FiCpu,
  FiDatabase,
  FiFileText,
  FiGitCommit,
  FiGlobe,
  FiLayers,
  FiLayout,
  FiLock,
  FiMapPin,
  FiShield,
  FiTerminal,
  FiWifi,
  FiZap,
} from 'react-icons/fi';

type SkillGroup = {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
  glowColor: string;
  icon: React.ReactNode;
  items: string[];
};

const UI_LIBRARY_REGEX =
  /\b(tailwind|shadcn|radix|material-ui|mui|angular material|primeng|primevue|nuxt ui|bootstrap|framer|gsap|three\.?js|r3f|figma)\b/;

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
    title: 'Frontend Frameworks & Core',
    subtitle: 'React, Next.js, Vue 3, Nuxt 3/4, Angular (v15–20), RxJS & TypeScript',
    accent: 'text-sky-700 dark:text-sky-300 bg-sky-500/10 ring-sky-500/20',
    glowColor: 'rgba(14, 165, 233, 0.14)',
    match: (s) =>
      !UI_LIBRARY_REGEX.test(s) &&
      /\b(react|next\.?js|vue|nuxt|angular|rxjs|typescript|javascript|svelte|html|css|scss)\b/.test(s),
  },
  {
    id: 'ui-design',
    title: 'UI Libraries, Styling & 3D Motion',
    subtitle: 'Design systems, component libraries, Figma handoff & motion UX',
    accent: 'text-violet-700 dark:text-violet-300 bg-violet-500/10 ring-violet-500/20',
    glowColor: 'rgba(139, 92, 246, 0.14)',
    match: (s) => UI_LIBRARY_REGEX.test(s),
  },
  {
    id: 'state-viz',
    title: 'State, Validation & Data Visualization',
    subtitle: 'State stores, schema validation, charts, maps & Excel/PDF exports',
    accent: 'text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 ring-indigo-500/20',
    glowColor: 'rgba(99, 102, 241, 0.14)',
    match: (s) =>
      /\b(redux|zustand|pinia|zod|yup|highcharts|apexcharts|chart\.js|mapplic|mapbox|google maps|swiper|exceljs|xlsx|jspdf|html2canvas)\b/.test(
        s
      ),
  },
  {
    id: 'backend-cloud',
    title: 'Backend, Database & Cloud BaaS',
    subtitle: 'Laravel, Deno + Hono, PostgreSQL, MySQL, Supabase, Firebase & AWS',
    accent: 'text-amber-700 dark:text-amber-300 bg-amber-500/10 ring-amber-500/20',
    glowColor: 'rgba(245, 158, 11, 0.14)',
    match: (s) =>
      /\b(laravel|deno|hono|postgresql?|mysql|supabase|firebase|prisma|strapi|aws|ec2|iam|ses|cloudwatch|cloudtrail)\b/.test(
        s
      ),
  },
  {
    id: 'security-integrations',
    title: 'Security & Integrations',
    subtitle: 'RBAC, JWT/OAuth2, AES/RSA encryption, Stripe, WebSockets, NFC, OCR & i18n',
    accent: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 ring-emerald-500/20',
    glowColor: 'rgba(16, 185, 129, 0.14)',
    match: (s) =>
      /\b(rbac|security|jwt|oauth2|aes|rsa|encryption|stripe|websocket|socket\.io|pusher|echo|nfc|ocr|paddlejs|tesseract|qr|barcode|zxing|chime|i18n|internationalization)\b/.test(
        s
      ),
  },
  {
    id: 'testing-devops',
    title: 'Testing, Performance & DevOps',
    subtitle: 'Vitest, Jasmine/Karma, PWA/IndexedDB caching, SSR/SEO, Docker & Nginx CSP',
    accent: 'text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 ring-cyan-500/20',
    glowColor: 'rgba(6, 182, 212, 0.14)',
    match: (s) =>
      /\b(vitest|jasmine|karma|service worker|pwa|indexeddb|caching|ssr|seo|devtools|docker|frankenphp|nginx|git|github actions|husky|accessibility|responsive)\b/.test(
        s
      ),
  },
];

function getGroupIcon(id: string) {
  const cls = 'w-4 h-4';
  if (id === 'frontend') return <FiCode className={cls} aria-hidden="true" />;
  if (id === 'ui-design') return <FiLayout className={cls} aria-hidden="true" />;
  if (id === 'state-viz') return <FiBarChart2 className={cls} aria-hidden="true" />;
  if (id === 'backend-cloud') return <FiDatabase className={cls} aria-hidden="true" />;
  if (id === 'security-integrations') return <FiShield className={cls} aria-hidden="true" />;
  return <FiTerminal className={cls} aria-hidden="true" />;
}

function getSkillVisual(skillName: string): { icon: React.ReactNode; colorClass: string } {
  const s = skillName.toLowerCase();
  const cls = 'w-3.5 h-3.5 shrink-0';

  if (s.includes('bootstrap')) return { icon: <SiBootstrap className={cls} aria-hidden="true" />, colorClass: 'text-violet-600 dark:text-violet-400' };
  if (s.includes('material-ui') || s.includes('angular material') || s.includes('mui')) {
    return { icon: <SiMui className={cls} aria-hidden="true" />, colorClass: s.includes('angular') ? 'text-rose-500' : 'text-blue-500' };
  }
  if (s.includes('primeng') || s.includes('primevue')) {
    return { icon: <FiLayout className={cls} aria-hidden="true" />, colorClass: s.includes('ng') ? 'text-rose-500' : 'text-emerald-500' };
  }
  if (s.includes('shadcn')) return { icon: <FiLayout className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('nuxt ui')) return { icon: <SiNuxtdotjs className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('rxjs')) return { icon: <SiReactivex className={cls} aria-hidden="true" />, colorClass: 'text-pink-600 dark:text-pink-400' };
  if (s.includes('react')) return { icon: <SiReact className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('next')) return { icon: <SiNextdotjs className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('typescript')) return { icon: <SiTypescript className={cls} aria-hidden="true" />, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (s.includes('javascript')) return { icon: <SiJavascript className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('vue')) return { icon: <SiVuedotjs className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('nuxt')) return { icon: <SiNuxtdotjs className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('angular')) return { icon: <SiAngular className={cls} aria-hidden="true" />, colorClass: 'text-rose-600 dark:text-rose-400' };
  if (s.includes('svelte')) return { icon: <SiSvelte className={cls} aria-hidden="true" />, colorClass: 'text-orange-500' };
  if (s.includes('html')) return { icon: <SiHtml5 className={cls} aria-hidden="true" />, colorClass: 'text-orange-600 dark:text-orange-400' };
  if (s.includes('css')) return { icon: <SiCss3 className={cls} aria-hidden="true" />, colorClass: 'text-blue-500' };
  if (s.includes('tailwind')) return { icon: <SiTailwindcss className={cls} aria-hidden="true" />, colorClass: 'text-cyan-500' };
  if (s.includes('framer')) return { icon: <SiFramer className={cls} aria-hidden="true" />, colorClass: 'text-pink-500' };
  if (s.includes('gsap')) return { icon: <SiGreensock className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('three')) return { icon: <SiThreedotjs className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('figma')) return { icon: <SiFigma className={cls} aria-hidden="true" />, colorClass: 'text-fuchsia-500' };
  if (s.includes('redux')) return { icon: <SiRedux className={cls} aria-hidden="true" />, colorClass: 'text-purple-500' };
  if (s.includes('zod')) return { icon: <SiZod className={cls} aria-hidden="true" />, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (s.includes('yup')) return { icon: <FiCheckCircle className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('chart.js')) return { icon: <SiChartdotjs className={cls} aria-hidden="true" />, colorClass: 'text-rose-500' };
  if (s.includes('highcharts') || s.includes('apexcharts')) {
    return { icon: <FiBarChart2 className={cls} aria-hidden="true" />, colorClass: s.includes('apex') ? 'text-sky-500' : 'text-indigo-500' };
  }
  if (s.includes('mapbox')) return { icon: <SiMapbox className={cls} aria-hidden="true" />, colorClass: 'text-sky-600 dark:text-sky-400' };
  if (s.includes('google maps')) return { icon: <SiGooglemaps className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('mapplic')) return { icon: <FiMapPin className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('excel') || s.includes('xlsx') || s.includes('jspdf')) {
    return { icon: <FiFileText className={cls} aria-hidden="true" />, colorClass: s.includes('excel') ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500' };
  }
  if (s.includes('prisma')) return { icon: <SiPrisma className={cls} aria-hidden="true" />, colorClass: 'text-teal-600 dark:text-teal-300' };
  if (s.includes('strapi')) return { icon: <SiStrapi className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('supabase')) return { icon: <SiSupabase className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('postgres')) return { icon: <SiPostgresql className={cls} aria-hidden="true" />, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (s.includes('mysql')) return { icon: <SiMysql className={cls} aria-hidden="true" />, colorClass: 'text-sky-600 dark:text-sky-400' };
  if (s.includes('deno')) return { icon: <SiDeno className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('firebase')) return { icon: <SiFirebase className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('laravel')) return { icon: <SiLaravel className={cls} aria-hidden="true" />, colorClass: 'text-red-500' };
  if (s.includes('aws')) return { icon: <SiAmazonaws className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  if (s.includes('jwt') || s.includes('oauth')) return { icon: <SiJsonwebtokens className={cls} aria-hidden="true" />, colorClass: 'text-pink-500' };
  if (s.includes('aes') || s.includes('rsa') || s.includes('encryption')) return { icon: <FiLock className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('stripe')) return { icon: <SiStripe className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('websocket') || s.includes('socket.io')) return { icon: <SiSocketdotio className={cls} aria-hidden="true" />, colorClass: 'text-gray-900 dark:text-white' };
  if (s.includes('nfc')) return { icon: <FiWifi className={cls} aria-hidden="true" />, colorClass: 'text-cyan-500' };
  if (s.includes('ocr') || s.includes('paddlejs') || s.includes('tesseract')) return { icon: <FiCpu className={cls} aria-hidden="true" />, colorClass: 'text-violet-500' };
  if (s.includes('qr') || s.includes('barcode') || s.includes('zxing')) return { icon: <FiCamera className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('docker')) return { icon: <SiDocker className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  if (s.includes('nginx')) return { icon: <SiNginx className={cls} aria-hidden="true" />, colorClass: 'text-emerald-600 dark:text-emerald-400' };
  if (s.includes('github actions')) return { icon: <SiGithubactions className={cls} aria-hidden="true" />, colorClass: 'text-blue-500' };
  if (s.includes('husky')) return { icon: <FiGitCommit className={cls} aria-hidden="true" />, colorClass: 'text-amber-600 dark:text-amber-400' };
  if (s === 'git' || s.includes('git')) return { icon: <SiGit className={cls} aria-hidden="true" />, colorClass: 'text-orange-600 dark:text-orange-400' };
  if (s.includes('vitest')) return { icon: <SiVitest className={cls} aria-hidden="true" />, colorClass: 'text-lime-600 dark:text-lime-400' };
  if (s.includes('jasmine') || s.includes('karma')) return { icon: <SiJasmine className={cls} aria-hidden="true" />, colorClass: 'text-purple-600 dark:text-purple-400' };
  if (s.includes('rbac') || s.includes('security')) return { icon: <FiShield className={cls} aria-hidden="true" />, colorClass: 'text-emerald-500' };
  if (s.includes('i18n') || s.includes('internationalization') || s.includes('ssr') || s.includes('seo')) {
    return { icon: <FiGlobe className={cls} aria-hidden="true" />, colorClass: 'text-sky-500' };
  }
  if (s.includes('service worker') || s.includes('pwa') || s.includes('indexeddb')) {
    return { icon: <FiZap className={cls} aria-hidden="true" />, colorClass: 'text-amber-500' };
  }
  if (s.includes('devtools')) return { icon: <FiTerminal className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  if (s.includes('zustand') || s.includes('pinia')) {
    return { icon: <FiDatabase className={cls} aria-hidden="true" />, colorClass: 'text-indigo-500' };
  }
  return { icon: <FiLayers className={cls} aria-hidden="true" />, colorClass: 'text-slate-500 dark:text-slate-300' };
}

function getSkillInsight(skillName: string): { badge: string; detail: string } {
  const s = skillName.toLowerCase();

  if (s.includes('angular material')) {
    return {
      badge: 'Enterprise Angular UI',
      detail: 'Built accessible dialogs, multi-step financial claim tables, and form controls across 4 enterprise pension administration portals.',
    };
  }
  if (s.includes('bootstrap')) {
    return {
      badge: 'Enterprise Grid & Forms',
      detail: 'Maintained and modernized complex enterprise portal layouts using Bootstrap 5 / ng-bootstrap and React-Bootstrap.',
    };
  }
  if (s.includes('rxjs')) {
    return {
      badge: 'Reactive Streams & Token Refresh',
      detail: 'Engineered reactive state and HTTP pipelines using BehaviorSubject, shareReplay(1) response caching, and switchMap automatic JWT token refresh.',
    };
  }
  if (s.includes('nuxt ui')) {
    return {
      badge: 'Nuxt 4 Component System',
      detail: 'Built real-time venue scoring consoles, live public leaderboards, and mobile-first PWA views with Nuxt UI 4 and Tailwind CSS 4.',
    };
  }
  if (s.includes('react')) {
    return {
      badge: 'Enterprise Portals & Interactive UI',
      detail: 'Built and maintained large-scale certification/OCR exam portals (Redux + MUI), QR tax-refund apps, and production Next.js retail platforms.',
    };
  }
  if (s.includes('next')) {
    return {
      badge: 'SSR, App Router & Full-Stack',
      detail: 'Shipped production retail & lifestyle portals (Mapplic + Strapi), multi-step tax-refund flows, PostgreSQL CMS APIs, and Open Graph pipelines.',
    };
  }
  if (s.includes('typescript')) {
    return {
      badge: 'Type-Safe Architecture',
      detail: 'Enforced strict typed contracts across API payloads, RBAC permission matrices, Zod schemas, and multi-framework enterprise frontends.',
    };
  }
  if (s.includes('javascript')) {
    return {
      badge: 'ES6+ & Browser APIs',
      detail: 'Engineered async browser workflows including Web NFC check-in, Service Workers, IndexedDB persistence, and client-side PDF/Excel generation.',
    };
  }
  if (s.includes('html') || s.includes('css')) {
    return {
      badge: 'Semantic & Responsive UI',
      detail: 'Crafted accessible HTML5 semantics and maintainable CSS3 / SCSS styling with responsive cross-device breakpoints and mobile WebView support.',
    };
  }
  if (s.includes('tailwind')) {
    return {
      badge: 'Responsive Design Systems (v3/v4)',
      detail: 'Translated Figma UI specs into responsive, accessible dark/light component libraries across React, Next.js, and Nuxt applications.',
    };
  }
  if (s.includes('figma')) {
    return {
      badge: 'Design Handoff & Slicing',
      detail: 'Collaborated closely with UI/UX designers in Figma—inspecting tokens, spacing, and responsive breakpoints for pixel-accurate UI slicing.',
    };
  }
  if (s.includes('vue') && !s.includes('prime')) {
    return {
      badge: '10+ Production Applications',
      detail: 'Primary frontend developer across 5-language B2B2C e-commerce (570+ commits), 7+ Japanese campaign portals (1,400+ commits), and risk dashboards.',
    };
  }
  if (s.includes('nuxt')) {
    return {
      badge: 'Nuxt 3 & 4 Production Systems',
      detail: 'Architected high-traffic Nuxt 3/4 apps with Pinia, multilingual i18n, Stripe Elements checkout, Firestore PWA sync, and Vitest E2E testing.',
    };
  }
  if (s.includes('angular')) {
    return {
      badge: 'Angular 15–20 Enterprise Portals',
      detail: 'Shipped features across 4 enterprise pension portals (835+ module files) with CLI, route guards/resolvers, encrypted interceptors, Reactive Forms, and v15 → v20 upgrades.',
    };
  }
  if (s.includes('gsap')) {
    return {
      badge: 'Timeline Motion & Micro-Interactions',
      detail: 'Built smooth choreographed UI sequences and interactive transitions for QR tax-refund flows and marketing web experiences.',
    };
  }
  if (s.includes('three')) {
    return {
      badge: 'Interactive 3D WebGL (R3F)',
      detail: 'Integrated Three.js and React Three Fiber scenes with reduced-motion fallbacks for interactive portfolio experiences.',
    };
  }
  if (s.includes('framer')) {
    return {
      badge: 'Accessible Motion UX',
      detail: 'Crafted tactile UI transitions, modal states, and reduced-motion-safe interactions for modern web apps.',
    };
  }
  if (s.includes('primeng') || s.includes('primevue')) {
    return {
      badge: 'Data-Dense Enterprise UI',
      detail: 'Delivered filterable financial/pension tables, multi-portal workflows, and administrative consoles using PrimeNG and PrimeVue.',
    };
  }
  if (s.includes('shadcn') || s.includes('material-ui')) {
    return {
      badge: 'Enterprise Component Libraries',
      detail: 'Accelerated accessible dialogs, Chrome-tabbed admin consoles, and retail/exam portals with Shadcn UI / Radix and Material-UI.',
    };
  }
  if (s.includes('zustand') || s.includes('pinia') || s.includes('redux')) {
    return {
      badge: 'Predictable Client State',
      detail: 'Managed multi-step workflows, Chrome-tabbed admin consoles, exam timers, and optimistic UI updates across enterprise apps.',
    };
  }
  if (s.includes('zod') || s.includes('yup')) {
    return {
      badge: 'Runtime Schema Validation',
      detail: 'Validated complex multi-step forms, financial claims, QR/OCR inputs, and API boundaries to prevent malformed client submissions.',
    };
  }
  if (s.includes('highcharts') || s.includes('apexcharts') || s.includes('chart.js')) {
    return {
      badge: 'Financial & Risk Data Visualization',
      detail: 'Built interactive investment risk charts, pension analytics dashboards, and certification reporting views using Highcharts, ApexCharts, and Chart.js.',
    };
  }
  if (s.includes('mapbox') || s.includes('google maps')) {
    return {
      badge: 'Geospatial & Event Mapping',
      detail: 'Implemented interactive Mapbox GL event maps for Japanese gamification campaigns and Google Maps location pickers for recruitment portals.',
    };
  }
  if (s.includes('mapplic')) {
    return {
      badge: 'Interactive Spatial Mapping',
      detail: 'Implemented category-filtered Mapplic floorplan navigation (/map?category=...) synced with Strapi CMS across commercial retail destinations.',
    };
  }
  if (s.includes('excel') || s.includes('xlsx') || s.includes('jspdf')) {
    return {
      badge: 'Financial & Tab-Synced Exports',
      detail: 'Generated multi-sheet financial Excel reports (ExcelJS / XLSX) and client-side PDF statements (jsPDF / html2canvas) for pension, risk, and exam portals.',
    };
  }
  if (s.includes('laravel')) {
    return {
      badge: '850+ Backend Commits & APIs',
      detail: 'Contributed 850+ backend commits for gamification campaigns and pension workflows, signed 100k+ row streaming CSV exports, and zero-data-loss CVE patching.',
    };
  }
  if (s.includes('deno') || s.includes('hono')) {
    return {
      badge: 'Edge & API Services',
      detail: 'Built and integrated Deno + Hono backend endpoints powering cross-border recruitment portals and QR-agent subscription workflows.',
    };
  }
  if (s.includes('postgres')) {
    return {
      badge: 'Relational Schema, RLS & RPCs',
      detail: 'Designed PostgreSQL tables, Supabase Row-Level Security (RLS) policies, JST delivery cutoff RPCs, and custom Next.js Admin CMS persistence.',
    };
  }
  if (s.includes('mysql')) {
    return {
      badge: 'Production Relational Data',
      detail: 'Worked with MySQL-backed Laravel production databases across high-volume Japanese gamification campaigns and enterprise portals.',
    };
  }
  if (s.includes('strapi')) {
    return {
      badge: 'Headless CMS Architecture',
      detail: 'Integrated Strapi headless CMS APIs with Next.js for dynamic tenant directories, facility guides, events, and interactive map pins.',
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
  if (s.includes('jwt') || s.includes('oauth')) {
    return {
      badge: 'Token Auth & Route Guards',
      detail: 'Implemented JWT & OAuth2 authentication flows, Angular route guards/resolvers, and automatic token refresh without dropping concurrent requests.',
    };
  }
  if (s.includes('aes') || s.includes('rsa') || s.includes('encryption')) {
    return {
      badge: 'Hybrid Payload Encryption',
      detail: 'Implemented hybrid AES/RSA HTTP request encryption interceptors to protect sensitive pension and financial claim payloads in transit.',
    };
  }
  if (s.includes('stripe')) {
    return {
      badge: 'Checkout & Subscription Lifecycles',
      detail: 'Integrated Stripe Elements checkout, tax calculation, shipping bundles, and mid-cycle subscription cancellation for Japanese B2B2C commerce.',
    };
  }
  if (s.includes('websocket') || s.includes('socket.io')) {
    return {
      badge: 'Real-Time Sync & Dashboards',
      detail: 'Delivered server-time online exam countdown sync via Socket.io and real-time campaign monitoring dashboards via Laravel Echo and Pusher.',
    };
  }
  if (s.includes('nfc')) {
    return {
      badge: 'Hardware Browser Check-In',
      detail: 'Implemented Web NFC card check-in directly in the browser for real-time venue table sessions and automated scoring.',
    };
  }
  if (s.includes('ocr') || s.includes('paddlejs') || s.includes('tesseract')) {
    return {
      badge: 'Client-Side ID Verification',
      detail: 'Improved fuzzy KTP/NIK OCR validation workflows using PaddleJS OCR and Tesseract.js for enterprise certification portals.',
    };
  }
  if (s.includes('qr') || s.includes('barcode') || s.includes('zxing')) {
    return {
      badge: 'Camera Receipt & Agent Scanning',
      detail: 'Built browser camera QR/barcode scanning with @zxing/browser for tourist tax-refund claims and QR-agent product workflows.',
    };
  }
  if (s.includes('rbac') || s.includes('security')) {
    return {
      badge: 'Defense-in-Depth Access Control',
      detail: 'Built 27-permission RBAC matrices, httpOnly HMAC-SHA256 sessions, Nginx execution hardening, and secret rotation plans.',
    };
  }
  if (s.includes('vitest')) {
    return {
      badge: 'Automated Unit & E2E Testing',
      detail: 'Authored automated Vitest unit and E2E test suites protecting checkout flows, billing lifecycles, and agent workflows.',
    };
  }
  if (s.includes('jasmine') || s.includes('karma')) {
    return {
      badge: 'Angular Unit Testing',
      detail: 'Wrote and maintained Jasmine & Karma unit test suites validating reactive RxJS services, guards, and enterprise financial workflows.',
    };
  }
  if (s.includes('i18n') || s.includes('internationalization')) {
    return {
      badge: '5–6 Locale Localization',
      detail: 'Delivered multi-language experiences (EN, JA, ID, KO, ZH) with locale-aware date/number formatting and timezone RPCs.',
    };
  }
  if (s.includes('service worker') || s.includes('indexeddb') || s.includes('pwa')) {
    return {
      badge: 'Offline Resilience & Caching',
      detail: 'Configured Service Worker asset caching and IndexedDB multi-tab persistence for fast repeat loads on mobile browsers.',
    };
  }
  if (s.includes('ssr') || s.includes('seo')) {
    return {
      badge: 'Server Rendering & Technical SEO',
      detail: 'Implemented SSR/App Router metadata, structured JSON-LD, sitemap/robots, and Open Graph pipelines for discoverable web apps.',
    };
  }
  if (s.includes('docker')) {
    return {
      badge: 'Containers & Zero-Data-Loss Patching',
      detail: 'Operated Docker / FrankenPHP production containers and executed zero-data-loss CVE image swaps across 9 live services (~30–40s rolling swap).',
    };
  }
  if (s.includes('nginx')) {
    return {
      badge: 'CSP & Execution Hardening',
      detail: 'Configured Nginx Content Security Policy (CSP) hardening and /storage script-execution blocks across containerized enterprise deployments.',
    };
  }
  if (s.includes('github actions')) {
    return {
      badge: 'CI/CD Automation',
      detail: 'Automated build, test, and deployment verification pipelines with GitHub Actions across production frontend and full-stack repositories.',
    };
  }
  if (s.includes('husky')) {
    return {
      badge: 'Pre-Commit Quality Gates',
      detail: 'Enforced automated linting, type-checks, and formatting hooks before commits to keep multi-contributor codebases clean.',
    };
  }
  if (s.includes('devtools')) {
    return {
      badge: 'Profiling & Network Debugging',
      detail: 'Diagnosed Core Web Vitals, Service Worker cache hits, memory usage, and API concurrency edge cases using Chrome DevTools.',
    };
  }
  if (s.includes('git')) {
    return {
      badge: 'Version Control & Supply-Chain Audit',
      detail: 'Shipped thousands of production commits and audited 113k+ commits across 74 org repositories for security compliance.',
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
          <div
            className="flex w-max gap-2.5 animate-skills-marquee"
            style={{ animationDuration: `${Math.max(32, Math.round(skills.length * 0.85))}s` }}
          >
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
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
