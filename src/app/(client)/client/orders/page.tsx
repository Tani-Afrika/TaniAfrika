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
    <div className="mx-auto max-w-[1440px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">Your Bookings</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1F1B17]">
            My trips &amp; orders
          </h1>
          <p className="mt-1 text-sm text-[#3F4943]">
            Review bids, track active drivers, and view completed deliveries.
          </p>
        </div>

        <Link
          href="/client/orders/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#006044] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36]"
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
