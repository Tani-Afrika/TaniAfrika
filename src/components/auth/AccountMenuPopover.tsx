'use client';

import Link from 'next/link';
import { useId, useRef, useState, type ToggleEvent } from 'react';

import LogoutButton from '@/components/LogoutButton';
import { getAvailablePortals, PORTALS, type PortalKey } from '@/components/auth/AuthenticatedPortalSwitcher';
import type { AppRole } from '@/lib/auth/roles';

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'TA'
  );
}

export default function AccountMenuPopover({
  fullName,
  email,
  avatarUrl,
  roles = [],
  currentPortal,
  profileHref,
  profileLabel = 'Profile & Account',
  showNameOnDesktop = false,
}: {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  roles?: readonly AppRole[];
  currentPortal: PortalKey;
  profileHref?: string;
  profileLabel?: string;
  showNameOnDesktop?: boolean;
}) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const availablePortals = getAvailablePortals(roles);
  const showWorkspaceSwitcher = availablePortals.length > 1;
  const activePortalMeta = PORTALS.find((portal) => portal.role === currentPortal);
  const initials = getInitials(fullName);

  const closePopover = () => {
    popoverRef.current?.hidePopover?.();
  };

  const handleToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const nextOpen = event.newState === 'open';
    setIsOpen(nextOpen);

    const panel = popoverRef.current;
    const trigger = triggerRef.current;
    if (!panel || !trigger) return;

    const supportsAnchor =
      typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-end');

    if (nextOpen && !supportsAnchor) {
      const rect = trigger.getBoundingClientRect();
      const top = Math.min(rect.bottom + 8, window.innerHeight - 16);
      const right = Math.max(12, window.innerWidth - rect.right);
      panel.style.position = 'fixed';
      panel.style.inset = 'auto';
      panel.style.margin = '0';
      panel.style.top = `${top}px`;
      panel.style.right = `${right}px`;
      panel.style.maxHeight = `calc(100dvh - ${top + 16}px)`;
    } else if (!nextOpen && !supportsAnchor) {
      panel.style.removeProperty('position');
      panel.style.removeProperty('inset');
      panel.style.removeProperty('margin');
      panel.style.removeProperty('top');
      panel.style.removeProperty('right');
      panel.style.removeProperty('max-height');
    }
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={popoverId}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-label="Open account menu"
        className={`native-press flex h-9 items-center gap-2 rounded-full border bg-white p-1 pr-2 text-left shadow-2xs transition sm:h-10 ${
          isOpen
            ? 'border-[#006044] ring-2 ring-[#006044]/15'
            : 'border-[#BEC9C1] hover:border-[#006044]/45'
        }`}
      >
        <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-[#D6F8DF] text-[11px] font-bold text-[#006044] sm:h-7.5 sm:w-7.5">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </span>
        {showNameOnDesktop && (
          <span className="hidden max-w-[140px] truncate text-xs font-semibold text-[#1F1B17] md:block">
            {fullName}
          </span>
        )}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-[#7A9080] transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#006044]' : ''
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        onToggle={handleToggle}
        className="account-popover w-[min(19rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[20px] border border-[#BEC9C1] bg-white p-2 text-[#1F1B17] shadow-[0_14px_34px_-10px_rgba(1,45,29,0.22)]"
      >
        {/* Account summary */}
        <div className="flex items-center gap-3 rounded-2xl bg-[#FDF8F0] px-3 py-2.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-[#006044]/20 bg-[#D6F8DF] text-xs font-bold text-[#006044]">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#1F1B17]">{fullName}</p>
            <p className="truncate text-xs text-[#7A9080]">{email}</p>
          </div>
          {activePortalMeta && (
            <span className="shrink-0 rounded-full bg-[#D6F8DF] px-2 py-0.5 text-[10px] font-bold text-[#006044]">
              {activePortalMeta.shortLabel}
            </span>
          )}
        </div>

        {/* Multi-role workspace switcher */}
        {showWorkspaceSwitcher && (
          <div className="mt-2 border-t border-[#EAE1DA] pt-2">
            <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#7A9080]">
              Workspaces
            </p>
            <div className="grid gap-1">
              {availablePortals.map((portal) => {
                const active = portal.role === currentPortal;
                return (
                  <Link
                    key={portal.role}
                    href={portal.href}
                    onClick={closePopover}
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
                      <span className="text-[11px] text-[#7A9080]" aria-hidden="true">
                        →
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Profile & sign out */}
        <div className="mt-2 border-t border-[#EAE1DA] pt-1.5">
          {profileHref && (
            <Link
              href={profileHref}
              onClick={closePopover}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#3F4943] transition hover:bg-[#F7F1E5] hover:text-[#006044]"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
              <span>{profileLabel}</span>
            </Link>
          )}
          <LogoutButton
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#3F4943] transition hover:bg-[#FFDAD6]/45 hover:text-[#BA1A1A] disabled:opacity-60"
            icon={
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}
