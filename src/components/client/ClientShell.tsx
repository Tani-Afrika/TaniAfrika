'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import LogoutButton from '@/components/LogoutButton';
import AuthenticatedPortalSwitcher from '@/components/auth/AuthenticatedPortalSwitcher';
import type { AppRole } from '@/lib/auth/roles';
import { ClientIcon, type ClientIconName } from './ClientIcons';

const NAV_ITEMS: Array<{ href: string; label: string; mobileLabel: string; icon: ClientIconName }> = [
  { href: '/client', label: 'Overview', mobileLabel: 'Home', icon: 'home' },
  { href: '/client/orders', label: 'My trips & orders', mobileLabel: 'Trips', icon: 'package' },
  { href: '/client/orders/new', label: 'Book a move', mobileLabel: 'Book', icon: 'plus' },
  { href: '/client/messages', label: 'Messages', mobileLabel: 'Messages', icon: 'message' },
  { href: '/client/profile', label: 'Profile', mobileLabel: 'Profile', icon: 'user' },
];

export default function ClientShell({
  children,
  fullName,
  email,
  roles = [],
}: {
  children: React.ReactNode;
  fullName: string;
  email: string;
  roles?: readonly AppRole[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'TA';

  const firstName = fullName.split(' ')[0] || 'there';

  const isActive = (href: string) =>
    href === '/client'
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col border-r border-[#BEC9C1]/70 bg-white text-[#1F1B17]">
      <div className="flex h-24 items-center border-b border-[#EAE1DA] px-6">
        <Link
          href="/client"
          className="flex items-center gap-3.5"
          onClick={() => setOpen(false)}
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#006044] text-lg font-extrabold text-white shadow-sm">
            T
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none tracking-tight text-[#1F1B17]">
              Tani<span className="text-[#006044]">Afrika</span>
            </p>
            <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A9080]">
              Mover Portal
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-4 py-5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                active
                  ? 'bg-[#D6F8DF] text-[#006044]'
                  : 'text-[#3F4943] hover:bg-[#F7F1E5] hover:text-[#006044]'
              }`}
            >
              <ClientIcon name={item.icon} className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mx-4 mb-2">
        <AuthenticatedPortalSwitcher
          roles={roles}
          currentPortal="client"
          onNavigate={() => setOpen(false)}
        />
      </div>

      <div className="m-4 overflow-hidden rounded-2xl border border-[#BEC9C1]/80 bg-[#FDF8F0]">
        <Link
          href="/client/profile"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 border-b border-[#EAE1DA] p-3.5 transition hover:bg-white"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#D6F8DF] text-xs font-bold text-[#006044]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#1F1B17]">{fullName}</p>
            <p className="truncate text-xs text-[#7A9080]">{email}</p>
          </div>
        </Link>

        <div className="px-4 py-1.5 [&_button]:flex [&_button]:w-full [&_button]:items-center [&_button]:justify-start [&_button]:gap-2.5 [&_button]:border-0 [&_button]:bg-transparent [&_button]:px-0 [&_button]:py-2.5 [&_button]:text-xs [&_button]:font-semibold [&_button]:text-[#3F4943] hover:[&_button]:text-[#006044]">
          <LogoutButton />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#F7F1E5] pb-mobile-nav text-[#1F1B17] lg:pb-0">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[284px] lg:block">
        {sidebar}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-[#1F1B17]/35 backdrop-blur-xs"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          />
          <aside className="relative h-full w-[284px] max-w-[88vw] shadow-2xl">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[284px]">
        <header className="sticky top-0 z-30 border-b border-[#BEC9C1]/60 bg-[#F7F1E5]/95 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between gap-3 px-3.5 sm:h-20 sm:gap-4 sm:px-8">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setOpen(true)}
                className="native-press grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#BEC9C1] bg-white text-[#1F1B17] shadow-2xs sm:h-10 sm:w-10 lg:hidden"
                aria-label="Open navigation"
              >
                <ClientIcon name="menu" className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold tracking-tight text-[#006044] sm:text-xl">
                  Karibu, {firstName}
                </p>
                <p className="hidden truncate text-xs text-[#3F4943] sm:block">
                  Ready for your next move?
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link
                href="/client/orders/new"
                className="native-press hidden items-center gap-2 rounded-full bg-[#006044] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36] sm:inline-flex"
              >
                <ClientIcon name="plus" className="h-4 w-4" />
                Book a move
              </Link>
              <Link
                href="/client/messages"
                className="native-press relative grid h-9 w-9 place-items-center rounded-full border border-[#BEC9C1] bg-white text-[#1F1B17] shadow-2xs transition hover:border-[#006044]/40 sm:h-10 sm:w-10"
                aria-label="Messages & notifications"
              >
                <ClientIcon name="bell" className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </Link>
            </div>
          </div>
        </header>

        <main className="px-3.5 py-4 sm:px-8 sm:py-6">{children}</main>
      </div>

      {/* Figma BottomNavBar for Mobile (Mint active tab + 2px top green bar) */}
      <nav
        aria-label="Client mobile navigation"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#BEC9C1] bg-[#F7F1E5]/95 backdrop-blur-md lg:hidden"
      >
        {NAV_ITEMS.map((tab) => {
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`native-press flex flex-col items-center justify-center border-t-2 py-2 text-[10px] font-semibold transition sm:py-2.5 sm:text-[11px] ${
                active
                  ? 'border-[#006044] bg-[#D6F8DF] text-[#006044]'
                  : 'border-transparent text-[#3F4943] hover:text-[#006044]'
              }`}
            >
              <ClientIcon name={tab.icon} className="h-5 w-5" />
              <span className="mt-0.5">{tab.mobileLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
