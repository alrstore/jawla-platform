/** زر موحّد بهوية جولة. */
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

const styles: Record<Variant, string> = {
  primary: 'bg-brand-gradient text-white hover:opacity-90 shadow-lg shadow-brand-blue/30',
  outline:
    'border-2 border-brand-blue text-brand-blue2 hover:bg-brand-blue/10',
  ghost: 'text-muted hover:text-white hover:bg-white/10',
};

export default function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-5 py-3 font-display text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
