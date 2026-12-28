'use client';

import { PortalErrorCard } from '@/components/PortalFeedback';

export default function ClientError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <PortalErrorCard reset={reset} homeHref="/client" />;
}
