import type { ComponentType, SVGProps } from 'react';
import { NavLink } from 'react-router-dom';
import { layoutShell } from './layoutShell';
import { IconSakums, IconStatistika, IconVesture } from './NavIcons';
import { ZoleBrand } from './ZoleBrand';

type NavItem = {
  to: string;
  label: string;
  end?: boolean;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const links: NavItem[] = [
  { to: '/', label: 'Sākums', end: true, Icon: IconSakums },
  { to: '/statistika', label: 'Statistika', Icon: IconStatistika },
  { to: '/vesture', label: 'Vēsture', Icon: IconVesture },
];

function navLinkClassDesktop({ isActive }: { isActive: boolean }) {
  return [
    'touch-target flex flex-none min-w-[7.5rem] items-center justify-center rounded-xl px-4 text-base font-medium transition-colors',
    isActive
      ? 'bg-[#1a3d45] text-(--color-gold) ring-2 ring-(--color-gold)/40'
      : 'text-(--color-muted) hover:bg-[#133038] hover:text-(--color-fg)',
  ].join(' ');
}

function navLinkClassMobile({ isActive }: { isActive: boolean }) {
  return [
    'flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-2 text-xs font-medium transition-colors',
    isActive
      ? 'bg-[#1a3d45] text-(--color-gold) ring-2 ring-(--color-gold)/40'
      : 'text-(--color-muted) active:bg-[#133038] active:text-(--color-fg)',
  ].join(' ');
}

function DesktopNavLink({ to, label, end }: Pick<NavItem, 'to' | 'label' | 'end'>) {
  return (
    <NavLink to={to} end={end} className={navLinkClassDesktop}>
      {label}
    </NavLink>
  );
}

function MobileNavLink({ to, label, end, Icon }: NavItem) {
  return (
    <NavLink to={to} end={end} className={navLinkClassMobile}>
      <Icon className="h-6 w-6 shrink-0" />
      <span className="max-w-full truncate">{label}</span>
    </NavLink>
  );
}

export function AppNav() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#21424a]/80 bg-(--color-bg)/95 backdrop-blur-md md:hidden">
        <div className={`${layoutShell} flex h-14 items-center justify-center pt-[env(safe-area-inset-top)]`}>
          <NavLink
            to="/"
            className="flex items-center rounded-lg outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-accent)"
          >
            <ZoleBrand />
          </NavLink>
        </div>
      </header>

      <header className="sticky top-0 z-30 hidden border-b border-[#21424a]/80 bg-(--color-bg)/95 backdrop-blur-md md:block">
        <nav className={`${layoutShell} flex h-16 items-center gap-2`} aria-label="Galvenā navigācija">
          <NavLink
            to="/"
            className="mr-4 flex shrink-0 items-center rounded-lg outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-accent)"
          >
            <ZoleBrand />
          </NavLink>
          {links.map((item) => (
            <DesktopNavLink key={item.to} to={item.to} label={item.label} end={item.end} />
          ))}
        </nav>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#21424a] bg-(--color-bg)/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden"
        aria-label="Galvenā navigācija"
      >
        <div className={`${layoutShell} flex gap-1 py-2`}>
          {links.map((item) => (
            <MobileNavLink key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </>
  );
}