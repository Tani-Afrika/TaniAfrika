'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  type AppRole,
  hasStaffRole,
  resolvePostLoginDestination,
} from '@/lib/auth/roles';

type AuthMode = 'email' | 'sso' | 'forgot';

export function UniversalLoginForm() {
  return (
    <Suspense fallback={null}>
      <UniversalLoginFormInner />
    </Suspense>
  );
}

function UniversalLoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');
  const requestReset = searchParams.get('requestReset') === 'true';
  const passwordUpdated = searchParams.get('passwordUpdated') === 'true';
  const emailConfirmed = searchParams.get('emailConfirmed') === 'true';
  const callbackError = searchParams.get('error') === 'auth_callback_failed'
    ? 'Your sign-in or confirmation link is invalid or expired. Please try again.'
    : null;
  const intentNotice = searchParams.get('intent') === 'order'
    ? 'Sign in to confirm your delivery booking.'
    : null;

  const [mode, setMode] = useState<AuthMode>(requestReset ? 'forgot' : 'email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ssoDomain, setSsoDomain] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(callbackError);
  const [notice, setNotice] = useState<string | null>(
    passwordUpdated
      ? 'Password updated successfully. Sign in with your new password.'
      : emailConfirmed
      ? 'Email confirmed. Sign in to access your TaniAfrika account.'
      : null,
  );

  useEffect(() => {
    if (requestReset) {
      setMode('forgot');
    }
  }, [requestReset]);

  async function handleEmailLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message || 'Invalid email or password.');
        setLoading(false);
        return;
      }

      if (!data.user) {
        setError('Login failed. Please verify your credentials.');
        setLoading(false);
        return;
      }

      const [{ data: profile, error: profileError }, { data: roleRows }] = await Promise.all([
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

      if (
        profileError ||
        !profile ||
        !profile.is_active ||
        profile.account_status === 'suspended' ||
        profile.account_status === 'closed'
      ) {
        await supabase.auth.signOut();
        setError('Your account is inactive or suspended. Contact support for help.');
        setLoading(false);
        return;
      }

      const rolesFromTable = (roleRows ?? []).map((row) => row.role as AppRole);
      const roles: AppRole[] = rolesFromTable.length > 0
        ? [...new Set(rolesFromTable)]
        : [profile.role as AppRole];

      const destination = resolvePostLoginDestination(
        roles,
        profile.approval_status,
        redirectTo,
      );

      if (hasStaffRole(roles)) {
        const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (aalData?.currentLevel !== 'aal2') {
          router.push(`/mfa?redirectTo=${encodeURIComponent(destination)}`);
          router.refresh();
          return;
        }
      }

      router.push(destination);
      router.refresh();
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  }

  async function handleSsoLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const domain = ssoDomain.trim().toLowerCase();
    if (!domain || !domain.includes('.')) {
      setError('Enter your corporate SSO domain (for example, company.co.ke).');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = new URL('/callback', window.location.origin);
      if (redirectTo) {
        callbackUrl.searchParams.set('next', redirectTo);
      }

      const { data, error: ssoError } = await supabase.auth.signInWithSSO({
        domain,
        options: {
          redirectTo: callbackUrl.toString(),
        },
      });

      if (ssoError) {
        setError(ssoError.message || 'Enterprise SSO sign-in failed.');
        setLoading(false);
        return;
      }

      if (data?.url) {
        window.location.assign(data.url);
      } else {
        setError('No SSO identity provider URL returned for that domain.');
        setLoading(false);
      }
    } catch {
      setError('Unable to initiate Enterprise SSO. Please try again.');
      setLoading(false);
    }
  }

  async function handleForgotPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim()) {
      setError('Enter your account email address.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = new URL('/callback', window.location.origin);
      callbackUrl.searchParams.set('next', '/reset-password');

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo: callbackUrl.toString() },
      );

      if (resetError) {
        setError(resetError.message);
        setLoading(false);
        return;
      }

      setNotice(
        'If an account exists for that email, a password reset link has been sent.',
      );
      setLoading(false);
    } catch {
      setError('Unable to send password reset email. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xl shadow-emerald-950/5">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1F5F3F] text-xs font-black text-white">
            T
          </span>
          <span className="font-display text-lg font-bold text-[#1F5F3F]">TaniAfrika</span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900">
          {mode === 'forgot' ? 'Reset your password' : 'Welcome back'}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {mode === 'forgot'
            ? 'Enter your email to receive a secure password recovery link.'
            : 'Sign in with your verified TaniAfrika credentials or corporate SSO.'}
        </p>
        {intentNotice && (
          <p className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-[#1F5F3F]">
            {intentNotice}
          </p>
        )}
      </div>

      {mode !== 'forgot' && (
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('email');
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 transition ${
              mode === 'email'
                ? 'bg-white font-bold text-[#1F5F3F] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sso');
              setError(null);
            }}
            className={`cursor-pointer rounded-lg py-2 transition ${
              mode === 'sso'
                ? 'bg-white font-bold text-[#1F5F3F] shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Enterprise SSO
          </button>
        </div>
      )}

      {mode === 'email' && (
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1F5F3F] focus:ring-4 focus:ring-emerald-100"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setNotice(null);
                }}
                className="cursor-pointer text-xs font-medium text-[#1F5F3F] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-11 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1F5F3F] focus:ring-4 focus:ring-emerald-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 transition hover:text-slate-700"
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
                    <path d="M3 3l18 18M10.6 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.2 2.9M6.1 6.2C3.7 8 2.5 12 2.5 12s3.5 6 9.5 6c1.5 0 2.8-.4 4-.9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2">
                    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6Z" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-[#1F5F3F]">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1F5F3F] py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition hover:bg-[#14422B] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      )}

      {mode === 'sso' && (
        <form onSubmit={handleSsoLogin} className="space-y-4">
          <div>
            <label htmlFor="sso-domain" className="block text-xs font-semibold text-slate-700">
              Organization domain
            </label>
            <input
              id="sso-domain"
              type="text"
              required
              value={ssoDomain}
              onChange={(e) => setSsoDomain(e.target.value)}
              placeholder="acme.co.ke"
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1F5F3F] focus:ring-4 focus:ring-emerald-100"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              Sign in with your organization&apos;s configured SAML 2.0 / OIDC identity provider.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1F5F3F] py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition hover:bg-[#14422B] disabled:opacity-60"
          >
            {loading ? 'Redirecting to SSO...' : 'Continue with SSO →'}
          </button>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-700">
              Account email address
            </label>
            <input
              id="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#1F5F3F] focus:ring-4 focus:ring-emerald-100"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-[#1F5F3F]">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1F5F3F] py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition hover:bg-[#14422B] disabled:opacity-60"
          >
            {loading ? 'Sending link...' : 'Send recovery link →'}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('email');
              setError(null);
              setNotice(null);
            }}
            className="w-full cursor-pointer text-center text-xs font-semibold text-slate-500 hover:text-[#1F5F3F]"
          >
            ← Back to sign in
          </button>
        </form>
      )}

      <div className="mt-6 border-t border-slate-100 pt-5 text-center">
        <p className="text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link
            href={redirectTo ? `/signup?redirectTo=${encodeURIComponent(redirectTo)}` : '/signup'}
            className="font-semibold text-[#1F5F3F] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
