/** شعار جولة — زر تشغيل داخل فقاعة شات، مرسوم بالكود (SVG).
 *  الألوان من theme.json؛ لا صور خارجية. */
import { BRAND_NAME_AR, BRAND_NAME_EN } from '../theme';

interface LogoProps {
  size?: number;
  showName?: boolean;
}

export default function Logo({ size = 44, showName = true }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5" dir="rtl">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label="شعار جولة"
      >
        <defs>
          <linearGradient id="jawla-logo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0077FF" />
            <stop offset="1" stopColor="#00B7FF" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="52" height="52" rx="14" fill="url(#jawla-logo-g)" />
        <path d="M24 20v24l20-12-20-12z" fill="#fff" />
        <path d="M44 50l10-10-4 12z" fill="url(#jawla-logo-g)" />
      </svg>
      {showName && (
        <span className="leading-none">
          <span className="block font-display text-2xl font-black text-white">
            {BRAND_NAME_AR}
          </span>
          <span className="font-latin mt-0.5 block text-[10px] font-black tracking-[0.3em] text-brand-blue2">
            {BRAND_NAME_EN}
          </span>
        </span>
      )}
    </span>
  );
}
