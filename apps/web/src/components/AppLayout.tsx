import { Outlet } from 'react-router-dom';
import { AppNav } from './AppNav';
import { layoutShell } from './layoutShell';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppNav />
      <main
        className={`${layoutShell} flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-4 md:pb-10 md:pt-6`}
      >
        <Outlet />
      </main>
    </div>
  );
}