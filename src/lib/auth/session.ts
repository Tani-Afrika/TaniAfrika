import { redirect } from 'next/navigation';
import type { SupabaseClient, User } from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/server';
import {
  type AppRole,
  hasAnyRole,
  hasStaffRole,
  resolvePrimaryRole,
} from './roles';

export type AccountStatus = 'pending' | 'active' | 'suspended' | 'closed';

export interface AuthenticatedContext {
  supabase: SupabaseClient;
  user: User;
  profile: {
    id: string;
    role: AppRole;
    full_name: string;
    phone: string | null;
    avatar_url: string | null;
    account_status: AccountStatus;
    is_active: boolean;
    approval_status: string;
  };
  roles: AppRole[];
  primaryRole: AppRole;
  aal: {
    currentLevel: 'aal1' | 'aal2' | null;
    nextLevel: 'aal1' | 'aal2' | null;
  };
}

export type AuthFailureReason =
  | 'unauthenticated'
  | 'profile_missing'
  | 'account_suspended'
  | 'mfa_required'
  | 'forbidden';

export type AuthResult =
  | { ok: true; ctx: AuthenticatedContext }
  | { ok: false; reason: AuthFailureReason; error: string };

/**
 * Resolves the current Supabase Auth user, active RBAC roles (`user_roles`),
 * account status, and Authenticator Assurance Level (MFA).
 * Always uses the user-scoped SSR Supabase client so Postgres RLS applies.
 */
export async function getAuthenticatedContext(): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      reason: 'unauthenticated',
      error: 'Authentication required.',
    };
  }

  const [{ data: profile, error: profileError }, { data: roleRows }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, role, full_name, phone, avatar_url, account_status, is_active, approval_status')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .is('revoked_at', null),
  ]);

  if (profileError || !profile) {
    return {
      ok: false,
      reason: 'profile_missing',
      error: 'Your user profile could not be loaded.',
    };
  }

  const accountStatus = profile.account_status as AccountStatus;
  if (!profile.is_active || accountStatus === 'suspended' || accountStatus === 'closed') {
    return {
      ok: false,
      reason: 'account_suspended',
      error: 'This account is inactive or suspended.',
    };
  }

  const rolesFromTable = (roleRows ?? [])
    .map((row) => row.role as AppRole)
    .filter(Boolean);
  const roles: AppRole[] = rolesFromTable.length > 0
    ? [...new Set(rolesFromTable)]
    : [profile.role as AppRole];

  const primaryRole = resolvePrimaryRole(roles, profile.role as AppRole) ?? (profile.role as AppRole);

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  const toAalLevel = (level: string | null | undefined): 'aal1' | 'aal2' | null =>
    level === 'aal1' || level === 'aal2' ? level : null;

  return {
    ok: true,
    ctx: {
      supabase,
      user,
      profile: {
        id: profile.id,
        role: profile.role as AppRole,
        full_name: profile.full_name,
        phone: profile.phone,
        avatar_url: profile.avatar_url,
        account_status: accountStatus,
        is_active: Boolean(profile.is_active),
        approval_status: profile.approval_status,
      },
      roles,
      primaryRole,
      aal: {
        currentLevel: toAalLevel(aalData?.currentLevel),
        nextLevel: toAalLevel(aalData?.nextLevel),
      },
    },
  };
}

/**
 * Verifies authentication, account status, role membership, and (for staff roles) AAL2 MFA
 * inside Server Actions. Never falls back to mock or service-role bypasses.
 */
export async function requireRoleAction(
  allowedRoles: readonly AppRole[],
  options: { requireStaffMfa?: boolean } = {},
): Promise<AuthResult> {
  const result = await getAuthenticatedContext();
  if (!result.ok) return result;

  const { ctx } = result;
  if (!hasAnyRole(ctx.roles, allowedRoles)) {
    return {
      ok: false,
      reason: 'forbidden',
      error: 'You do not have permission to perform this action.',
    };
  }

  const enforceMfa = options.requireStaffMfa ?? hasStaffRole(allowedRoles);
  if (enforceMfa && ctx.aal.currentLevel !== 'aal2') {
    return {
      ok: false,
      reason: 'mfa_required',
      error: 'Multi-factor authentication (MFA) verification is required for staff actions.',
    };
  }

  return result;
}

/**
 * Guards Server Component portal layouts (`/client`, `/driver`, `/admin`).
 * Redirects unauthenticated, suspended, unauthorized, or MFA-unverified staff users.
 */
export async function requirePortalLayout(
  allowedRoles: readonly AppRole[],
  currentPath: string,
): Promise<AuthenticatedContext> {
  const result = await getAuthenticatedContext();

  if (!result.ok) {
    if (result.reason === 'unauthenticated') {
      redirect(`/login?redirectTo=${encodeURIComponent(currentPath)}`);
    }
    if (result.reason === 'account_suspended') {
      redirect('/unauthorized?reason=account_suspended');
    }
    redirect('/unauthorized?reason=profile_missing');
  }

  const { ctx } = result;
  if (!hasAnyRole(ctx.roles, allowedRoles)) {
    redirect('/unauthorized?reason=forbidden');
  }

  if (hasStaffRole(allowedRoles) && ctx.aal.currentLevel !== 'aal2') {
    redirect(`/mfa?redirectTo=${encodeURIComponent(currentPath)}`);
  }

  return ctx;
}
