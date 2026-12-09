import Link from 'next/link';
import type { ReactNode } from 'react';
import { NavLinks } from '@/components/admin/nav-links';
import { StoreModeSwitch } from '@/components/admin/store-mode-switch';
import { AdminSignOutButton } from '@/components/admin/sign-out-button';
import { SideDrawer } from '@/components/side-drawer';
import { DASHBOARD_ITEM, SECURITY_ITEM, can, visibleNavGroups } from '@/lib/admin-nav';
import { adminForPage } from '@/lib/admin-page';
import { getPublicSettings, getStoreModeFresh, storeName } from '@/lib/api-server';

/** Admin shell: checks the session server-side (the proxy only saw a cookie) and filters the menu. */
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const admin = (await adminForPage())!;
  const [settings, name, mode] = await Promise.all([
    getPublicSettings().catch(() => ({}) as Record<string, string | null>),
    storeName(),
    getStoreModeFresh(),
  ]);
  const logo = settings['store.logo'];
  const groups = visibleNavGroups(admin);
  const status = <StoreModeSwitch mode={mode} canChange={can(admin, 'settings.manage')} />;
  const nav = <NavLinks top={[DASHBOARD_ITEM]} groups={groups} />;
  const brand = (
    <Link href="/admin" className="block" aria-label={`${name} admin home`}>
      {logo ? (
        <img src={logo} alt={name} width={150} height={45} className="h-10 w-auto" />
      ) : (
        <span className="font-display text-lg text-petrol">{name}</span>
      )}
    </Link>
  );
  const who = (
    <div className="px-3">
      <p className="truncate text-sm font-semibold text-ink">{admin.name}</p>
      <p className="truncate text-xs text-ink-muted">{admin.role.name}</p>
    </div>
  );
  return (
    <div className="min-h-screen lg:flex">
      {/* Phones and tablets: a top bar; the menu opens in a side drawer. */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-surface px-4 py-3 lg:hidden">
        <SideDrawer
          title="Admin menu"
          header={brand}
          footer={
            <div className="space-y-3">
              {who}
              <AdminSignOutButton />
            </div>
          }
          buttonClassName="-ml-1 p-1"
        >
          <div className="space-y-4">
            {status}
            {nav}
            <div className="border-t border-line pt-3">
              <NavLinks top={[SECURITY_ITEM]} groups={[]} />
            </div>
          </div>
        </SideDrawer>
        {brand}
      </header>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-surface p-4 lg:flex">
        <div className="mb-4 px-3">
          {brand}
          <p className="mt-1 text-xs font-semibold text-ink-muted">Admin</p>
        </div>
        <div className="mb-4">{status}</div>
        {nav}
        <div className="mt-auto space-y-3 border-t border-line pt-4">
          <NavLinks top={[SECURITY_ITEM]} groups={[]} />
          {who}
          <AdminSignOutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
