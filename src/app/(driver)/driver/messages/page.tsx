import Link from 'next/link';
import { getDriverBids } from '@/lib/actions/driver-orders';
import { formatRelativeTime } from '@/lib/format';
import { EmptyState, PageHeading } from '@/components/driver/DriverUI';
import { MessageIcon } from '@/components/driver/DriverIcons';

export const dynamic = 'force-dynamic';

export default async function DriverMessagesPage() {
  const bids = await getDriverBids();
  const threads = bids.filter((b) => b.message || b.status === 'accepted');

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading
        eyebrow="Communication"
        title="Messages"
        description="Open a bid conversation to answer customer questions or coordinate an accepted delivery."
      />

      {threads.length ? (
        <div className="native-card overflow-hidden rounded-[22px] border border-[#BEC9C1] bg-white shadow-xs">
          <div className="divide-y divide-[#BEC9C1]/50">
            {threads.map((b) => (
              <Link
                key={b.id}
                href={`/driver/orders/${b.order_id}`}
                className="native-press flex items-center gap-3 px-4 py-3.5 transition hover:bg-[#D6F8DF]/40 focus-visible:bg-[#D6F8DF]/60 focus-visible:outline-none sm:gap-3.5 sm:px-5 sm:py-4"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#D6F8DF] text-[#006044] sm:h-10 sm:w-10">
                  <MessageIcon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#1F1B17] sm:text-sm">
                    {b.order
                      ? `${b.order.pickup_address} → ${b.order.dropoff_address}`
                      : `Order #${b.order_id.slice(0, 8)}`}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#3F4943]">
                    {b.message ?? 'Open conversation'}
                  </p>
                </div>

                <span className="shrink-0 text-[11px] text-[#7A9080]">
                  {formatRelativeTime(b.updated_at)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={MessageIcon}
          title="No conversations yet"
          description="Messages linked to your bids will appear here."
          href="/driver/orders"
          actionLabel="Find deliveries"
        />
      )}
    </div>
  );
}