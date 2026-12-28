import Link from 'next/link';

import { ClientIcon } from '@/components/client/ClientIcons';
import ClientOrdersList, { type ClientOrderRow } from '@/components/client/ClientOrdersList';
import { getAuthenticatedContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function ClientOrdersPage() {
  const auth = await getAuthenticatedContext();
  if (!auth.ok || !auth.ctx.roles.includes('client')) return null;
  const { supabase, user } = auth.ctx;

  const { data, error } = await supabase
    .from('orders')
    .select('id, status, pickup_address, dropoff_address, goods_description, created_at')
    .eq('client_id', user.id)
    .order('created_at', { ascending: false });

  const orders = (data ?? []) as ClientOrderRow[];

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
        <div>
          <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-[#006044] sm:block">Your Bookings</p>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#1F1B17] sm:mt-1.5 sm:text-3xl">
            My trips &amp; orders
          </h1>
          <p className="mt-0.5 text-xs text-[#3F4943] sm:mt-1 sm:text-sm">
            Bids, active trips, and past deliveries.
          </p>
        </div>

        <Link
          href="/client/orders/new"
          className="native-press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#006044] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#014D36] sm:text-sm"
        >
          <ClientIcon name="plus" className="h-4 w-4" /> Book a move
        </Link>
      </div>

      {error ? (
        <p className="rounded-2xl border border-[#BA1A1A]/30 bg-[#FFDAD6] p-5 text-sm text-[#BA1A1A]">
          Could not load your orders right now.
        </p>
      ) : (
        <ClientOrdersList orders={orders} />
      )}
    </div>
  );
}
