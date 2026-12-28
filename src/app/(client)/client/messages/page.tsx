import Link from 'next/link';

import { ClientIcon } from '@/components/client/ClientIcons';
import { formatRelativeTime } from '@/lib/format';
import { getAuthenticatedContext } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function ClientMessagesPage() {
  const auth = await getAuthenticatedContext();
  if (!auth.ok || !auth.ctx.roles.includes('client')) return null;
  const { supabase, user } = auth.ctx;

  const { data: orders } = await supabase
    .from('orders')
    .select('id, pickup_address, dropoff_address, status, updated_at')
    .eq('client_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(20);

  const orderIds = (orders ?? []).map((o) => o.id);
  const { data: bids } = orderIds.length > 0
    ? await supabase
        .from('bids')
        .select('id, order_id, driver_id, amount, status, updated_at')
        .in('order_id', orderIds)
        .order('updated_at', { ascending: false })
    : { data: [] as Array<{ id: string; order_id: string; driver_id: string; amount: number; status: string; updated_at: string }> };

  const bidIds = (bids ?? []).map((b) => b.id);
  const { data: messages } = bidIds.length > 0
    ? await supabase
        .from('bid_messages')
        .select('id, bid_id, message, created_at')
        .in('bid_id', bidIds)
        .order('created_at', { ascending: false })
    : { data: [] as Array<{ id: string; bid_id: string; message: string; created_at: string }> };

  const orderMap = new Map((orders ?? []).map((o) => [o.id, o]));
  const latestMsgByBid = new Map<string, { message: string; created_at: string }>();
  (messages ?? []).forEach((m) => {
    if (!latestMsgByBid.has(m.bid_id)) {
      latestMsgByBid.set(m.bid_id, { message: m.message, created_at: m.created_at });
    }
  });

  const threads = (bids ?? []).filter((b) => latestMsgByBid.has(b.id) || b.status === 'accepted');

  return (
    <div className="mx-auto max-w-[1200px] space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">Communication</p>
        <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#1F1B17]">Messages</h1>
        <p className="mt-1 text-sm text-[#3F4943]">Driver bid threads and delivery coordination.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#006044]/18 bg-white shadow-xs">
        <div className="border-b border-[#EAE1DA] bg-[#FDF8F0] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#006044] text-white">
              <ClientIcon name="support" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#1F1B17]">TaniAfrika Bid &amp; Delivery Threads</p>
              <p className="text-xs text-[#3F4943]">Open any order conversation below to reply directly to a driver.</p>
            </div>
          </div>
        </div>

        {threads.length === 0 ? (
          <div className="p-12 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#D6F8DF] text-[#006044]">
              <ClientIcon name="message" className="h-7 w-7" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-[#1F1B17]">No conversations yet</h2>
            <p className="mt-1 text-sm text-[#3F4943]">
              When drivers bid on your deliveries, you can message them from your order page.
            </p>
            <Link
              href="/client/orders"
              className="mt-5 inline-flex rounded-full bg-[#006044] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#014D36]"
            >
              View my orders
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EAE1DA]">
            {threads.map((bid) => {
              const order = orderMap.get(bid.order_id);
              const latest = latestMsgByBid.get(bid.id);
              return (
                <Link
                  key={bid.id}
                  href={`/client/orders/${bid.order_id}`}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-[#FDF8F0]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#D6F8DF] text-[#006044]">
                      <ClientIcon name="message" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#1F1B17]">
                        {order ? `${order.pickup_address} → ${order.dropoff_address}` : `Order #${bid.order_id.slice(0, 8)}`}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#3F4943]">
                        {latest ? latest.message : 'Driver assigned — open order to coordinate pickup'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-[#7A9080]">
                    {formatRelativeTime(latest?.created_at ?? bid.updated_at)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
