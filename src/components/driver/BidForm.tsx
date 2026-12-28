'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { placeDriverBid, withdrawDriverBid } from '@/lib/actions/driver-orders';

export function BidForm({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setError('');
        startTransition(async () => {
          const result = await placeDriverBid({ orderId, amount: Number(amount), message });
          if (!result.success) {
            setError(result.error ?? 'Could not submit bid.');
            return;
          }
          router.refresh();
        });
      }}
      className="space-y-4"
    >
      <label className="block">
        <span className="text-xs font-semibold text-[#1F1B17]">Your delivery fee (KES)</span>
        <input
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="e.g. 1,450"
          className="mt-1.5 w-full rounded-[14px] border border-[#BEC9C1] bg-white px-3.5 py-2.5 text-sm text-[#1F1B17] outline-none transition focus:border-[#006044] focus:ring-2 focus:ring-[#D6F8DF]"
          required
        />
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-medium text-[#7A9080]">Quick add:</span>
          {[500, 1000, 1500, 2500].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                const current = Number(amount) || 0;
                setAmount(String(current + preset));
              }}
              className="native-press rounded-full border border-[#BEC9C1] bg-[#FDF8F0] px-2.5 py-1 text-[11px] font-semibold text-[#006044] transition hover:border-[#006044] hover:bg-[#D6F8DF]"
            >
              +{preset.toLocaleString()}
            </button>
          ))}
          {amount ? (
            <button
              type="button"
              onClick={() => setAmount('')}
              className="ml-auto text-[10px] text-[#7A9080] underline hover:text-[#1F1B17]"
            >
              Clear
            </button>
          ) : null}
        </div>
      </label>
      <label className="block">
        <span className="text-xs font-semibold text-[#1F1B17]">Message to customer <span className="font-normal text-[#7A9080]">(optional)</span></span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={3}
          placeholder="Confirm vehicle, availability or estimated pickup time."
          className="mt-1.5 w-full resize-none rounded-[14px] border border-[#BEC9C1] bg-white px-3.5 py-2.5 text-sm text-[#1F1B17] outline-none transition focus:border-[#006044] focus:ring-2 focus:ring-[#D6F8DF]"
        />
      </label>
      {error ? <p className="rounded-[14px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending || !amount}
        className="native-press w-full rounded-full bg-[#006044] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Submitting bid…' : 'Submit bid'}
      </button>
    </form>
  );
}

export function WithdrawBidButton({ bidId, orderId }: { bidId: string; orderId: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  return (
    <div>
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError('');
          startTransition(async () => {
            const result = await withdrawDriverBid(bidId, orderId);
            if (!result.success) setError(result.error ?? 'Could not withdraw bid.');
            else router.refresh();
          });
        }}
        className="min-h-11 rounded-full border border-[#BA1A1A]/30 bg-white px-5 text-sm font-semibold text-[#BA1A1A] transition hover:bg-[#FFDAD6] disabled:opacity-60"
      >
        {isPending ? 'Withdrawing…' : 'Withdraw bid'}
      </button>
      {error ? <p className="mt-2 text-xs font-medium text-[#BA1A1A]">{error}</p> : null}
    </div>
  );
}
