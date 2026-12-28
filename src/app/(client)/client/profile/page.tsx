import Link from 'next/link';

import { ClientIcon, type ClientIconName } from '@/components/client/ClientIcons';
import LogoutButton from '@/components/LogoutButton';
import { getAuthenticatedContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function ClientProfilePage() {
  const auth = await getAuthenticatedContext();
  if (!auth.ok || !auth.ctx.roles.includes('client')) return null;

  const { user, profile } = auth.ctx;
  const name = profile.full_name || 'TaniAfrika Client';
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0])
      .join('')
      .toUpperCase() || 'TC';

  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : 2026;

  const actions: Array<{ icon: ClientIconName; title: string; text: string; href: string }> = [
    { icon: 'package', title: 'Your bookings', text: 'Active trips & history.', href: '/client/orders' },
    { icon: 'plus', title: 'Book a move', text: 'Start a new delivery.', href: '/client/orders/new' },
    { icon: 'message', title: 'Messages', text: 'Driver bid threads.', href: '/client/messages' },
    { icon: 'settings', title: 'Security & password', text: 'Reset your password.', href: '/login?requestReset=true' },
  ];

  return (
    <div className="mx-auto max-w-[1000px] space-y-4 sm:space-y-6">
      <div>
        <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-[#006044] sm:block">Profile HQ</p>
        <h1 className="font-display text-xl font-bold tracking-tight text-[#1F1B17] sm:mt-1.5 sm:text-3xl">Profile</h1>
      </div>

      {/* Centered Figma Profile Card */}
      <section className="rounded-2xl border border-[#006044]/18 bg-white p-5 text-center shadow-xs sm:p-8">
        <div className="relative mx-auto inline-grid h-16 w-16 place-items-center rounded-2xl bg-[#D6F8DF] font-display text-xl font-bold text-[#006044] sm:h-20 sm:w-20 sm:text-2xl">
          {initials}
          <span
            title="Verified account"
            className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#1F1B17] text-[10px] font-bold text-white ring-2 ring-white sm:h-6 sm:w-6 sm:text-[11px]"
          >
            ✓
          </span>
        </div>
        <h2 className="mt-3 font-display text-lg font-bold text-[#1F1B17] sm:mt-4 sm:text-2xl">{name}</h2>
        <p className="mt-0.5 text-xs text-[#3F4943] sm:mt-1 sm:text-sm">{user.email}</p>
        {profile.phone ? <p className="mt-0.5 text-xs text-[#7A9080]">{profile.phone}</p> : null}
        <p className="mt-1.5 text-[11px] text-[#7A9080] sm:mt-2 sm:text-xs">TaniAfrika member since {joinedYear}</p>
      </section>

      {/* Figma 2-Column Navigation Bento Grid */}
      <section className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {actions.map((row) => (
          <Link
            key={row.title}
            href={row.href}
            className="native-press flex items-start gap-3.5 rounded-2xl border border-[#BEC9C1]/80 bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#006044] hover:shadow-sm sm:gap-4 sm:p-5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#D6F8DF] text-[#006044] sm:h-11 sm:w-11">
              <ClientIcon name={row.icon} className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#1F1B17]">{row.title}</span>
              <span className="mt-0.5 block text-xs leading-5 text-[#3F4943] sm:mt-1">{row.text}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#BEC9C1]/80 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5">
        <div>
          <h3 className="font-display text-sm font-bold text-[#1F1B17] sm:text-base">Sign out</h3>
          <p className="mt-0.5 text-xs text-[#3F4943]">Sign back in anytime.</p>
        </div>
        <div className="[&_button]:rounded-full [&_button]:border-0 [&_button]:bg-[#006044] [&_button]:px-6 [&_button]:py-2.5 [&_button]:text-xs [&_button]:font-semibold [&_button]:text-white hover:[&_button]:bg-[#014D36] sm:[&_button]:text-sm">
          <LogoutButton />
        </div>
      </section>
    </div>
  );
}
