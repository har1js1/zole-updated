import type { SVGProps } from 'react';

function IconBase({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconSakums(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </IconBase>
  );
}

export function IconStatistika(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M5 19V9" />
      <path d="M10 19V5" />
      <path d="M15 19v-7" />
      <path d="M20 19V3" />
    </IconBase>
  );
}

export function IconPievienoties(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M16 11c1.66 0 3-1.57 3-3.5S17.66 4 16 4s-3 1.57-3 3.5 1.34 3.5 3 3.5Z" />
      <path d="M8 11c1.66 0 3-1.57 3-3.5S9.66 4 8 4 5 5.57 5 7.5 6.34 11 8 11Z" />
      <path d="M12 14.5c-3.6 0-7 1.79-7 4v1.5h14v-1.5c0-2.21-3.4-4-7-4Z" />
    </IconBase>
  );
}

export function IconIzveidot(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M7 4h10v3H7V4Z" />
      <path d="M5 7h14v13H5V7Z" />
      <path d="M9 11h6" />
      <path d="M9 15h4" />
    </IconBase>
  );
}

export function IconCalendar(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M7 4V2M17 4V2" />
      <path d="M4 8h16" />
      <rect x="4" y="5" width="16" height="15" rx="2" />
    </IconBase>
  );
}

export function IconVesture(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.25l3 1.75" />
    </IconBase>
  );
}

export function IconGalds(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M5 10h14v2.25c0 .69-.56 1.25-1.25 1.25H6.25C5.56 13.5 5 12.94 5 12.25V10Z" />
      <path d="M7.5 13.75v4.75" />
      <path d="M16.5 13.75v4.75" />
      <path d="M5 10 7.25 7.25h9.5L19 10" />
    </IconBase>
  );
}

export function IconSaglabat(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M5 7h14v12H5V7Z" />
      <path d="M8 5h8v4H8V5Z" />
      <path d="M8 14h8v3H8v-3Z" />
      <path d="M10 10h4" />
    </IconBase>
  );
}