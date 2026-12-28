import { UniversalLoginForm } from '@/components/auth/UniversalLoginForm';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <main className="min-h-screen w-full bg-[#F7F1E5] lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      {/* Left hero banner using synced Figma moving-boxes photography */}
      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/api/figma-asset/862d94b4084d948595e7635dd8e50da38f3cdaa3"
          alt="TaniAfrika moving boxes and logistics"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#012D1D]/95 via-[#006044]/75 to-[#006044]/45" />

        <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sm font-black text-[#006044] shadow-md">
              T
            </span>
            <span className="font-display text-xl font-bold tracking-tight">TaniAfrika</span>
          </div>

          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-50 backdrop-blur">
              Over 1,000 successful moves completed
            </span>

            <h1 className="mt-4 font-display text-4xl font-bold leading-tight">
              Deliver Anywhere.<br />Track Everything.
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-emerald-50/90">
              Kenya&apos;s two-sided moving and cargo marketplace. Transparent driver bidding, live GPS trip tracking, and verified M-Pesa protection.
            </p>
          </div>

          <p className="text-xs text-emerald-100/80">
            Simple. Reliable. African.
          </p>
        </div>
      </section>

      {/* Right container */}
      <section className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6 sm:py-10">
        <UniversalLoginForm />
      </section>
    </main>
  );
}
