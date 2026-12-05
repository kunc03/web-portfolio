import type { ExperienceEntryType } from '@/lib/experiences';
import type { IconType } from 'react-icons';
import {
  FiAward,
  FiBookOpen,
  FiBox,
  FiBriefcase,
  FiCode,
  FiCpu,
  FiGlobe,
  FiGrid,
  FiHeart,
  FiLayers,
  FiShield,
  FiShoppingBag,
  FiStar,
  FiTerminal,
  FiTrendingUp,
  FiZap,
} from 'react-icons/fi';

export const EXPERIENCE_ICON_OPTIONS = [
  { value: 'pi pi-briefcase', label: 'Briefcase' },
  { value: 'pi pi-code', label: 'Code' },
  { value: 'pi pi-book', label: 'Book / Academic' },
  { value: 'pi pi-sparkles', label: 'Featured' },
  { value: 'pi pi-shopping-cart', label: 'E-Commerce' },
  { value: 'pi pi-bolt', label: 'Real-Time / NFC' },
  { value: 'pi pi-globe', label: 'Global / Web' },
  { value: 'pi pi-shield', label: 'Security / Enterprise' },
  { value: 'pi pi-qrcode', label: 'QR / Scan' },
  { value: 'pi pi-chart-line', label: 'Analytics' },
  { value: 'pi pi-heart', label: 'Healthcare' },
  { value: 'pi pi-box', label: '3D / Product' },
] as const;

const ICON_MAP: Record<string, IconType> = {
  'pi pi-briefcase': FiBriefcase,
  briefcase: FiBriefcase,
  'pi pi-code': FiCode,
  code: FiCode,
  'pi pi-book': FiBookOpen,
  book: FiBookOpen,
  'pi pi-sparkles': FiStar,
  sparkles: FiStar,
  star: FiStar,
  'pi pi-shopping-cart': FiShoppingBag,
  'shopping-cart': FiShoppingBag,
  cart: FiShoppingBag,
  'pi pi-bolt': FiZap,
  bolt: FiZap,
  zap: FiZap,
  'pi pi-globe': FiGlobe,
  globe: FiGlobe,
  'pi pi-shield': FiShield,
  shield: FiShield,
  'pi pi-qrcode': FiGrid,
  qrcode: FiGrid,
  grid: FiGrid,
  'pi pi-chart-line': FiTrendingUp,
  'chart-line': FiTrendingUp,
  chart: FiTrendingUp,
  'pi pi-heart': FiHeart,
  heart: FiHeart,
  'pi pi-box': FiBox,
  box: FiBox,
  layers: FiLayers,
  award: FiAward,
  terminal: FiTerminal,
  cpu: FiCpu,
};

/**
 * Resolves stored icon identifiers (including legacy PrimeIcons strings) into crisp Feather icons
 * so the site doesn't need to bundle PrimeReact/PrimeIcons CSS.
 */
export default function ExperienceIcon({
  icon,
  entryType = 'work',
  className = 'w-4 h-4',
}: {
  icon?: string;
  entryType?: ExperienceEntryType;
  className?: string;
}) {
  const key = (icon ?? '').trim().toLowerCase();
  const Fallback = entryType === 'project' ? FiLayers : FiBriefcase;
  const Icon = ICON_MAP[key] ?? Fallback;
  return <Icon className={className} aria-hidden="true" />;
}
