'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/drivers', label: 'Drivers' },
  { href: '/admin/clients', label: 'Clients' },
  { href: '/admin/bids', label: 'Bids' },
];

export default function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5">
      {links.map((link) => {
        const isActive = link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`relative rounded-xl px-4 py-2.5 text-sm transition-colors ${
              isActive
                ? 'bg-[#D6F8DF] font-bold text-[#006044]'
                : 'font-medium text-[#3F4943] hover:bg-[#006044]/8 hover:text-[#006044]'
            }`}
          >
            {isActive && (
              <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-[#006044]" />
            )}
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
