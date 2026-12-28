import Link from 'next/link';

/**
 * Shared loading skeleton matching the TaniAfrika card & grid rhythm.
 */
export function PortalLoadingSkeleton({ variant = 'dashboard' }: { variant?: 'dashboard' | 'list' }) {
  return (
    <div className="mx-auto max-w-[1440px] animate-pulse space-y-4 sm:space-y-6" aria-busy="true" aria-live="polite">
      <div className="rounded-2xl border border-[#BEC9C1]/60 bg-white p-4 sm:p-6">
        <div className="h-5 w-44 rounded-lg bg-[#EAE1DA]" />
        <div className="mt-2.5 h-3.5 w-64 max-w-full rounded-md bg-[#F7F1E5]" />
      </div>

      {variant === 'dashboard' ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 rounded-2xl border border-[#BEC9C1]/60 bg-white p-3.5 sm:p-5">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-[#D6F8DF]/70 sm:h-12 sm:w-12" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-5 w-12 rounded-md bg-[#EAE1DA]" />
                <div className="h-3 w-20 rounded-md bg-[#F7F1E5]" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#BEC9C1]/60 bg-white p-4 sm:p-6">
        <div className="space-y-3.5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center justify-between gap-3 border-b border-[#EAE1DA]/60 pb-3.5 last:border-b-0 last:pb-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#D6F8DF]/60" />
                <div className="space-y-2">
                  <div className="h-3.5 w-36 rounded-md bg-[#EAE1DA]" />
                  <div className="h-3 w-48 max-w-[55vw] rounded-md bg-[#F7F1E5]" />
                </div>
              </div>
              <div className="h-6 w-16 rounded-md bg-[#F7F1E5]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Shared route error recovery card for portal boundaries.
 */
export function PortalErrorCard({
  reset,
  homeHref,
}: {
  reset: () => void;
  homeHref: string;
}) {
  return (
    <div className="mx-auto max-w-[640px] py-8">
      <div className="rounded-2xl border border-[#BA1A1A]/25 bg-white p-6 text-center shadow-xs sm:p-8" role="alert">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FFDAD6] text-lg font-bold text-[#BA1A1A]">
          !
        </span>
        <h2 className="mt-4 font-display text-lg font-bold text-[#1F1B17] sm:text-xl">Something went wrong</h2>
        <p className="mt-1.5 text-xs leading-5 text-[#3F4943] sm:text-sm">
          We couldn&apos;t load this screen right now. Try again or return to your home screen.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="native-press min-h-11 rounded-full bg-[#006044] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#014D36] sm:text-sm"
          >
            Try again
          </button>
          <Link
            href={homeHref}
            className="native-press inline-flex min-h-11 items-center rounded-full border border-[#BEC9C1] bg-[#FDF8F0] px-5 py-2.5 text-xs font-semibold text-[#1F1B17] transition hover:border-[#006044] sm:text-sm"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
