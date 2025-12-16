import { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost';
};

export default function Button({ variant = 'primary', className = '', ...rest }: Props) {
  const base = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
  const styles = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus-visible:outline-primary-600',
    outline: 'border border-neutral-300 text-neutral-900 hover:bg-neutral-50 focus-visible:outline-primary-600',
    ghost: 'text-neutral-900 hover:bg-neutral-50 focus-visible:outline-primary-600'
  } as const;
  return <button className={`${base} ${styles[variant]} ${className}`} {...rest} />;
}
