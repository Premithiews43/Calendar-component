import { SelectHTMLAttributes } from 'react';

type Props = SelectHTMLAttributes<HTMLSelectElement>;

export default function Select({ className = '', children, ...rest }: Props) {
  const base = 'block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600';
  return (
    <select className={`${base} ${className}`} {...rest}>
      {children}
    </select>
  );
}
