import type { ComponentType, SVGProps } from 'react';
import { Link } from 'react-router-dom';
import {
  homeAccentBar,
  homeBlockIcon,
  homeBlockRow,
  homeBlockShell,
  homeBlockTitle,
} from './homeBlock';

type HomeActionCardProps = {
  to: string;
  title: string;
  subtitle?: string;
  state?: { slug: string };
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  accent: keyof typeof homeAccentBar;
};

export function HomeActionCard({ to, title, subtitle, state, Icon, accent }: HomeActionCardProps) {
  return (
    <Link
      to={to}
      state={state}
      className={`group flex cursor-pointer items-stretch text-left transition hover:border-[#2f5a64] active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent) ${homeBlockShell}`}
    >
      <div className={`w-1 shrink-0 ${homeAccentBar[accent]}`} aria-hidden />
      <div className={`${homeBlockRow} flex-1 group-hover:[&_.home-chevron]:text-(--color-gold)`}>
        <div className={`${homeBlockIcon} group-hover:text-(--color-fg)`}>
          <Icon className="h-5 w-5" />
        </div>
        <h2 className={`min-w-0 flex-1 truncate ${homeBlockTitle}`}>{title}</h2>
        {subtitle ? (
          <span className="hidden shrink-0 font-mono text-sm text-(--color-muted) sm:inline">{subtitle}</span>
        ) : null}
        <span className="home-chevron shrink-0 pr-1 text-lg text-(--color-muted)" aria-hidden>
          ›
        </span>
      </div>
    </Link>
  );
}