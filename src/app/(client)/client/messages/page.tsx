import Link from 'next/link';

import { ClientIcon } from '@/components/client/ClientIcons';
import { getAuthenticatedContext } from '@/lib/auth/session';
import { formatRelativeTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

type MessageThread = {
  bidId: string;
  orderId: string;
  pickup: string;
  dropoff: string;
  driverName: string;
  preview: string;
  updatedAt: string;
};

export default async function ClientMessagesPage() {
  const auth = await getAuthenticatedContext();
  if (!auth.ok || !auth.ctx.roles.includes('client')) return null;
  const { supabase, user } = auth.ctx;

  const { data: orders } = await supabase
    .from('orders')
    .select('id, pickup_address, dropoff_address, driver_id, status')
    .eq('client_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(20);

  const orderRows = orders ?? [];
  const orderIds = orderRows.map((order) => order.id);
  const orderById = new Map(orderRows.map((order) => [order.id, order]));

  let threads: MessageThread[] = [];

  if (orderIds.length > 0) {
    const { data: bids } = await supabase
      .from('bids')
      .select('id, order_id, driver_id, message, status, updated_at, created_at')
      .in('order_id', orderIds)
      .in('status', ['pending', 'accepted'])
      .order('updated_at', { ascending: false });

    const bidRows = bids ?? [];
    const bidIds = bidRows.map((bid) => bid.id);
    const driverIds = [...new Set(bidRows.map((bid) => bid.driver_id).filter(Boolean))];

    const [{ data: messages }, { data: drivers }] = await Promise.all([
      bidIds.length > 0
        ? supabase
            .from('bid_messages')
            .select('id, bid_id, message, created_at')
            .in('bid_id', bidIds)
            .order('created_at', { ascending: false })
        : Promise.resolve({ data: [] as Array<{ id: string; bid_id: string; message: string; created_at: string }> }),
      driverIds.length > 0
        ? supabase.from('profiles_public').select('id, full_name').in('id', driverIds)
        : Promise.resolve({ data: [] as Array<{ id: string; full_name: string }> }),
    ]);

    const latestByBid = new Map<string, { message: string; created_at: string }>();
    for (const message of messages ?? []) {
      if (!latestByBid.has(message.bid_id)) {
        latestByBid.set(message.bid_id, {
          message: message.message,
          created_at: message.created_at,
        });
      }
    }

    const driverNameById = new Map((drivers ?? []).map((driver) => [driver.id, driver.full_name]));

    threads = bidRows
      .map((bid) => {
        const order = orderById.get(bid.order_id);
        if (!order) return null;
        const latest = latestByBid.get(bid.id);
        // Keep threads that have chat activity, an opening bid note, or an accepted driver.
        if (!latest && !bid.message && bid.status !== 'accepted') return null;
        return {
          bidId: bid.id,
          orderId: bid.order_id,
          pickup: order.pickup_address,
          dropoff: order.dropoff_address,
          driverName: driverNameById.get(bid.driver_id) ?? 'Driver',
          preview: latest?.message ?? bid.message ?? 'Driver assigned — open order to coordinate pickup',
          updatedAt: latest?.created_at ?? bid.updated_at ?? bid.created_at,
        } satisfies MessageThread;
      })
      .filter((thread): thread is MessageThread => Boolean(thread))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 sm:space-y-6">
      <div>
        <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-[#006044] sm:block">Communication</p>
        <h1 className="font-display text-xl font-bold tracking-tight text-[#1F1B17] sm:mt-1.5 sm:text-3xl">Messages</h1>
        <p className="mt-0.5 text-xs text-[#3F4943] sm:mt-1 sm:text-sm">Driver bid and delivery threads.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#006044]/18 bg-white shadow-xs">
        <div className="border-b border-[#EAE1DA] bg-[#FDF8F0] px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#006044] text-white sm:h-10 sm:w-10">
              <ClientIcon name="support" className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#1F1B17] sm:text-sm">TaniAfrika Bid &amp; Delivery Threads</p>
              <p className="text-[11px] text-[#3F4943] sm:text-xs">Tap any thread to reply on the order page.</p>
            </div>
          </div>
        </div>

        {threads.length === 0 ? (
          <div className="p-8 text-center sm:p-12">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#D6F8DF] text-[#006044] sm:h-14 sm:w-14">
              <ClientIcon name="message" className="h-6 w-6 sm:h-7 sm:w-7" />
            </span>
            <h2 className="mt-3 font-display text-base font-bold text-[#1F1B17] sm:mt-4 sm:text-lg">No conversations yet</h2>
            <p className="mt-1 text-xs text-[#3F4943] sm:text-sm">
              Message drivers directly from your order once bids arrive.
            </p>
            <Link
              href="/client/orders"
              className="native-press mt-4 inline-flex rounded-full bg-[#006044] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#014D36] sm:mt-5"
            >
              View my orders
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE1DA]">
            {threads.map((thread) => (
              <Link
                key={thread.bidId}
                href={`/client/orders/${thread.orderId}`}
                className="native-press flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-[#FDF8F0] sm:gap-4 sm:px-5 sm:py-4"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#D6F8DF] text-[#006044]">
                    <ClientIcon name="message" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1F1B17]">
                      {thread.driverName} · {thread.pickup} → {thread.dropoff}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#3F4943]">{thread.preview}</p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-[#7A9080]">
                  {formatRelativeTime(thread.updatedAt)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
