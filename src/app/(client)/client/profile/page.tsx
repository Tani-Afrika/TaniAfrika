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
    { icon: 'package', title: 'Your bookings', text: 'Track active trips and past deliveries.', href: '/client/orders' },
    { icon: 'plus', title: 'Book a move', text: 'Create a new moving or parcel order.', href: '/client/orders/new' },
    { icon: 'message', title: 'Messages', text: 'View driver bid conversations.', href: '/client/messages' },
    { icon: 'settings', title: 'Security & password', text: 'Request a password reset email.', href: '/login?requestReset=true' },
  ];

  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">Profile HQ</p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1F1B17]">Profile</h1>
      </div>

      {/* Centered Figma Profile Card */}
      <section className="rounded-2xl border border-[#006044]/18 bg-white p-6 text-center shadow-xs sm:p-8">
        <div className="relative mx-auto inline-grid h-20 w-20 place-items-center rounded-2xl bg-[#D6F8DF] font-display text-2xl font-bold text-[#006044]">
          {initials}
          <span
            title="Verified account"
            className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-[#1F1B17] text-[11px] font-bold text-white ring-2 ring-white"
          >
            ✓
          </span>
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1F1B17]">{name}</h2>
        <p className="mt-1 text-sm text-[#3F4943]">{user.email}</p>
        {profile.phone ? <p className="mt-0.5 text-xs text-[#7A9080]">{profile.phone}</p> : null}
        <p className="mt-2 text-xs text-[#7A9080]">TaniAfrika member since {joinedYear}</p>
      </section>

      {/* Figma 2-Column Navigation Bento Grid */}
      <section className="grid gap-4 sm:grid-cols-2">
        {actions.map((row) => (
          <Link
            key={row.title}
            href={row.href}
            className="flex items-start gap-4 rounded-2xl border border-[#BEC9C1]/80 bg-white p-5 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#006044] hover:shadow-sm"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#D6F8DF] text-[#006044]">
              <ClientIcon name={row.icon} className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-[#1F1B17]">{row.title}</span>
              <span className="mt-1 block text-xs leading-5 text-[#3F4943]">{row.text}</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[#BEC9C1]/80 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display font-bold text-[#1F1B17]">Sign out of your account</h3>
          <p className="mt-0.5 text-xs text-[#3F4943]">You can safely sign back in at any time.</p>
        </div>
        <div className="[&_button]:rounded-full [&_button]:border-0 [&_button]:bg-[#006044] [&_button]:px-6 [&_button]:py-2.5 [&_button]:text-sm [&_button]:font-semibold [&_button]:text-white hover:[&_button]:bg-[#014D36]">
          <LogoutButton />
        </div>
      </section>
    </div>
  );
}
