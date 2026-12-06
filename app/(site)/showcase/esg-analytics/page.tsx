import type { Metadata } from 'next';
import EsgAnalyticsDemo from '@/components/esg-analytics-demo';

export const metadata: Metadata = {
  title: 'Enterprise ESG & RBAC Registry Console (React 19 Case Study)',
  description:
    'Interactive React 19 & TypeScript engineering showcase featuring 3-tier RBAC, TTL client caching, optimistic concurrency locks, 4-locale i18n, and formula-safe CSV export.',
};

export default function EsgShowcasePage() {
  return <EsgAnalyticsDemo />;
}
