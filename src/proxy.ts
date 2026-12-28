import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import {
  type AppRole,
  getSafeRedirectPath,
  hasStaffRole,
  HOME_BY_ROLE,
  resolvePostLoginDestination,
  resolvePrimaryRole,
} from '@/lib/auth/roles';

const isPathOrSubpath = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(base + '/');

const CLIENT_PREFIX = '/client';
const DRIVER_PREFIX = '/driver';
const ADMIN_PREFIX = '/admin';
const MFA_PREFIX = '/mfa';

function classifyRoute(pathname: string) {
  const isClientAppRoute = isPathOrSubpath(pathname, CLIENT_PREFIX);
  const isDriverAppRoute = isPathOrSubpath(pathname, DRIVER_PREFIX);
  const isAdminAppRoute = isPathOrSubpath(pathname, ADMIN_PREFIX);
  const isMfaRoute = isPathOrSubpath(pathname, MFA_PREFIX);
  const isProtectedRoute =
    isClientAppRoute || isDriverAppRoute || isAdminAppRoute || isMfaRoute;

  return {
    isClientAppRoute,
    isDriverAppRoute,
    isAdminAppRoute,
    isMfaRoute,
    isProtectedRoute,
  };
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const isPrefetch =
    request.headers.get('x-middleware-prefetch') === '1' ||
    request.headers.get('purpose') === 'prefetch';

  if (isPrefetch) {
    return supabaseResponse;
  }

  const pathname = request.nextUrl.pathname;

  const isPublicAuthPage =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/reset-password');

  const {
    isClientAppRoute,
    isDriverAppRoute,
    isAdminAppRoute,
    isMfaRoute,
    isProtectedRoute,
  } = classifyRoute(pathname);

  const copyCookies = (target: NextResponse) => {
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      target.cookies.set(cookie.name, cookie.value, cookie);
    });
    return target;
  };

  const redirectToLogin = () => {
    const url = request.nextUrl.clone();
    const target = pathname + (request.nextUrl.search || '');
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('redirectTo', target);
    return copyCookies(NextResponse.redirect(url));
  };

  const redirectWithCookies = (destinationPath: string) => {
    const url = new URL(destinationPath, request.url);
    return copyCookies(NextResponse.redirect(url));
  };

  // Public pages outside auth/protected surfaces do not require session checks.
  if (!isProtectedRoute && !isPublicAuthPage) {
    return supabaseResponse;
  }

  const hasSessionCookie = request.cookies.getAll().some((cookie) =>
    cookie.name.includes('auth-token'),
  );

  if (!hasSessionCookie) {
    if (isPublicAuthPage) {
      return supabaseResponse;
    }
    return redirectToLogin();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    if (isPublicAuthPage) {
      return supabaseResponse;
    }
    return redirectToLogin();
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (isPublicAuthPage) {
      return supabaseResponse;
    }
    return redirectToLogin();
  }

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase
      .from('profiles')
      .select('role, account_status, is_active, approval_status')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .is('revoked_at', null),
  ]);

  if (
    !profile ||
    !profile.is_active ||
    profile.account_status === 'suspended' ||
    profile.account_status === 'closed'
  ) {
    if (isPublicAuthPage) {
      return supabaseResponse;
    }
    return redirectWithCookies('/unauthorized?reason=account_suspended');
  }

  const rolesFromTable = (roleRows ?? []).map((row) => row.role as AppRole);
  const roles: AppRole[] = rolesFromTable.length > 0
    ? [...new Set(rolesFromTable)]
    : [profile.role as AppRole];
  const primaryRole = resolvePrimaryRole(roles, profile.role as AppRole);

  if (isPublicAuthPage) {
    // Allow password-recovery completion and explicit reset requests while signed in.
    if (pathname.startsWith('/reset-password')) {
      return supabaseResponse;
    }
    if (request.nextUrl.searchParams.get('requestReset') === 'true') {
      return supabaseResponse;
    }

    const requestedRedirect = getSafeRedirectPath(
      request.nextUrl.searchParams.get('redirectTo'),
    );

    if (hasStaffRole(roles)) {
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel !== 'aal2') {
        const mfaTarget = requestedRedirect || HOME_BY_ROLE[primaryRole ?? 'admin'];
        return redirectWithCookies(`/mfa?redirectTo=${encodeURIComponent(mfaTarget)}`);
      }
    }

    return redirectWithCookies(
      resolvePostLoginDestination(roles, profile.approval_status, requestedRedirect),
    );
  }

  if (isMfaRoute) {
    return supabaseResponse;
  }

  if (isProtectedRoute) {
    if (isAdminAppRoute) {
      if (!roles.includes('admin')) {
        return redirectWithCookies(
          primaryRole ? HOME_BY_ROLE[primaryRole] : '/unauthorized?reason=forbidden',
        );
      }
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel !== 'aal2') {
        const target = pathname + (request.nextUrl.search || '');
        return redirectWithCookies(`/mfa?redirectTo=${encodeURIComponent(target)}`);
      }
    }

    if (isClientAppRoute && !roles.includes('client')) {
      return redirectWithCookies(
        primaryRole ? HOME_BY_ROLE[primaryRole] : '/unauthorized?reason=forbidden',
      );
    }

    if (isDriverAppRoute && !roles.includes('driver')) {
      return redirectWithCookies(
        primaryRole ? HOME_BY_ROLE[primaryRole] : '/unauthorized?reason=forbidden',
      );
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
