'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { cancelOrder } from '@/lib/actions/client-order-detail';

interface CancelOrderControlProps {
  orderId: string;
}

export default function CancelOrderControl({ orderId }: CancelOrderControlProps) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleCancel() {
    setErrorMessage('');

    startTransition(async () => {
      const result = await cancelOrder(orderId);

      if (!result.success) {
        setErrorMessage(result.error ?? 'Could not cancel this order. Please try again.');
        return;
      }

      setShowConfirm(false);
      router.refresh();
    });
  }

  if (!showConfirm) {
    return (
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        className="text-xs font-semibold text-[#BA1A1A] underline decoration-[#BA1A1A]/30 underline-offset-4 hover:text-[#93000A]"
      >
        Cancel order
      </button>
    );
  }

  return (
    <div className="rounded-[18px] border border-[#BA1A1A]/25 bg-[#FFDAD6]/60 p-3.5">
      <p className="text-sm font-semibold text-[#BA1A1A]">Cancel this order?</p>
      <p className="mt-1 text-xs text-[#731010]">This cannot be undone.</p>
      {errorMessage ? <p className="mt-2 text-xs font-medium text-[#BA1A1A]">{errorMessage}</p> : null}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={handleCancel}
          disabled={isPending}
          className="rounded-full bg-[#BA1A1A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#93000A] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Cancelling…' : 'Yes, cancel order'}
        </button>
        <button
          type="button"
          onClick={() => setShowConfirm(false)}
          disabled={isPending}
          className="rounded-full border border-[#BEC9C1] bg-white px-4 py-2 text-xs font-semibold text-[#1F1B17] transition hover:border-[#006044]"
        >
          Keep order
        </button>
      </div>
    </div>
  );
}