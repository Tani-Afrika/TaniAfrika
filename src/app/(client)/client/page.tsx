import Link from 'next/link';

import { ClientIcon, type ClientIconName } from '@/components/client/ClientIcons';
import { formatDate } from '@/lib/format';
import { getAuthenticatedContext } from '@/lib/auth/session';
import type { OrderStatus } from '@/types/supabase';

export const dynamic = 'force-dynamic';

type ClientOrder = {
  id: string;
  status: OrderStatus;
  pickup_address: string;
  dropoff_address: string;
  created_at: string;
};

const STATUS: Record<
  OrderStatus,
  { label: string; badge: string; iconBg: string; iconText: string; iconName: ClientIconName }
> = {
  draft: { label: 'Draft', badge: 'bg-[#EAE1DA] text-[#3F4943]', iconBg: 'bg-[#EAE1DA]', iconText: 'text-[#3F4943]', iconName: 'package' },
  pending: { label: 'Finding drivers', badge: 'bg-[#FEF3C7] text-[#705100]', iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#B88628]', iconName: 'clock' },
  payment_pending: { label: 'Awaiting payment', badge: 'bg-[#FEF3C7] text-[#705100]', iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#B88628]', iconName: 'card' },
  assigned: { label: 'Assigned', badge: 'bg-[#D6F8DF] text-[#006044]', iconBg: 'bg-[#D6F8DF]', iconText: 'text-[#006044]', iconName: 'truck' },
  driver_en_route: { label: 'Driver en route', badge: 'bg-[#D6F8DF] text-[#006044]', iconBg: 'bg-[#D6F8DF]', iconText: 'text-[#006044]', iconName: 'truck' },
  arrived: { label: 'Driver arrived', badge: 'bg-[#D6F8DF] text-[#006044]', iconBg: 'bg-[#D6F8DF]', iconText: 'text-[#006044]', iconName: 'pin' },
  loading: { label: 'Loading', badge: 'bg-[#FDE68A] text-[#705100]', iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#B88628]', iconName: 'package' },
  picked_up: { label: 'Picked up', badge: 'bg-[#FDE68A] text-[#705100]', iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#B88628]', iconName: 'truck' },
  in_transit: { label: 'In transit', badge: 'bg-[#D4A244] text-[#1F1B17]', iconBg: 'bg-[#FEF3C7]', iconText: 'text-[#705100]', iconName: 'truck' },
  delivered: { label: 'Delivered', badge: 'bg-[#D6F8DF] text-[#006044]', iconBg: 'bg-[#D6F8DF]', iconText: 'text-[#006044]', iconName: 'check' },
  completed: { label: 'Completed', badge: 'bg-[#EAE1DA] text-[#2A2A28]', iconBg: 'bg-[#EAE1DA]', iconText: 'text-[#2A2A28]', iconName: 'check' },
  cancelled: { label: 'Cancelled', badge: 'bg-[#FFDAD6] text-[#BA1A1A]', iconBg: 'bg-[#FFDAD6]', iconText: 'text-[#BA1A1A]', iconName: 'support' },
  disputed: { label: 'Disputed', badge: 'bg-[#FFDAD6] text-[#BA1A1A]', iconBg: 'bg-[#FFDAD6]', iconText: 'text-[#BA1A1A]', iconName: 'support' },
};

function RoutePreview({ order }: { order: ClientOrder | undefined }) {
  return (
    <div className="relative h-[168px] overflow-hidden rounded-2xl border border-[#BEC9C1] bg-[#FDF8F0]">
      <div className="absolute inset-0 opacity-75 [background-image:linear-gradient(32deg,transparent_46%,#ffffff_47%,#ffffff_49%,transparent_50%),linear-gradient(145deg,transparent_47%,#EAE1DA_48%,#EAE1DA_50%,transparent_51%)] [background-size:130px_90px,170px_120px]" />
      <div className="absolute -right-5 -top-10 h-36 w-36 rounded-full bg-[#D6F8DF]/70" />
      <div className="absolute -bottom-16 right-24 h-28 w-36 rotate-12 rounded-full bg-[#D6F8DF]/60" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 620 180" fill="none" aria-hidden>
        <path
          d="M45 66C105 82 120 95 180 80C235 66 250 118 325 103C395 89 438 62 492 84C535 102 540 129 583 138"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M45 66C105 82 120 95 180 80C235 66 250 118 325 103C395 89 438 62 492 84C535 102 540 129 583 138"
          stroke="#006044"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute left-[5%] top-[28%] grid h-9 w-9 place-items-center rounded-full bg-[#006044] text-white shadow-md ring-4 ring-white">
        <ClientIcon name="pin" className="h-5 w-5" />
      </span>
      <span className="absolute left-[34%] top-[43%] grid h-9 w-9 place-items-center rounded-lg bg-[#D4A244] text-[#1F1B17] shadow-md ring-4 ring-white">
        <ClientIcon name="truck" className="h-5 w-5" />
      </span>
      <span className="absolute right-[7%] bottom-[15%] grid h-9 w-9 place-items-center rounded-full bg-[#1F1B17] text-white shadow-md ring-4 ring-white">
        <ClientIcon name="pin" className="h-5 w-5" />
      </span>
      <span className="absolute bottom-3 left-4 max-w-[48%] truncate rounded-lg border border-[#BEC9C1] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#1F1B17] shadow-2xs">
        {order?.pickup_address ?? 'Pickup location'}
      </span>
    </div>
  );
}

export default async function ClientHomePage() {
  const auth = await getAuthenticatedContext();
  if (!auth.ok || !auth.ctx.roles.includes('client')) return null;
  const { supabase, user } = auth.ctx;

  const { data: orderRows, error } = await supabase
    .from('orders')
    .select('id, status, pickup_address, dropoff_address, created_at')
    .eq('client_id', user.id)
    .order('created_at', { ascending: false });

  const orders = (orderRows ?? []) as ClientOrder[];
  const recentOrders = orders.slice(0, 5);
  const trackOrder = orders.find((order) =>
    ['payment_pending', 'assigned', 'driver_en_route', 'arrived', 'loading', 'picked_up', 'in_transit', 'delivered'].includes(order.status),
  ) ?? orders[0];

  const total = orders.length;
  const inTransit = orders.filter((order) =>
    ['payment_pending', 'assigned', 'driver_en_route', 'arrived', 'loading', 'picked_up', 'in_transit', 'delivered'].includes(order.status),
  ).length;
  const delivered = orders.filter((order) => ['delivered', 'completed'].includes(order.status)).length;
  const pending = orders.filter((order) => order.status === 'pending').length;

  const stats: Array<{ label: string; value: number; note: string; icon: ClientIconName }> = [
    { label: 'Total moves', value: total, note: 'All time', icon: 'package' },
    { label: 'In transit', value: inTransit, note: 'Active now', icon: 'truck' },
    { label: 'Delivered', value: delivered, note: 'Completed', icon: 'check' },
    { label: 'Open for bids', value: pending, note: 'Awaiting selection', icon: 'clock' },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Figma "Where are you moving?" Quick Start Card */}
      <section className="rounded-2xl border border-[#006044]/20 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1F1B17]">
              Where are you moving?
            </h1>
            <p className="mt-1 text-sm text-[#3F4943]">
              Start a new delivery request and compare verified driver bids in minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/client/orders/new"
              className="flex min-h-12 items-center gap-3 rounded-full border border-[#BEC9C1] bg-[#FDF8F0] px-5 py-2.5 text-sm font-medium text-[#3F4943] transition hover:border-[#006044] sm:min-w-[260px]"
            >
              <ClientIcon name="pin" className="h-4 w-4 text-[#006044]" />
              <span>Where to...</span>
            </Link>
            <Link
              href="/client/orders/new"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#006044] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36]"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((item) => (
          <article
            key={item.label}
            className="flex items-center gap-4 rounded-2xl border border-[#006044]/15 bg-white p-4 shadow-2xs sm:p-5"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#D6F8DF] text-[#006044]">
              <ClientIcon name={item.icon} className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-2xl font-bold text-[#1F1B17]">{item.value}</p>
              <p className="text-xs font-semibold text-[#2A2A28]">{item.label}</p>
              <p className="text-[11px] text-[#7A9080]">{item.note}</p>
            </div>
          </article>
        ))}
      </section>

      {/* Recent Bookings + Live Route Tracking */}
      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <article className="overflow-hidden rounded-2xl border border-[#006044]/18 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EAE1DA] px-5 py-4">
            <h2 className="font-display text-lg font-bold text-[#1F1B17]">Recent bookings</h2>
            <Link href="/client/orders" className="text-sm font-semibold text-[#006044] hover:underline">
              See all
            </Link>
          </div>

          {error ? (
            <p className="p-6 text-sm text-[#BA1A1A]">Could not load your orders. Please refresh.</p>
          ) : null}

          {!error && recentOrders.length === 0 ? (
            <div className="p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#D6F8DF] text-[#006044]">
                <ClientIcon name="package" className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-display font-bold text-[#1F1B17]">No bookings yet</h3>
              <p className="mt-1 text-sm text-[#3F4943]">Post your first move or parcel request to receive driver bids.</p>
              <Link
                href="/client/orders/new"
                className="mt-5 inline-flex rounded-full bg-[#006044] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#014D36]"
              >
                Book a move →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE1DA]">
              {recentOrders.map((order) => {
                const style = STATUS[order.status];
                return (
                  <Link
                    key={order.id}
                    href={`/client/orders/${order.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-[#FDF8F0]"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${style.iconBg} ${style.iconText}`}>
                        <ClientIcon name={style.iconName} className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1F1B17]">#{order.id.slice(0, 8).toUpperCase()}</p>
                        <p className="mt-0.5 truncate text-xs text-[#3F4943]">
                          {order.pickup_address} <span className="px-1 text-[#7A9080]">→</span> {order.dropoff_address}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#7A9080]">{formatDate(order.created_at)}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style.badge}`}>
                        {style.label}
                      </span>
                      <ClientIcon name="arrow" className="h-4 w-4 text-[#7A9080]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </article>

        <article className="overflow-hidden rounded-2xl border border-[#006044]/18 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#1F1B17]">Track your delivery</h2>
            <Link href="/client/orders" className="text-sm font-semibold text-[#006044] hover:underline">
              All trips
            </Link>
          </div>

          {trackOrder ? (
            <>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <p className="font-bold text-[#1F1B17]">#{trackOrder.id.slice(0, 8).toUpperCase()}</p>
                <span className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${STATUS[trackOrder.status].badge}`}>
                  {STATUS[trackOrder.status].label}
                </span>
              </div>

              <div className="mt-4 grid items-center gap-2.5 text-sm font-semibold text-[#1F1B17] sm:grid-cols-[auto_1fr_auto]">
                <span className="flex min-w-0 items-center gap-2 truncate">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#006044]" />
                  <span className="truncate">{trackOrder.pickup_address}</span>
                </span>
                <span className="hidden border-t border-dashed border-[#BEC9C1] sm:block" />
                <span className="flex min-w-0 items-center justify-end gap-2 truncate">
                  <ClientIcon name="pin" className="h-4 w-4 shrink-0 text-[#D4A244]" />
                  <span className="truncate">{trackOrder.dropoff_address}</span>
                </span>
              </div>

              <div className="mt-4">
                <RoutePreview order={trackOrder} />
              </div>

              <Link
                href={`/client/orders/${trackOrder.id}`}
                className="mt-4 flex w-full items-center justify-center rounded-full bg-[#006044] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36]"
              >
                View order details →
              </Link>
            </>
          ) : (
            <div className="grid min-h-[280px] place-items-center text-center">
              <div>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#D6F8DF] text-[#006044]">
                  <ClientIcon name="truck" className="h-7 w-7" />
                </span>
                <h3 className="mt-4 font-display font-bold text-[#1F1B17]">No delivery to track</h3>
                <p className="mt-1 text-sm text-[#3F4943]">Create a booking to see live tracking here.</p>
              </div>
            </div>
          )}
        </article>
      </section>

      {/* Figma 4-Step Guide Bento Grid */}
      <section className="rounded-2xl border border-[#BEC9C1]/80 bg-white p-5 shadow-2xs sm:p-6">
        <h2 className="font-display text-lg font-bold text-[#1F1B17]">How TaniAfrika works</h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { title: '1. Tell us where', desc: 'Place pickup and drop-off pins on the map.', href: '/client/orders/new', icon: 'pin' as ClientIconName },
            { title: '2. Choose truck', desc: 'Pick the right vehicle size for your load.', href: '/client/orders/new', icon: 'truck' as ClientIconName },
            { title: '3. Compare bids', desc: 'Select a verified driver by price & rating.', href: '/client/orders', icon: 'check' as ClientIconName },
            { title: '4. Contact support', desc: 'Need help? Message our team anytime.', href: '/client/messages', icon: 'support' as ClientIconName },
          ].map((step) => (
            <Link
              key={step.title}
              href={step.href}
              className="group flex items-start gap-3.5 rounded-xl border border-[#BEC9C1]/70 bg-[#FDF8F0] p-4 transition hover:border-[#006044] hover:bg-white"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EAE1DA] text-[#006044] transition group-hover:bg-[#D6F8DF]">
                <ClientIcon name={step.icon} className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#1F1B17]">{step.title}</p>
                <p className="mt-0.5 text-xs leading-5 text-[#3F4943]">{step.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
