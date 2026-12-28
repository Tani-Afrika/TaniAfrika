'use client';

import { useState, type ReactNode } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function LogoutButton({
  className,
  icon,
  label = 'Log out',
  loadingLabel = 'Signing out...',
}: {
  className?: string;
  icon?: ReactNode;
  label?: string;
  loadingLabel?: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      window.location.href = '/login';
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={
        className ??
        'w-full rounded-lg border border-ink-200 px-4 py-2.5 text-left text-sm font-medium text-ink-600 transition hover:bg-ink-200/40 disabled:opacity-60'
      }
    >
      {icon}
      <span>{loading ? loadingLabel : label}</span>
    </button>
  );
}
