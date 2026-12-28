import Link from 'next/link';
import { formatDate, VEHICLE_TYPE_LABELS } from '@/lib/format';
import { getAvailableOrders, getDriverProfileData } from '@/lib/actions/driver-orders';
import { EmptyState, PageHeading } from '@/components/driver/DriverUI';
import { RouteIcon, SearchIcon, TruckIcon } from '@/components/driver/DriverIcons';

export const dynamic = 'force-dynamic';

interface AvailableOrdersPageProps {
  searchParams?: Promise<{ filter?: string }>;
}

export default async function AvailableOrdersPage({ searchParams }: AvailableOrdersPageProps) {
  const params = await searchParams;
  const filter = params?.filter;

  const [orders, profileData] = await Promise.all([
    getAvailableOrders(),
    getDriverProfileData(),
  ]);

  const driverVehicle = profileData.vehicle?.vehicle_type;
  const matchingOrders = driverVehicle
    ? orders.filter(
        (o) => !o.vehicle_type_required || o.vehicle_type_required === driverVehicle
      )
    : orders;

  const displayedOrders = filter === 'matched' && driverVehicle ? matchingOrders : orders;

  return (
    <div className="mx-auto max-w-[1500px]">
      <PageHeading
        eyebrow="Delivery marketplace"
        title="Find deliveries"
        description="Browse open customer requests and place a bid that reflects the route, parcel and vehicle required."
      />

      {driverVehicle && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Link
            href="/driver/orders"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter !== 'matched'
                ? 'bg-[#006044] text-white shadow-xs'
                : 'border border-[#BEC9C1] bg-white text-[#3F4943] hover:bg-[#FDF8F0]'
            }`}
          >
            All deliveries ({orders.length})
          </Link>
          <Link
            href="/driver/orders?filter=matched"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === 'matched'
                ? 'bg-[#014D36] text-white shadow-xs'
                : 'border border-[#006044]/25 bg-[#D6F8DF]/70 text-[#006044] hover:bg-[#D6F8DF]'
            }`}
          >
            ✓ Matches vehicle ({matchingOrders.length})
          </Link>
          <span className="text-xs text-[#7A9080]">
            Vehicle: <strong className="font-semibold text-[#1F1B17]">{VEHICLE_TYPE_LABELS[driverVehicle]}</strong>
          </span>
        </div>
      )}

      {displayedOrders.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 sm:gap-5">
          {displayedOrders.map((order) => {
            const isVehicleMatch =
              driverVehicle &&
              (!order.vehicle_type_required || order.vehicle_type_required === driverVehicle);

            return (
              <article
                key={order.id}
                className="native-card group flex flex-col justify-between rounded-[22px] border border-[#BEC9C1] bg-white p-4 shadow-xs transition hover:border-[#006044]/40 hover:shadow-sm sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-[#D6F8DF] text-[#006044]">
                        <TruckIcon className="h-4 w-4" />
                      </span>
                      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#7A9080]">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#D6F8DF] px-2.5 py-0.5 text-[11px] font-bold text-[#006044]">
                      Open for bids
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 border-t border-[#BEC9C1]/60 pt-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#006044]" />
                      <p className="min-w-0 truncate font-medium text-[#1F1B17]">
                        {order.pickup_address}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#D4A244]" />
                      <p className="min-w-0 truncate font-medium text-[#1F1B17]">
                        {order.dropoff_address}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="max-w-full truncate rounded-full bg-[#EAE1DA] px-2.5 py-0.5 font-medium text-[#1F1B17]">
                      {order.goods_description}
                    </span>
                    <span className="rounded-full bg-[#FDF8F0] border border-[#BEC9C1]/70 px-2.5 py-0.5 font-medium text-[#3F4943]">
                      {order.vehicle_type_required
                        ? VEHICLE_TYPE_LABELS[order.vehicle_type_required]
                        : 'Any vehicle'}
                    </span>
                    {isVehicleMatch && (
                      <span className="rounded-full border border-[#D4A244]/50 bg-[#D4A244]/15 px-2.5 py-0.5 font-semibold text-[#7A5410]">
                        ✓ Fits {VEHICLE_TYPE_LABELS[driverVehicle]}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#BEC9C1]/60 pt-3">
                  <span className="text-xs text-[#7A9080]">
                    {formatDate(order.created_at)}
                  </span>

                  <Link
                    href={`/driver/orders/${order.id}`}
                    className="native-press inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#006044] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#014D36] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006044]/30"
                  >
                    View &amp; bid
                    <RouteIcon className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={SearchIcon}
          title="No deliveries available"
          description={
            filter === 'matched'
              ? 'No open deliveries currently match your vehicle type. Try viewing all deliveries.'
              : 'There are no pending customer orders right now. Check again soon for new opportunities.'
          }
        />
      )}
    </div>
  );
}