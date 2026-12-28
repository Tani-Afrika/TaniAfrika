import DriverShell from '@/components/driver/DriverShell';
import { requirePortalLayout } from '@/lib/auth/session';

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requirePortalLayout(['driver'], '/driver');

  return (
    <DriverShell
      roles={ctx.roles}
      profile={{
        fullName: ctx.profile.full_name || 'Driver',
        email: ctx.user.email ?? '',
        avatarUrl: ctx.profile.avatar_url ?? null,
      }}
    >
      {children}
    </DriverShell>
  );
}
