import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { SEO_CONFIG, getSiteUrl } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#070b14' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SEO_CONFIG.siteTitleDefault,
    template: SEO_CONFIG.siteTitleTemplate,
  },
  description: SEO_CONFIG.description,
  applicationName: SEO_CONFIG.siteName,
  authors: [{ name: SEO_CONFIG.personName, url: 'https://github.com/kunc03' }],
  creator: SEO_CONFIG.personName,
  publisher: SEO_CONFIG.personName,
  category: 'technology',
  keywords: [...SEO_CONFIG.keywords],
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['id_ID'],
    url: '/',
    siteName: SEO_CONFIG.siteName,
    title: SEO_CONFIG.ogTitle,
    description: SEO_CONFIG.description,
    images: [
      {
        url: SEO_CONFIG.ogImagePath,
        width: SEO_CONFIG.ogImageWidth,
        height: SEO_CONFIG.ogImageHeight,
        type: 'image/png',
        alt: SEO_CONFIG.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SEO_CONFIG.ogTitle,
    description: SEO_CONFIG.description,
    images: [
      {
        url: SEO_CONFIG.ogImagePath,
        alt: SEO_CONFIG.ogImageAlt,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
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
