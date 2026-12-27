import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-navy-900 text-white shadow-soft hover:bg-navy-800 active:scale-[0.99] disabled:bg-navy-300',
  teal:
    'bg-teal-600 text-white shadow-soft hover:bg-teal-700 active:scale-[0.99] disabled:bg-teal-300',
  secondary:
    'bg-teal-50 text-teal-800 border border-teal-200/80 hover:bg-teal-100 disabled:opacity-60',
  outline:
    'border border-navy-200 bg-white text-navy-800 hover:border-navy-400 hover:bg-navy-50/50 disabled:opacity-60',
  ghost: 'text-navy-700 hover:bg-navy-50 hover:text-navy-950 disabled:opacity-50',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.99] disabled:bg-rose-300',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-xs font-semibold rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-sm font-semibold rounded-full gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
