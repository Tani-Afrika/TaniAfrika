import type { UserRole } from '@/types/supabase';

export type AppRole = UserRole;

export const ALL_APP_ROLES: readonly AppRole[] = [
  'client',
  'driver',
  'support',
  'operations',
  'finance',
  'admin',
] as const;

export const STAFF_ROLES: readonly AppRole[] = [
  'admin',
  'operations',
  'finance',
  'support',
] as const;

export const ROLE_LABELS: Record<AppRole, string> = {
  client: 'Client',
  driver: 'Driver',
  support: 'Support',
  operations: 'Operations',
  finance: 'Finance',
  admin: 'Admin',
};

/**
 * Portal home path per role.
 * Staff roles without a dedicated workspace route yet land on `/unauthorized?reason=portal_pending`
 * rather than being granted `/admin` privileges by mistake.
 */
export const HOME_BY_ROLE: Record<AppRole, string> = {
  client: '/client',
  driver: '/driver',
  admin: '/admin',
  support: '/unauthorized?reason=portal_pending',
  operations: '/unauthorized?reason=portal_pending',
  finance: '/unauthorized?reason=portal_pending',
};

const ROLE_PRIORITY: readonly AppRole[] = [
  'admin',
  'finance',
  'operations',
  'support',
  'driver',
  'client',
];

export function isStaffRole(role: AppRole): boolean {
  return (STAFF_ROLES as readonly string[]).includes(role);
}

export function hasAnyRole(
  userRoles: readonly AppRole[],
  allowedRoles: readonly AppRole[],
): boolean {
  return userRoles.some((role) => allowedRoles.includes(role));
}

export function hasStaffRole(userRoles: readonly AppRole[]): boolean {
  return userRoles.some((role) => isStaffRole(role));
}

export function resolvePrimaryRole(
  userRoles: readonly AppRole[],
  fallbackRole?: AppRole | null,
): AppRole | null {
  for (const candidate of ROLE_PRIORITY) {
    if (userRoles.includes(candidate)) {
      return candidate;
    }
  }
  return fallbackRole ?? null;
}

export function resolvePostLoginDestination(
  roles: readonly AppRole[],
  approvalStatus?: string | null,
  requestedRedirect?: string | null,
): string {
  const safeRedirect = getSafeRedirectPath(requestedRedirect);
  const primaryRole = resolvePrimaryRole(roles);

  if (safeRedirect) {
    if (
      (safeRedirect.startsWith('/client') && roles.includes('client')) ||
      (safeRedirect.startsWith('/driver') && roles.includes('driver')) ||
      (safeRedirect.startsWith('/admin') && roles.includes('admin'))
    ) {
      return safeRedirect;
    }
  }

  if (!primaryRole) {
    return '/unauthorized?reason=no_role';
  }

  if (primaryRole === 'driver') {
    return approvalStatus === 'approved' ? '/driver' : '/driver/profile';
  }

  return HOME_BY_ROLE[primaryRole];
}

export function getSafeRedirectPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return null;
  }
  return value;
}
