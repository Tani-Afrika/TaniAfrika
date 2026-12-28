'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { sendDriverBidMessage } from '@/lib/actions/driver-orders';

export default function DriverMessageComposer({ bidId, orderId }: { bidId: string; orderId: string }) {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  return (
    <div>
      {error ? <p className="mb-2 rounded-[14px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#BA1A1A]">{error}</p> : null}
      <div className="flex gap-2">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              if (!message.trim()) return;
              startTransition(async () => {
                const result = await sendDriverBidMessage({ bidId, orderId, message });
                if (!result.success) setError(result.error ?? 'Could not send message.');
                else { setMessage(''); setError(''); router.refresh(); }
              });
            }
          }}
          placeholder="Write a message…"
          className="min-h-11 flex-1 rounded-full border border-[#BEC9C1] bg-white px-4 text-sm text-[#1F1B17] outline-none focus:border-[#006044] focus:ring-2 focus:ring-[#D6F8DF]"
        />
        <button
          type="button"
          disabled={isPending || !message.trim()}
          onClick={() => startTransition(async () => {
            const result = await sendDriverBidMessage({ bidId, orderId, message });
            if (!result.success) setError(result.error ?? 'Could not send message.');
            else { setMessage(''); setError(''); router.refresh(); }
          })}
          className="native-press rounded-full bg-[#006044] px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#014D36] disabled:opacity-60"
        >
          {isPending ? 'Sending…' : 'Send'}
        </button>
      </div>
    </div>
  );
}
