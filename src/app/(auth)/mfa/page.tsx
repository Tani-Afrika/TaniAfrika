'use client';

import { FormEvent, Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getSafeRedirectPath } from '@/lib/auth/roles';

export const dynamic = 'force-dynamic';

type EnrolledFactor = {
  id: string;
  qrCode: string;
  secret: string;
  uri: string;
};

export default function MfaPage() {
  return (
    <Suspense fallback={null}>
      <MfaPageInner />
    </Suspense>
  );
}

function MfaPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get('redirectTo')) ?? '/admin';

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrollment, setEnrollment] = useState<EnrolledFactor | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function initMfa() {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (!active) return;

      if (userError || !user) {
        router.replace(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
        return;
      }

      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (!active) return;

      if (aalData?.currentLevel === 'aal2') {
        router.replace(redirectTo);
        router.refresh();
        return;
      }

      const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
      if (!active) return;

      if (factorsError) {
        setError(factorsError.message);
        setLoading(false);
        return;
      }

      const verifiedTotp = (factorsData?.totp ?? []).find((f) => f.status === 'verified');
      if (verifiedTotp) {
        setFactorId(verifiedTotp.id);
        setLoading(false);
        return;
      }

      // Remove stale unverified TOTP factors before enrolling a fresh one.
      const unverified = (factorsData?.totp ?? []).filter((f) => f.status !== 'verified');
      for (const stale of unverified) {
        await supabase.auth.mfa.unenroll({ factorId: stale.id });
      }

      const { data: enrollData, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'TaniAfrika Staff Authenticator',
      });

      if (!active) return;

      if (enrollError || !enrollData) {
        setError(enrollError?.message ?? 'Unable to initialize multi-factor authentication.');
        setLoading(false);
        return;
      }

      setFactorId(enrollData.id);
      setEnrollment({
        id: enrollData.id,
        qrCode: enrollData.totp.qr_code,
        secret: enrollData.totp.secret,
        uri: enrollData.totp.uri,
      });
      setLoading(false);
    }

    void initMfa();

    return () => {
      active = false;
    };
  }, [redirectTo, router]);

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!factorId) return;

    const cleanCode = code.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: cleanCode,
      });

      if (verifyError) {
        setError(verifyError.message || 'Invalid verification code. Please try again.');
        setSubmitting(false);
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setError('Verification failed. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbfdfa] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-emerald-950/10 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1F5F3F] text-xs font-black text-white">
            T
          </span>
          <span className="font-display text-lg font-bold text-[#1F5F3F]">TaniAfrika Security</span>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-slate-950">
          {enrollment ? 'Set up Two-Factor Auth' : 'Verify Two-Factor Auth'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {enrollment
            ? 'Staff accounts require TOTP multi-factor authentication. Scan the QR code with Google Authenticator, 1Password, or Authy.'
            : 'Enter the 6-digit verification code from your authenticator app to continue.'}
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-emerald-100 border-t-[#1F5F3F]" />
          </div>
        ) : (
          <form onSubmit={handleVerify} className="mt-6 space-y-5">
            {enrollment ? (
              <div className="space-y-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={enrollment.qrCode}
                  alt="Scan this QR code with your authenticator app"
                  className="mx-auto h-44 w-44 rounded-lg border border-slate-200 bg-white p-2"
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Manual setup key
                  </p>
                  <code className="mt-1 block break-all rounded-lg bg-white px-3 py-1.5 text-xs font-mono text-slate-800 border border-slate-200">
                    {enrollment.secret}
                  </code>
                </div>
              </div>
            ) : null}

            <label htmlFor="mfa-code" className="block">
              <span className="text-xs font-semibold text-slate-700">6-digit authenticator code</span>
              <input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-200 px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-[#1F5F3F] focus:ring-4 focus:ring-emerald-100"
              />
            </label>

            {error ? (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting || code.length !== 6 || !factorId}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F5F3F] py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/10 transition hover:bg-[#14422B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Verifying...' : 'Verify & Continue →'}
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link href="/" className="font-medium hover:text-[#1F5F3F] hover:underline">
            ← Back to home
          </Link>
          <a href="/logout" className="font-semibold text-red-600 hover:underline">
            Sign out
          </a>
        </div>
      </section>
    </main>
  );
}
