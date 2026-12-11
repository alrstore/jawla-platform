/** الهوية المركزية — تُقرأ من theme.json (الملف الوحيد الذي يُعدَّل
 *  عند تغيير الاسم أو الألوان أو الخطوط). */
import themeJson from '../theme.json';

export const theme = themeJson;

export const BRAND_NAME_AR = themeJson.brand.nameAr;
export const BRAND_NAME_EN = themeJson.brand.nameEn;
export const BRAND_TAGLINE = themeJson.brand.tagline;

export const COLORS = themeJson.colors;
export const BLUE_VARIANTS = themeJson.blueVariants;
export const DEFAULT_BLUE_VARIANT =
  themeJson.blueVariants.find((v) => v.default) ?? themeJson.blueVariants[0];

/** التدرج الكهربائي الافتراضي كسلسلة CSS. */
export function brandGradient(from?: string, to?: string): string {
  const f = from ?? COLORS.blue;
  const t = to ?? COLORS.blue2;
  return `linear-gradient(135deg, ${f}, ${t})`;
}
