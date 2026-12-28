import { formatCurrency, formatDate } from '@/lib/format';
import { getDriverEarnings } from '@/lib/actions/driver-orders';
import { EmptyState, PageHeading, StatCard } from '@/components/driver/DriverUI';
import { CheckIcon, WalletIcon } from '@/components/driver/DriverIcons';

export const dynamic = 'force-dynamic';

export default async function EarningsPage() {
  const { rows, total } = await getDriverEarnings();
  const avg = rows.length ? total / rows.length : 0;

  return (
    <div className="mx-auto max-w-[1300px]">
      <PageHeading
        eyebrow="Income overview"
        title="Earnings"
        description="Track income from completed TaniAfrika deliveries."
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3.5">
        <StatCard
          icon={WalletIcon}
          value={formatCurrency(total)}
          label="Total earnings"
          helper="All completed deliveries"
        />
        <StatCard
          icon={CheckIcon}
          value={rows.length}
          label="Completed"
          helper="Successfully delivered"
        />
        <div className="col-span-2 sm:col-span-1">
          <StatCard
            icon={WalletIcon}
            value={formatCurrency(avg)}
            label="Average delivery"
            helper="Mean earning per order"
          />
        </div>
      </div>

      <section className="native-card mt-4 overflow-hidden rounded-[22px] border border-[#BEC9C1] bg-white shadow-xs sm:mt-5">
        <div className="border-b border-[#BEC9C1]/60 px-4 py-3 sm:px-5 sm:py-3.5">
          <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-[#3F4943] sm:text-sm">
            Payment history
          </h2>
        </div>

        {rows.length ? (
          <div className="divide-y divide-[#BEC9C1]/50">
            {rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-1 items-center gap-1.5 px-4 py-3 sm:grid-cols-[1fr_auto] sm:gap-4 sm:px-5 sm:py-4"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#1F1B17] sm:text-sm">
                    {row.pickup_address} → {row.dropoff_address}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7A9080]">
                    Delivered {formatDate(row.delivered_at ?? row.created_at)}
                  </p>
                </div>

                <p className="font-display text-sm font-extrabold text-[#006044] sm:text-right sm:text-base">
                  +{formatCurrency(row.price_agreed)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={WalletIcon}
              title="No earnings yet"
              description="Completed deliveries will appear here with the agreed delivery amount."
            />
          </div>
        )}
      </section>
    </div>
  );
}