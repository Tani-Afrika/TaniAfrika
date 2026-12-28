import Link from 'next/link';
import { formatCurrency, formatDate, VEHICLE_TYPE_LABELS } from '@/lib/format';
import { getDriverDashboardData } from '@/lib/actions/driver-orders';
import { ActionCard, EmptyState, StatCard } from '@/components/driver/DriverUI';
import { BoxIcon, CheckIcon, GavelIcon, MapPinIcon, RouteIcon, SearchIcon, TruckIcon, WalletIcon } from '@/components/driver/DriverIcons';

export const dynamic = 'force-dynamic';

export default async function DriverDashboardPage() {
  const data = await getDriverDashboardData();

  const isApproved = data.approvalStatus === 'approved';
  const isRejected = data.approvalStatus === 'rejected';

  return (
    <div className="mx-auto max-w-[1500px] space-y-4 sm:space-y-5">
      {/* Verification Status Alert for Pending / Rejected Drivers */}
      {!isApproved && (
        <div
          className={`flex flex-col gap-3 rounded-[20px] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-[22px] sm:p-5 ${
            isRejected
              ? 'border border-[#BA1A1A]/30 bg-[#FFDAD6]/70 text-[#731010]'
              : 'border border-[#D4A244]/40 bg-[#FDF8F0] text-[#1F1B17] shadow-xs'
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-bold text-white ${
                isRejected ? 'bg-[#BA1A1A]' : 'bg-[#D4A244]'
              }`}
            >
              !
            </span>
            <div>
              <h3 className="font-display text-sm font-bold text-[#1F1B17] sm:text-base">
                {isRejected
                  ? 'Application needs attention'
                  : 'Verification in progress'}
              </h3>
              <p className="mt-0.5 text-xs text-[#3F4943] sm:text-sm">
                {isRejected
                  ? data.rejectionReason || 'Update your documents on your profile.'
                  : 'Upload your ID, licence, and vehicle details to activate bidding.'}
              </p>
            </div>
          </div>
          <Link
            href="/driver/profile"
            className="native-press inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#006044] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#014D36] sm:text-sm"
          >
            Complete profile →
          </Link>
        </div>
      )}

      {/* Reliable Neighbour Light Driver Workspace Hero */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#006044]/20 bg-white bg-gradient-to-br from-white via-[#FDF8F0] to-[#EAF9EE] p-4 shadow-xs sm:rounded-[26px] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full border-[18px] border-[#D6F8DF]/80" />
        <div className="pointer-events-none absolute -right-4 -bottom-16 h-44 w-44 rounded-full border-[12px] border-[#006044]/10" />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#006044] sm:text-xs">
            Driver Workspace
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#006044]/15 bg-[#D6F8DF] px-2.5 py-0.5 text-[10px] font-bold text-[#006044] shadow-2xs">
            <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[#006044]" /> Live Feed
      {/* Figma Deep-Green / Mint Accent Driver Workspace Hero */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#006044]/25 bg-[#012D1D] p-4 text-white shadow-sm sm:rounded-[26px] sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full border-[18px] border-[#006044]/40" />
        <div className="pointer-events-none absolute -right-4 -bottom-16 h-44 w-44 rounded-full border-[12px] border-[#D6F8DF]/15" />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D6F8DF] sm:text-xs">
            Driver Workspace
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6F8DF] px-2.5 py-0.5 text-[10px] font-bold text-[#006044] shadow-2xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#006044]" /> Live Feed
          </span>
        </div>
        <div className="relative z-10 mt-3 flex flex-col gap-3.5 sm:mt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-[#1F1B17] sm:text-3xl">
              Ready for your next delivery?
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-5 text-[#3F4943] sm:text-sm">
            <h1 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-3xl">
              Ready for your next delivery?
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-5 text-white/80 sm:text-sm">
              Find open requests, submit bids, and update trips live.
            </p>
          </div>
          <Link
            href="/driver/orders"
            className="native-press inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#006044] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#014D36] sm:px-6 sm:text-sm"
            className="native-press inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#D6F8DF] px-5 text-xs font-bold text-[#006044] shadow-sm transition hover:bg-white sm:px-6 sm:text-sm"
          >
            <SearchIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Find deliveries
          </Link>
        </div>
      </section>

      {/* KPI Stats Grid — 2 columns on mobile, 4 columns on desktop */}
      <section className="grid grid-cols-2 gap-2 sm:gap-3.5 lg:grid-cols-4">
        <StatCard icon={BoxIcon} value={data.availableCount} label="Available" helper="Open for bids" />
        <StatCard icon={GavelIcon} value={data.pendingBidCount} label="Pending Bids" helper="Awaiting client" />
        <StatCard icon={TruckIcon} value={data.activeCount} label="Active" helper="In transit" />
        <StatCard icon={WalletIcon} value={formatCurrency(data.earnings)} label="Earnings" helper={`${data.deliveredCount} delivered`} />
      </section>

      {/* Quick Actions Micro-Grid — 2 columns on mobile, 4 on desktop */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#3F4943] sm:text-sm">Quick actions</h2>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <ActionCard icon={SearchIcon} title="Find loads" description="Browse marketplace" href="/driver/orders" />
          <ActionCard icon={GavelIcon} title="My bids" description="Pending offers" href="/driver/bids" />
          <ActionCard icon={MapPinIcon} title="Active trip" description="Current delivery" href="/driver/active" />
          <ActionCard icon={CheckIcon} title="Earnings" description="Income summary" href="/driver/earnings" />
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="grid gap-3.5 xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)]">
        {/* Available Opportunities */}
        <article className="native-card overflow-hidden rounded-[22px] border border-[#BEC9C1] bg-white">
          <div className="flex items-center justify-between border-b border-[#BEC9C1]/60 px-3.5 py-3 sm:px-5 sm:py-4">
            <div>
              <h2 className="text-xs font-bold text-[#1F1B17] sm:text-sm">New opportunities</h2>
              <p className="text-[10px] text-[#7A9080] sm:text-xs">Open requests ready for bids.</p>
            </div>
            <Link
              href="/driver/orders"
              className="text-xs font-semibold text-[#006044] transition hover:underline"
            >
              View all →
            </Link>
          </div>
          {data.availableOrders.length ? (
            <div className="divide-y divide-[#BEC9C1]/50">
              {data.availableOrders.slice(0, 4).map((order) => (
                <Link
                  key={order.id}
                  href={`/driver/orders/${order.id}`}
                  className="native-press flex flex-col gap-2 p-3 transition hover:bg-[#FDF8F0] sm:flex-row sm:items-center sm:justify-between sm:p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#D6F8DF] text-[#006044]">
                        <RouteIcon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#1F1B17] sm:text-sm">
                          {order.pickup_address} → {order.dropoff_address}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#3F4943]">
                          {order.goods_description}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pl-8 sm:flex-col sm:items-end sm:pl-0">
                    <span className="rounded-full bg-[#EAE1DA] px-2.5 py-0.5 text-[10px] font-semibold text-[#006044]">
                      {order.vehicle_type_required ? VEHICLE_TYPE_LABELS[order.vehicle_type_required] : 'Any vehicle'}
                    </span>
                    <span className="text-[10px] text-[#7A9080] sm:mt-1">
                      {formatDate(order.created_at)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-4">
              <EmptyState
                icon={SearchIcon}
                title="No open orders right now"
                description={
                  !isApproved
                    ? 'Complete verification in Profile to unlock bidding.'
                    : 'New requests appear here as soon as they are posted.'
                }
              />
            </div>
          )}
        </article>

        {/* Active Delivery Card */}
        <article className="native-card rounded-[22px] border border-[#BEC9C1] bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold text-[#1F1B17] sm:text-sm">Active delivery</h2>
              <p className="text-[10px] text-[#7A9080] sm:text-xs">Your current trip.</p>
            </div>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#D6F8DF] text-[#006044] sm:h-8 sm:w-8">
              <TruckIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </div>
          {data.activeOrder ? (
            <div className="mt-3">
              <div className="rounded-[16px] border border-[#BEC9C1] bg-[#FDF8F0] p-3 sm:p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#006044]">
                  #{data.activeOrder.id.slice(0, 8).toUpperCase()}
                </p>
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#006044]" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#7A9080]">Pickup</p>
                      <p className="truncate text-xs font-semibold text-[#1F1B17]">{data.activeOrder.pickup_address}</p>
                    </div>
                  </div>
                  <div className="ml-[3.5px] h-3 border-l border-dashed border-[#BEC9C1]" />
                  <div className="flex gap-2">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#D4A244]" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-[#7A9080]">Drop-off</p>
                      <p className="truncate text-xs font-semibold text-[#1F1B17]">{data.activeOrder.dropoff_address}</p>
                    </div>
                  </div>
                </div>
              </div>
              <Link
                href={`/driver/orders/${data.activeOrder.id}`}
                className="native-press mt-3 flex h-10 items-center justify-center rounded-full bg-[#006044] text-xs font-bold text-white shadow-xs transition hover:bg-[#014D36]"
              >
                Open delivery controller →
              </Link>
            </div>
          ) : (
            <div className="mt-3">
              <EmptyState
                icon={TruckIcon}
                title="No active delivery"
                description="Accepted bids appear here with trip controls."
                href="/driver/orders"
                actionLabel="Browse deliveries"
              />
            </div>
          )}
        </article>
      </section>
    </div>
  );
}