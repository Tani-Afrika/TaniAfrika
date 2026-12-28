'use client';

import Link from 'next/link';
import type { AppRole } from '@/lib/auth/roles';

export type PortalKey = 'admin' | 'driver' | 'client';

export const PORTALS: Array<{
  role: PortalKey;
  href: string;
  label: string;
  shortLabel: string;
}> = [
  { role: 'admin', href: '/admin', label: 'Admin Console', shortLabel: 'Admin' },
  { role: 'driver', href: '/driver', label: 'Driver Workspace', shortLabel: 'Driver' },
  { role: 'client', href: '/client', label: 'Client Portal', shortLabel: 'Client' },
];

export function getAvailablePortals(roles: readonly AppRole[]) {
  return PORTALS.filter((portal) => roles.includes(portal.role));
}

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
  const availablePortals = getAvailablePortals(roles);

  // Single-role users never see a portal switcher.
  if (availablePortals.length <= 1) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1 rounded-full border border-[#BEC9C1] bg-[#FDF8F0] p-1">
        {availablePortals.map((portal) => {
          const active = portal.role === currentPortal;
          return (
            <Link
              key={portal.role}
              href={portal.href}
              onClick={onNavigate}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                active
                  ? 'bg-[#006044] text-white shadow-2xs'
                  : 'text-[#3F4943] hover:bg-white hover:text-[#006044]'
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
    <div className="rounded-[18px] border border-[#BEC9C1] bg-white p-2.5 shadow-2xs">
      <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#7A9080]">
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
              className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#006044] text-white shadow-2xs'
                  : 'text-[#1F1B17] hover:bg-[#D6F8DF]/70 hover:text-[#006044]'
              }`}
            >
              <span>{portal.label}</span>
              {active ? (
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D6F8DF]">
                  Active
                </span>
              ) : (
                <span className="text-[11px] text-[#7A9080]">→</span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
