import type { SVGProps } from 'react';

function CardsMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 32" fill="none" aria-hidden preserveAspectRatio="xMidYMid meet" {...props}>
      <g transform="translate(4 6) rotate(-14 9 14)">
        <rect x="0" y="0" width="18" height="26" rx="2.5" fill="#e6dcc8" stroke="#2a4a52" strokeWidth="1.25" />
      </g>
      <g transform="translate(11 2)">
        <rect x="0" y="0" width="18" height="26" rx="2.5" fill="#f2ebdc" stroke="#d8b65c" strokeWidth="1.35" />
      </g>
      <g transform="translate(18 6) rotate(14 9 14)">
        <rect x="0" y="0" width="18" height="26" rx="2.5" fill="#e6dcc8" stroke="#2a4a52" strokeWidth="1.25" />
      </g>
    </svg>
  );
}

type ZoleBrandProps = {
  className?: string;
  size?: 'sm' | 'md';
};

export function ZoleBrand({ className = '', size = 'md' }: ZoleBrandProps) {
  const row = size === 'sm' ? 'h-6' : 'h-7';
  const text = size === 'sm' ? 'text-lg leading-none' : 'text-xl leading-none';

  return (
    <span className={`inline-flex ${row} items-center gap-2 ${className}`}>
      <span className="flex h-full w-[2.125rem] shrink-0 items-center justify-center">
        <CardsMark className="h-full w-full drop-shadow-sm" />
      </span>
      <span className={`${text} flex items-center font-semibold tracking-tight text-(--color-gold)`}>Zole</span>
    </span>
  );
}