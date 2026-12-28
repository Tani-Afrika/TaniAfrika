import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/format';
import { getDriverBids } from '@/lib/actions/driver-orders';
import { EmptyState, PageHeading } from '@/components/driver/DriverUI';
import { GavelIcon } from '@/components/driver/DriverIcons';

export const dynamic = 'force-dynamic';

export default async function DriverBidsPage() {
  const bids = await getDriverBids();

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeading
        eyebrow="Bid centre"
        title="My bids"
        description="Monitor customer responses and open the related delivery for messages or next steps."
      />

      {bids.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 sm:gap-5">
          {bids.map((bid) => (
            <Link
              key={bid.id}
              href={`/driver/orders/${bid.order_id}`}
              className="native-card native-press group flex flex-col justify-between rounded-[22px] border border-[#BEC9C1] bg-white p-4 shadow-xs transition hover:border-[#006044]/40 hover:shadow-sm sm:p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[#D6F8DF] text-[#006044]">
                      <GavelIcon className="h-4 w-4" />
                    </span>
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#7A9080]">
                      #{bid.order_id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <StatusBadge kind="bid" status={bid.status} />
                </div>

                <div className="mt-3 space-y-1 border-t border-[#BEC9C1]/60 pt-3">
                  <p className="text-[11px] font-medium text-[#7A9080]">Route</p>
                  <p className="line-clamp-2 text-xs font-semibold text-[#1F1B17] sm:text-sm">
                    {bid.order
                      ? `${bid.order.pickup_address} → ${bid.order.dropoff_address}`
                      : 'Delivery order'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#BEC9C1]/60 pt-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.06em] text-[#7A9080]">
                    Your offer
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#006044] sm:text-base">
                    {formatCurrency(bid.amount)}
                  </p>
                </div>
                <span className="text-xs text-[#7A9080]">
                  {formatDate(bid.created_at)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={GavelIcon}
          title="You have not placed any bids"
          description="Browse available deliveries and submit your first competitive bid."
          href="/driver/orders"
          actionLabel="Find deliveries"
        />
      )}
    </div>
  );
}