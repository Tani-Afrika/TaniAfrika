import { createClient } from '@/lib/supabase/server';

export type PortalActor = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string | null;
  devSession: null;
  usingDemo: false;
};

/**
 * Resolves the authenticated Supabase user for portal actions/pages.
 * Demo impersonation has been removed in favor of real Supabase Auth.
 */
export async function getPortalActor(): Promise<PortalActor> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    supabase,
    userId: user?.id ?? null,
    devSession: null,
    usingDemo: false,
  };
}
