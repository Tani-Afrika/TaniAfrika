'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { acceptBid } from '@/lib/actions/client-order-detail';
import type { ClientBid } from '@/lib/actions/client-order-detail';
import { BID_STATUS_STYLES, formatCurrency, formatDate, formatRelativeTime, VEHICLE_TYPE_LABELS } from '@/lib/format';
import type { BidStatus, VehicleType } from '@/types/supabase';

import BidMessageThread from '@/components/client/BidMessageThread';

interface BidsListProps {
  orderId: string;
  currentUserId: string;
  bids: ClientBid[];
}

export default function BidsList({ orderId, currentUserId, bids }: BidsListProps) {
  const router = useRouter();
  const [expandedBidId, setExpandedBidId] = useState<string | null>(null);
  const [pendingBidId, setPendingBidId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  if (bids.length === 0) {
    return (
      <div className="rounded-[22px] border border-[#BEC9C1] bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-semibold text-[#1F1B17]">No bids yet</p>
        <p className="mt-1 text-xs text-[#3F4943]">Approved drivers nearby will be notified about this order.</p>
      </div>
    );
  }

  const handleAccept = (bidId: string) => {
    setErrorMessage('');
    setPendingBidId(bidId);

    startTransition(async () => {
      const result = await acceptBid(orderId, bidId);

      if (!result.success) {
        setErrorMessage(result.error ?? 'Could not accept this bid. Please try again.');
        setPendingBidId(null);
        return;
      }

      router.refresh();
    });
  };

  const handleToggleMessages = (bidId: string) => {
    setExpandedBidId((current) => (current === bidId ? null : bidId));
  };

  return (
    <div className="space-y-3">
      {errorMessage ? (
        <div
          className="rounded-[18px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-4 py-3 text-sm font-medium text-[#BA1A1A]"
          role="alert"
        >
          {errorMessage}
        </div>
      ) : null}

      {bids.map((bid, index) => {
        const isExpanded = expandedBidId === bid.id;
        const isLowest = index === 0;
        const canAccept = bid.status === 'pending';
        const statusStyle = BID_STATUS_STYLES[bid.status as BidStatus] ?? BID_STATUS_STYLES.pending;
        const driverName = bid.driver?.full_name ?? 'Driver';
        const vehicleLabel =
          bid.vehicle_type && bid.vehicle_type in VEHICLE_TYPE_LABELS
            ? VEHICLE_TYPE_LABELS[bid.vehicle_type as VehicleType]
            : null;

        return (
          <div
            key={bid.id}
            className={`rounded-[22px] border bg-white p-4 shadow-sm transition sm:p-5 ${
              isLowest ? 'border-[#006044] ring-1 ring-[#006044]/20' : 'border-[#BEC9C1]'
            }`}
          >
            {isLowest ? (
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center rounded-full bg-[#D4A244] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Recommended · Lowest bid
                </span>
              </div>
            ) : null}

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#D6F8DF] text-sm font-bold text-[#006044]">
                  {bid.driver?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={bid.driver.avatar_url} alt={driverName} className="h-full w-full object-cover" />
                  ) : (
                    driverName.slice(0, 1).toUpperCase()
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1F1B17]">{driverName}</p>
                  <p className="text-xs text-[#7A9080]">{formatRelativeTime(bid.created_at)}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-extrabold text-[#006044]">{formatCurrency(bid.amount)}</p>
                <p className="mt-1 text-[11px] font-semibold" style={{ color: statusStyle.text }}>
                  {statusStyle.label}
                </p>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-1 gap-2 text-xs text-[#3F4943] sm:grid-cols-2">
              <div>
                <dt className="font-medium text-[#7A9080]">ETA</dt>
                <dd className="mt-0.5 text-[#1F1B17]">
                  {bid.estimated_pickup_at ? formatDate(bid.estimated_pickup_at) : 'Not given'}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-[#7A9080]">Vehicle</dt>
                <dd className="mt-0.5 text-[#1F1B17]">{vehicleLabel ?? 'Shown after you accept'}</dd>
              </div>
            </dl>

            {bid.message ? <p className="mt-3 text-sm leading-6 text-[#3F4943]">{bid.message}</p> : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {canAccept ? (
                <button
                  type="button"
                  onClick={() => handleAccept(bid.id)}
                  disabled={isPending}
                  aria-label={`Accept bid of ${formatCurrency(bid.amount)} from ${driverName}`}
                  className="rounded-full bg-[#006044] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#014D36] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending && pendingBidId === bid.id ? 'Accepting…' : 'Select & accept bid'}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => handleToggleMessages(bid.id)}
                className="rounded-full border border-[#BEC9C1] bg-[#FDF8F0] px-4 py-2 text-xs font-semibold text-[#1F1B17] transition hover:border-[#006044] hover:text-[#006044]"
              >
                {isExpanded ? 'Hide messages' : `Messages${bid.messages.length ? ` (${bid.messages.length})` : ''}`}
              </button>
            </div>

            {isExpanded ? (
              <div className="mt-4">
                <BidMessageThread
                  orderId={orderId}
                  bidId={bid.id}
                  currentUserId={currentUserId}
                  messages={bid.messages}
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}