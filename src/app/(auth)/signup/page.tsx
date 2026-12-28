'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { createClient } from '@/lib/supabase/client';

export const dynamic = 'force-dynamic';

type SignupRole = 'client' | 'driver';

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageInner />
    </Suspense>
  );
}

function SignupPageInner() {
  const router = useRouter();
  const supabase = createClient();
  const searchParams = useSearchParams();

  // Carried over from the public guest quote widget or the driver CTA on
  // the homepage — preselects the role and, after account creation, sends
  // the person straight back to finish the transaction they started as a
  // guest (e.g. confirming the delivery they already quoted).
  const requestedRole = searchParams.get('role') === 'driver' ? 'driver' : 'client';
  const redirectTo = searchParams.get('redirectTo');
  const intentNotice = searchParams.get('intent') === 'order'
    ? 'Create a free account to confirm the delivery you just quoted.'
    : null;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<SignupRole>(requestedRole);

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(null);
    setNotice(null);

    if (!fullName.trim()) {
      setError('Enter your full name.');
      return;
    }

    if (password.length < 8) {
      setError('Your password must contain at least 8 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      const callbackUrl = new URL('/callback', window.location.origin);
      callbackUrl.searchParams.set('next', '/login?emailConfirmed=true');

      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: callbackUrl.toString(),
          data: {
            full_name: fullName.trim(),
            role,
          },
        },
      });

      if (signupError) {
        setError(signupError.message);
        return;
      }

      if (!data.user) {
        setError('Account creation failed. Please try again.');
        return;
      }

      if (!data.session) {
        setNotice(
          'Account created. Check your email to confirm your account before logging in.'
        );

        setFullName('');
        setEmail('');
        setPassword('');
        return;
      }

      // If user session is active, route based on role
      const safeRedirect = redirectTo?.startsWith('/') && !redirectTo.startsWith('//') ? redirectTo : null;
      router.push(safeRedirect || (role === 'client' ? '/client' : '/driver/profile'));
      router.refresh();
    } catch {
      setError('Unable to create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative grid min-h-dvh bg-[#F7F1E5] lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#012D1D] via-[#006044] to-[#1F5F3F] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[48px] border-white/10" />
        <div className="absolute -bottom-40 -left-28 h-96 w-96 rounded-full bg-white/10 blur-2xl" />

        <Brand light />

        <div className="relative z-10 max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
            Join TaniAfrika
          </p>

          <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Deliver or send parcels with one trusted platform.
          </h1>

          <p className="mt-4 max-w-md text-sm leading-6 text-emerald-100/90 xl:text-base xl:leading-7">
            Create a client account to book moves and send cargo, or register as a driver to bid on delivery jobs.
          </p>
        </div>

        <p className="relative z-10 text-xs text-emerald-200/80 xl:text-sm">
          Simple. Reliable. African.
        </p>
      </section>

      <section className="relative flex min-h-dvh flex-col items-center px-4 py-5 sm:px-6 lg:min-h-0 lg:overflow-y-auto lg:py-6">
        <div className="my-auto w-full max-w-lg">
          <div className="mb-4 lg:hidden">
            <Brand />
          </div>

          <div className="rounded-3xl border border-[#BEC9C1]/80 bg-white p-5 shadow-xl shadow-[#006044]/5 sm:p-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#006044]">
                Get started
              </p>

              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#1F1B17]">
                Create your account
              </h2>

              <p className="mt-1 text-xs leading-5 text-[#3F4943] sm:text-sm">
                Select your account role to continue:
              </p>

              {intentNotice ? (
                <p className="mt-2.5 rounded-xl border border-[#006044]/20 bg-[#D6F8DF]/55 px-3 py-2 text-xs font-medium text-[#006044]">
                  {intentNotice}
                </p>
              ) : null}
            </div>

            <form onSubmit={handleSignup} className="mt-4 space-y-3.5">
              <div>
                <p className="text-xs font-semibold text-[#2A2A28]">
                  I want to
                </p>

                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  <RoleOption
                    active={role === 'client'}
                    title="Send parcels"
                    description="Create and track deliveries"
                    onClick={() => setRole('client')}
                  />

                  <RoleOption
                    active={role === 'driver'}
                    title="Drive & deliver"
                    description="Bid for delivery jobs"
                    onClick={() => setRole('driver')}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label htmlFor="full-name" className="block">
                  <span className="text-xs font-semibold text-[#2A2A28]">
                    Full name
                  </span>

                  <input
                    id="full-name"
                    name="full-name"
                    type="text"
                    required
                    autoComplete="name"
                    enterKeyHint="next"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Jane Wanjiru"
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#BEC9C1] bg-white px-3.5 py-2 text-base text-[#1F1B17] outline-none transition placeholder:text-[#7A9080] hover:border-[#006044]/60 focus:border-[#006044] focus:ring-4 focus:ring-[#006044]/12 sm:text-sm"
                  />
                </label>

                <label htmlFor="signup-email" className="block">
                  <span className="text-xs font-semibold text-[#2A2A28]">
                    Email address
                  </span>

                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 min-h-11 w-full rounded-xl border border-[#BEC9C1] bg-white px-3.5 py-2 text-base text-[#1F1B17] outline-none transition placeholder:text-[#7A9080] hover:border-[#006044]/60 focus:border-[#006044] focus:ring-4 focus:ring-[#006044]/12 sm:text-sm"
                  />
                </label>
              </div>

              <PasswordInput
                id="signup-password"
                label="Password"
                value={password}
                visible={showPassword}
                onChange={setPassword}
                onToggle={() => setShowPassword((current) => !current)}
              />

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-[#BA1A1A]/25 bg-[#FFDAD6]/60 px-3.5 py-2 text-xs font-medium text-[#731010]"
                >
                  {error}
                </p>
              ) : null}

              {notice ? (
                <p
                  role="status"
                  className="rounded-xl border border-[#006044]/25 bg-[#D6F8DF]/60 px-3.5 py-2 text-xs font-medium text-[#006044]"
                >
                  {notice}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#006044] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36] focus:outline-none focus:ring-4 focus:ring-[#006044]/18 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRightIcon />
                  </>
                )}
              </button>
            </form>

            <p className="mt-4 border-t border-[#EAE1DA] pt-3.5 text-center text-xs text-[#3F4943]">
              Already have an account?{' '}
              <Link
                href={redirectTo ? `/login?redirectTo=${encodeURIComponent(redirectTo)}` : '/login'}
                className="font-semibold text-[#006044] hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

interface RoleOptionProps {
  active: boolean;
  title: string;
  description: string;
  onClick: () => void;
}

function RoleOption({
  active,
  title,
  description,
  onClick,
}: RoleOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition ${
        active
          ? 'border-[#006044] bg-[#D6F8DF]/35 ring-2 ring-[#006044]/15'
          : 'border-[#BEC9C1] bg-white hover:border-[#006044]/50 hover:bg-[#FDF8F0]'
      }`}
    >
      <span
        className={`block text-xs font-bold sm:text-sm ${
          active ? 'text-[#006044]' : 'text-[#1F1B17]'
        }`}
      >
        {title}
      </span>

      <span className="mt-0.5 block text-[11px] leading-4 text-[#3F4943]">
        {description}
      </span>
    </button>
  );
}

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}

function PasswordInput({
  id,
  label,
  value,
  visible,
  onChange,
  onToggle,
}: PasswordInputProps) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-xs font-semibold text-[#2A2A28]">
        {label}
      </span>

      <div className="relative mt-1">
        <input
          id={id}
          name="new-password"
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete="new-password"
          enterKeyHint="done"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="At least 8 characters"
          className="min-h-11 w-full rounded-xl border border-[#BEC9C1] bg-white px-3.5 py-2 pr-12 text-base text-[#1F1B17] outline-none transition placeholder:text-[#7A9080] hover:border-[#006044]/60 focus:border-[#006044] focus:ring-4 focus:ring-[#006044]/12 sm:text-sm"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-pressed={visible}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[#7A9080] transition hover:text-[#1F1B17]"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
    </label>
  );
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="relative z-10 flex items-center gap-3">
      <span
        className={`grid h-11 w-11 place-items-center rounded-xl text-lg font-black shadow-lg ${
          light
            ? 'bg-white text-[#006044]'
            : 'bg-[#006044] text-white'
        }`}
      >
        T
      </span>

      <span>
        <span
          className={`font-display block text-xl font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#1F1B17]'
          }`}
        >
          TaniAfrika
        </span>

        <span
          className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${
            light ? 'text-emerald-100' : 'text-[#7A9080]'
          }`}
        >
          Delivering what matters
        </span>
      </span>
    </Link>
  );
}

function LoadingSpinner() {
  return (
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6Z"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-5 w-5"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" strokeLinecap="round" />
      <path
        d="M10.6 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.2 2.9M6.1 6.2C3.7 8 2.5 12 2.5 12s3.5 6 9.5 6c1.5 0 2.8-.4 4-.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        d="M5 12h14M13 6l6 6-6 6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}