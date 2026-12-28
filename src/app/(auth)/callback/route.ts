import { NextRequest, NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import {
  type AppRole,
  getSafeRedirectPath,
  hasStaffRole,
  resolvePostLoginDestination,
} from '@/lib/auth/roles';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const code = searchParams.get('code');
  const nextParam = getSafeRedirectPath(searchParams.get('next'));
  const isRecoveryTarget = nextParam?.startsWith('/reset-password') ?? false;

  const errorRedirect = (reason: string) => {
    const url = request.nextUrl.clone();
    url.pathname = isRecoveryTarget ? '/reset-password' : '/login';
    url.search = '';
    url.searchParams.set('error', reason);
    return NextResponse.redirect(url);
  };

  if (!code) {
    return errorRedirect(isRecoveryTarget ? 'invalid_recovery_link' : 'auth_callback_failed');
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return errorRedirect(isRecoveryTarget ? 'invalid_recovery_link' : 'auth_callback_failed');
  }

  if (nextParam) {
    return NextResponse.redirect(new URL(nextParam, request.url));
  }

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase
      .from('profiles')
      .select('role, approval_status, account_status, is_active')
      .eq('id', data.user.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id)
      .is('revoked_at', null),
  ]);

  if (!profile || !profile.is_active || profile.account_status === 'suspended' || profile.account_status === 'closed') {
    return NextResponse.redirect(new URL('/unauthorized?reason=account_suspended', request.url));
  }

  const rolesFromTable = (roleRows ?? []).map((row) => row.role as AppRole);
  const roles: AppRole[] = rolesFromTable.length > 0
    ? [...new Set(rolesFromTable)]
    : [profile.role as AppRole];

  const destination = resolvePostLoginDestination(roles, profile.approval_status, null);

  if (hasStaffRole(roles)) {
    const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aalData?.currentLevel !== 'aal2') {
      return NextResponse.redirect(
        new URL(`/mfa?redirectTo=${encodeURIComponent(destination)}`, request.url),
      );
    }
  }

  return NextResponse.redirect(new URL(destination, request.url));
}
