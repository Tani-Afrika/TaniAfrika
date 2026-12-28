import Link from 'next/link';

export const dynamic = 'force-dynamic';

const REASONS: Record<string, { title: string; message: string }> = {
  account_suspended: {
    title: 'Account unavailable',
    message: 'Your account is currently suspended or closed. Contact TaniAfrika support for assistance.',
  },
  portal_pending: {
    title: 'Dedicated staff portal in progress',
    message: 'Your staff role (Support, Operations, or Finance) is authenticated, but its dedicated workspace portal is not yet available.',
  },
  forbidden: {
    title: 'Access denied',
    message: 'Your account does not have permission to view that section.',
  },
  no_role: {
    title: 'No active role assigned',
    message: 'Your account does not have an active role assignment. Contact an administrator.',
  },
  profile_missing: {
    title: 'Profile not initialized',
    message: 'We could not locate your TaniAfrika profile. Try signing out and back in, or contact support.',
  },
};

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const copy = (reason && REASONS[reason]) || REASONS.forbidden;

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbfdfa] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-emerald-950/10 bg-white p-6 text-center shadow-xl shadow-emerald-950/5 sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-lg font-bold text-red-600">
          !
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {copy.message}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Go home
          </Link>
          <a
            href="/logout"
            className="rounded-xl bg-[#1F5F3F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14422B]"
          >
            Sign out
          </a>
        </div>
      </section>
    </main>
  );
}
