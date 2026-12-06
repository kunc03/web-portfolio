import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://mypkunc.vercel.app'),
  title: {
    default: 'Bagus Kuncoro Aziz | Frontend Software Engineer (React, Next.js, TypeScript, Vue/Nuxt)',
    template: '%s | Bagus Kuncoro Aziz',
  },
  description:
    'Frontend & Full-Stack Software Engineer with 2.5+ years of production experience building enterprise portals, RBAC security architectures, localized multilingual web apps, and AWS-hardened systems.',
  keywords: [
    'Bagus Kuncoro Aziz',
    'Frontend Software Engineer',
    'React',
    'Next.js',
    'TypeScript',
    'Vue.js',
    'Nuxt.js',
    'Enterprise UI',
    'RBAC',
    'Web Security',
    'AWS',
    'Localization i18n',
  ],
  openGraph: {
    title: 'Bagus Kuncoro Aziz | Frontend Software Engineer',
    description:
      'Production-focused Frontend Engineer specializing in React, Next.js, TypeScript, Vue/Nuxt, Enterprise UI, RBAC security, and AWS cloud hardening.',
    url: 'https://mypkunc.vercel.app',
    siteName: 'Bagus Kuncoro Aziz Portfolio',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="!scroll-smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.className} bg-transparent text-gray-950 relative dark:text-gray-50 dark:text-opacity-90 transition-all duration-300`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
