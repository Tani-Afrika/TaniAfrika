'use client';

import Link from 'next/link';
import type { AppRole } from '@/lib/auth/roles';

type PortalKey = 'admin' | 'driver' | 'client';

const PORTALS: Array<{
  role: PortalKey;
  href: string;
  label: string;
  shortLabel: string;
}> = [
  { role: 'admin', href: '/admin', label: 'Admin Console', shortLabel: 'Admin' },
  { role: 'driver', href: '/driver', label: 'Driver Workspace', shortLabel: 'Driver' },
  { role: 'client', href: '/client', label: 'Client Portal', shortLabel: 'Client' },
];

export default function AuthenticatedPortalSwitcher({
  roles,
  currentPortal,
  compact = false,
  onNavigate,
}: {
  roles: readonly AppRole[];
  currentPortal: PortalKey;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const availablePortals = PORTALS.filter((portal) => roles.includes(portal.role));

  // Single-role users never see a portal switcher.
  if (availablePortals.length <= 1) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
        {availablePortals.map((portal) => {
          const active = portal.role === currentPortal;
          return (
            <Link
              key={portal.role}
              href={portal.href}
              onClick={onNavigate}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-[#1F5F3F] text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {portal.shortLabel}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5">
      <p className="px-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Workspaces
      </p>
      <div className="mt-1.5 grid gap-1">
        {availablePortals.map((portal) => {
          const active = portal.role === currentPortal;
          return (
            <Link
              key={portal.role}
              href={portal.href}
              onClick={onNavigate}
              className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#1F5F3F] text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-white hover:text-[#1F5F3F]'
              }`}
            >
              <span>{portal.label}</span>
              {active ? (
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                  Active
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">→</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
