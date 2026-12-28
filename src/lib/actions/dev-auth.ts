'use server';

/**
 * Deprecated: cookie-based dev impersonation has been disabled.
 */
export async function loginAsDevUser(): Promise<{ success: false; error: string }> {
  return {
    success: false,
    error: 'Demo authentication is disabled. Sign in with your TaniAfrika account.',
  };
}
