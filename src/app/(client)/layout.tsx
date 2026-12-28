import ClientShell from '@/components/client/ClientShell';
import { requirePortalLayout } from '@/lib/auth/session';

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requirePortalLayout(['client'], '/client');

  return (
    <ClientShell
      roles={ctx.roles}
      fullName={ctx.profile.full_name || 'TaniAfrika Client'}
      email={ctx.user.email ?? ''}
      avatarUrl={ctx.profile.avatar_url ?? null}
    >
      {children}
    </ClientShell>
  );
}
