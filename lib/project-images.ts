import type { StaticImageData } from 'next/image';
import kopiq from '@/public/kopiQ.png';
import jprefund from '@/public/jprefund.png';
import manrisk from '@/public/manrisk.png';
import dclinic from '@/public/dclinic.png';
import rentCar from '@/public/rentCar.png';
import shopper from '@/public/shopper.png';
import gachaEndoji from '@/public/gacha-endoji.png';
import gachaRogaining from '@/public/rogaining.png';
import aichiGurutto from '@/public/aichi-gurutto.png';
import store from '@/public/store.png';

export const PROJECT_IMAGE_KEYS = [
  'aichiGurutto',
  'gachaRogaining',
  'gachaEndoji',
  'manrisk',
  'dclinic',
  'jprefund',
  'store',
  'shopper',
  'rentCar',
  'kopiq',
] as const;

export type ProjectImageKey = (typeof PROJECT_IMAGE_KEYS)[number];

const PROJECT_IMAGES: Record<ProjectImageKey, StaticImageData> = {
  aichiGurutto,
  gachaRogaining,
  gachaEndoji,
  manrisk,
  dclinic,
  jprefund,
  store,
  shopper,
  rentCar,
  kopiq,
};

export function isExternalImageUrl(imageKey: string): boolean {
  return (
    imageKey.startsWith('https://') ||
    imageKey.startsWith('http://') ||
    imageKey.startsWith('/api/') ||
    (imageKey.startsWith('/') && !imageKey.startsWith('//'))
  );
}

export function resolveProjectImage(imageKey: string): StaticImageData | null {
  if (!imageKey || imageKey === 'none') {
    return null;
  }
  if (isExternalImageUrl(imageKey)) {
    return { src: imageKey, width: 1280, height: 800, blurDataURL: undefined } as unknown as StaticImageData;
  }
  return PROJECT_IMAGES[(imageKey as ProjectImageKey) in PROJECT_IMAGES ? (imageKey as ProjectImageKey) : 'kopiq'];
}

export function resolveProjectPreviewSrc(imageKey: string): string | null {
  if (!imageKey || imageKey === 'none') return null;
  if (isExternalImageUrl(imageKey)) return imageKey;
  const map: Record<ProjectImageKey, string> = {
    aichiGurutto: '/aichi-gurutto.png',
    gachaRogaining: '/rogaining.png',
    gachaEndoji: '/gacha-endoji.png',
    manrisk: '/manrisk.png',
    dclinic: '/dclinic.png',
    jprefund: '/jprefund.png',
    store: '/store.png',
    shopper: '/shopper.png',
    rentCar: '/rentCar.png',
    kopiq: '/kopiQ.png',
  };
  return map[(imageKey as ProjectImageKey) in map ? (imageKey as ProjectImageKey) : 'kopiq'];
}
