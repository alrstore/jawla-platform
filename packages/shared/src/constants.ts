/** ثوابت عامة لمنصة جولة. */
import type { PlanId } from './types';

export interface Plan {
  id: PlanId;
  name: string;
  priceUsd: number;
  priceLabel: string;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'المجانية',
    priceUsd: 0,
    priceLabel: '$0 دائماً',
    features: ['30 دقيقة لعب يومياً', 'جهاز واحد', 'ألعاب البث فقط'],
  },
  {
    id: 'basic',
    name: 'الأساسية',
    priceUsd: 9.99,
    priceLabel: '$9.99 / شهر',
    features: [
      'وقت لعب بلا حدود',
      'منصة بث واحدة من اختيارك',
      'تحدي الستريمرز',
      'تحكم المشرفين',
    ],
  },
  {
    id: 'full',
    name: 'الكاملة',
    priceUsd: 14.99,
    priceLabel: '$14.99 / شهر',
    features: [
      'جهازان',
      'ألعاب البث + أدوات البث الكاملة',
      'كل المنصات',
      'اتصال بأكثر من منصة معاً',
      'شهر مجاني من ألعاب التجمعات',
    ],
  },
];

/** أقسام لوحة التحكم — تظهر بالشريط الجانبي. */
export const DASHBOARD_SECTIONS = [
  { id: 'overview', name: 'نظرة عامة', icon: 'grid' },
  { id: 'profile', name: 'الملف الشخصي', icon: 'user' },
  { id: 'bag', name: 'حقيبتي', icon: 'bag' },
  { id: 'games', name: 'ألعاب البث', icon: 'play' },
  { id: 'matchmaking', name: 'تحدي الستريمرز', icon: 'swords' },
  { id: 'moderators', name: 'المشرفون', icon: 'shield' },
  { id: 'overlay', name: 'الأوفرلاي', icon: 'layers' },
  { id: 'miniapps', name: 'تطبيقات مصغرة', icon: 'apps' },
  { id: 'gatherings', name: 'ألعاب التجمعات', icon: 'users' },
  { id: 'encyclopedia', name: 'الموسوعة', icon: 'book' },
  { id: 'wallet', name: 'محفظتي', icon: 'wallet' },
  { id: 'rewards', name: 'مكافآت الشركاء', icon: 'gift' },
  { id: 'settings', name: 'الإعدادات', icon: 'gear' },
  { id: 'support', name: 'الدعم', icon: 'chat' },
] as const;

export type DashboardSectionId =
  (typeof DASHBOARD_SECTIONS)[number]['id'];

/** عدد XP اللازم للانتقال للمستوى التالي. */
export const XP_PER_LEVEL = 1000;
