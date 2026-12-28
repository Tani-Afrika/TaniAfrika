import Link from 'next/link';

import NavLinks from '@/components/NavLinks';
import MobileNav from '@/components/MobileNav';
import AccountMenuPopover from '@/components/auth/AccountMenuPopover';
import { getDashboardStats } from '@/lib/queries';
import { requirePortalLayout } from '@/lib/auth/session';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requirePortalLayout(['admin'], '/admin');
  const user = ctx.user;
  const profile = ctx.profile;

  const { pendingDriverApprovals } = await getDashboardStats();
  const fullName = profile.full_name || user.email || 'Admin';
  const email = user.email ?? '';

  return (
    <div className="min-h-screen bg-[var(--color-paper)]">
      {/* Mobile top bar + drawer */}
      <MobileNav
        roles={ctx.roles}
        profile={{
          fullName,
          email,
          avatarUrl: profile.avatar_url ?? null,
        }}
      />

      {/* Desktop sidebar — fixed to the viewport, does not scroll with content */}
      <aside
        className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-72 md:flex-col md:overflow-y-auto md:border-r md:border-[#BEC9C1] md:bg-[#F7F1E5] md:p-6"
        style={{ boxShadow: 'var(--shadow-sidebar)' }}
      >
        <div className="mb-8 flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#006044] text-white shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 11l8-7 8 7M5 10v9a1 1 0 0 0 1 1h3v-6h6v6h3a1 1 0 0 0 1-1v-9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="block truncate font-display text-lg font-bold leading-tight text-[#1F1B17]">
              Tani<span className="text-[#006044]">Afrika</span>
            </span>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7A9080]">Admin Operations</p>
          </div>
        </div>

        <p className="mb-2 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#7A9080]">
          Menu
        </p>
        <NavLinks />

        {pendingDriverApprovals > 0 && (
          <Link
            href="/admin/drivers?status=pending"
            className="mt-6 flex items-center justify-between gap-3 rounded-[16px] border border-[#D4A244]/40 bg-[#FDF8F0] px-4 py-3 text-sm transition hover:border-[#D4A244] hover:bg-white"
          >
            <span className="font-semibold text-[#1F1B17]">Pending approvals</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4A244] px-1.5 text-xs font-bold text-white">
              {pendingDriverApprovals}
            </span>
          </Link>
        )}

        {/* Spacer keeps pending approvals anchored cleanly if present */}
        <div className="flex-1" />
      </aside>

      {/* Main content column — offset by sidebar width on desktop */}
      <div className="md:pl-72">
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-[#BEC9C1]/70 bg-[#F7F1E5]/95 px-6 backdrop-blur-md md:flex lg:px-10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006044]/20 bg-[#D6F8DF] px-3 py-1 text-[11px] font-bold text-[#006044]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#006044]" />
              Admin Operations
            </span>
          </div>

          <AccountMenuPopover
            fullName={fullName}
            email={email}
            avatarUrl={profile.avatar_url ?? null}
            roles={ctx.roles}
            currentPortal="admin"
            showNameOnDesktop
          />
        </header>

        <main className="px-3.5 py-4 pb-mobile-nav sm:px-6 md:pb-8 lg:px-10 lg:py-8">
          <div className="page-shell">{children}</div>
        </main>
      </div>
    </div>
  );
}