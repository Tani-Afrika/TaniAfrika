'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { sendBidMessage } from '@/lib/actions/client-order-detail';
import type { BidMessageRow } from '@/lib/actions/client-order-detail';
import { formatRelativeTime } from '@/lib/format';

interface BidMessageThreadProps {
  orderId: string;
  bidId: string;
  currentUserId: string;
  messages: BidMessageRow[];
}

export default function BidMessageThread({ orderId, bidId, currentUserId, messages }: BidMessageThreadProps) {
  const router = useRouter();
  const [draft, setDraft] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setErrorMessage('');

    startTransition(async () => {
      const result = await sendBidMessage(orderId, bidId, trimmed);

      if (!result.success) {
        setErrorMessage(result.error ?? 'Could not send message. Please try again.');
        return;
      }

      setDraft('');
      router.refresh();
    });
  }

  return (
    <div className="rounded-[18px] border border-[#BEC9C1] bg-[#F7F1E5] p-3">
      <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="py-2 text-center text-xs text-[#7A9080]">No messages yet. Ask a question about this bid.</p>
        ) : (
          messages.map((message) => {
            const isMine = message.sender_id === currentUserId;
            return (
              <div key={message.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-5 ${
                    isMine ? 'bg-[#006044] text-white' : 'border border-[#BEC9C1]/70 bg-white text-[#1F1B17] shadow-2xs'
                  }`}
                >
                  <p>{message.message}</p>
                  <p className={`mt-1 text-[10px] ${isMine ? 'text-white/75' : 'text-[#7A9080]'}`}>
                    {formatRelativeTime(message.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {errorMessage ? <p className="mt-2 text-xs font-medium text-[#BA1A1A]">{errorMessage}</p> : null}

      <div className="mt-3 flex items-center gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask the driver a question…"
          className="flex-1 rounded-full border border-[#BEC9C1] bg-white px-4 py-2 text-sm text-[#1F1B17] outline-none focus:border-[#006044] focus:ring-2 focus:ring-[#D6F8DF]"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={!draft.trim() || isPending}
          className="rounded-full bg-[#006044] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#014D36] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </div>
    </div>
  );
}