'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ClientIcon } from '@/components/client/ClientIcons';
import { formatDate } from '@/lib/format';
import type { OrderStatus } from '@/types/supabase';

export type ClientOrderRow = {
  id: string;
  status: OrderStatus;
  pickup_address: string;
  dropoff_address: string;
  goods_description: string;
  created_at: string;
};

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-[#EAE1DA] text-[#3F4943]' },
  pending: { label: 'Finding drivers', className: 'bg-[#FEF3C7] text-[#705100]' },
  payment_pending: { label: 'Awaiting payment', className: 'bg-[#FEF3C7] text-[#705100]' },
  assigned: { label: 'Assigned', className: 'bg-[#D6F8DF] text-[#006044]' },
  driver_en_route: { label: 'Driver en route', className: 'bg-[#D6F8DF] text-[#006044]' },
  arrived: { label: 'Driver arrived', className: 'bg-[#D6F8DF] text-[#006044]' },
  loading: { label: 'Loading', className: 'bg-[#FDE68A] text-[#705100]' },
  picked_up: { label: 'Picked up', className: 'bg-[#FDE68A] text-[#705100]' },
  in_transit: { label: 'In transit', className: 'bg-[#D4A244] text-[#1F1B17]' },
  delivered: { label: 'Delivered', className: 'bg-[#D6F8DF] text-[#006044]' },
  completed: { label: 'Completed', className: 'bg-[#EAE1DA] text-[#2A2A28]' },
  cancelled: { label: 'Cancelled', className: 'bg-[#FFDAD6] text-[#BA1A1A]' },
  disputed: { label: 'Disputed', className: 'bg-[#FFDAD6] text-[#BA1A1A]' },
};

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Open Bids' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
] as const;

type FilterTab = (typeof FILTER_TABS)[number]['key'];

export default function ClientOrdersList({ orders }: { orders: ClientOrderRow[] }) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (tab === 'active') {
        const activeStatuses: OrderStatus[] = [
          'payment_pending', 'assigned', 'driver_en_route', 'arrived', 'loading', 'picked_up', 'in_transit', 'delivered',
        ];
        if (!activeStatuses.includes(order.status)) return false;
      } else if (tab === 'pending' && order.status !== 'pending') {
        return false;
      } else if (tab === 'completed' && order.status !== 'completed') {
        return false;
      } else if (tab === 'cancelled' && order.status !== 'cancelled' && order.status !== 'disputed') {
        return false;
      }

      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.pickup_address.toLowerCase().includes(q) ||
        order.dropoff_address.toLowerCase().includes(q) ||
        order.goods_description.toLowerCase().includes(q)
      );
    });
  }, [orders, search, tab]);

  return (
    <div className="rounded-2xl border border-[#006044]/18 bg-white shadow-xs">
      <div className="flex flex-col gap-3 border-b border-[#EAE1DA] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {FILTER_TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`native-press shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === item.key
                  ? 'bg-[#006044] text-white'
                  : 'bg-[#F7F1E5] text-[#3F4943] hover:bg-[#EAE1DA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <ClientIcon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A9080]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search route, parcel, or ID..."
            aria-label="Search orders"
            className="w-full rounded-full border border-[#BEC9C1] bg-[#FDF8F0] py-2 pl-10 pr-4 text-sm text-[#1F1B17] outline-none transition placeholder:text-[#7A9080] focus:border-[#006044] focus:bg-white sm:w-64"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#D6F8DF] text-[#006044]">
            <ClientIcon name="package" className="h-7 w-7" />
          </span>
          <h3 className="mt-4 font-display text-lg font-bold text-[#1F1B17]">
            {orders.length === 0 ? 'No bookings yet' : 'No matching orders'}
          </h3>
          <p className="mt-1 text-sm text-[#3F4943]">
            {orders.length === 0
              ? 'Your delivery history will appear here once you book a move.'
              : 'Try adjusting your search or filter.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#EAE1DA]">
          {filtered.map((order) => (
            <Link
              key={order.id}
              href={`/client/orders/${order.id}`}
              className="native-press grid gap-3 px-4 py-3.5 transition hover:bg-[#FDF8F0] sm:grid-cols-[minmax(0,1.25fr)_minmax(220px,0.85fr)_auto] sm:items-center sm:gap-4 sm:px-6 sm:py-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-[#1F1B17]">#{order.id.slice(0, 8).toUpperCase()}</p>
                  <span className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${STATUS[order.status].className}`}>
                    {STATUS[order.status].label}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-[#3F4943]">{order.goods_description}</p>
              </div>

              <div className="min-w-0 text-sm">
                <p className="truncate font-semibold text-[#1F1B17]">{order.pickup_address}</p>
                <p className="my-0.5 text-[11px] text-[#7A9080]">to</p>
                <p className="truncate font-semibold text-[#1F1B17]">{order.dropoff_address}</p>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="text-xs text-[#7A9080]">{formatDate(order.created_at)}</span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#D6F8DF] text-[#006044]">
                  <ClientIcon name="arrow" className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
