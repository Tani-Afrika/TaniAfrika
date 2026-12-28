import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  return (
    <main className="min-h-screen w-full bg-[#F7F1E5] text-[#1F1B17]">
      {/* 1. Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#BEC9C1]/60 bg-[#F7F1E5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#006044] text-sm font-extrabold text-white shadow-sm">
              T
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[#1F1B17]">
              TaniAfrika
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#3F4943] md:flex">
            <a href="#shippers" className="transition hover:text-[#006044]">
              For Shippers
            </a>
            <a href="#drivers" className="transition hover:text-[#006044]">
              For Drivers
            </a>
            <a href="#how-it-works" className="transition hover:text-[#006044]">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-semibold text-[#1F1B17] transition hover:bg-[#EAE1DA]"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-full bg-[#006044] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#014D36]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden px-4 pt-14 pb-18 sm:px-6 sm:pt-22 sm:pb-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#BEC9C1] bg-white px-4 py-1.5 text-xs font-medium text-[#2A2A28] shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[#006044]" />
            Over 1,000 successful moves completed across Kenya
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-[#1F1B17] sm:text-6xl sm:leading-[1.08]">
            Move anything, anywhere across Kenya.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#3F4943] sm:text-lg">
            Kenya&apos;s reliable two-sided moving and delivery marketplace. Compare transparent driver bids in real time, track every mile, and pay safely with M-Pesa protection.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/signup?role=client"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#006044] px-8 text-sm font-semibold text-white shadow-md transition hover:bg-[#014D36] sm:w-auto"
            >
              Book a Delivery →
            </Link>
            <Link
              href="/signup?role=driver"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#BEC9C1] bg-white px-8 text-sm font-semibold text-[#1F1B17] shadow-2xs transition hover:border-[#006044]/50 hover:bg-[#FDF8F0] sm:w-auto"
            >
              Drive &amp; Earn with Us
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-[#3F4943]">
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-[#006044]">✓</span> Verified NTSA Drivers
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-[#006044]">✓</span> M-Pesa Escrow Protection
            </span>
            <span className="flex items-center gap-1.5">
              <span className="font-bold text-[#006044]">✓</span> Live GPS Route Tracking
            </span>
          </div>
        </div>
      </section>

      {/* 3. Two-Sided Value Proposition Cards */}
      <section className="border-t border-[#BEC9C1]/60 bg-[#FDF8F0] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">
              Two-Sided Marketplace
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1F1B17] sm:text-3xl">
              Built for movers, businesses, and verified drivers
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {/* Shippers Card */}
            <div id="shippers" className="flex flex-col justify-between rounded-2xl border border-[#006044]/20 bg-white p-8 shadow-sm transition hover:shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6F8DF] text-2xl">
                  📦
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#1F1B17]">
                  For Movers &amp; Cargo Owners
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3F4943]">
                  Whether moving house, restocking retail stock, or sending parcels, post your route and compare transparent bids from nearby verified drivers.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#3F4943]">
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Compare driver profiles, ratings, and price bids
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Protected M-Pesa payment released upon delivery
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Live GPS trip tracking and arrival confirmation
                  </li>
                </ul>
              </div>

              <div className="mt-8 border-t border-[#EAE1DA] pt-6">
                <Link
                  href="/signup?role=client"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006044] hover:underline"
                >
                  Create a client account →
                </Link>
              </div>
            </div>

            {/* Drivers Card */}
            <div id="drivers" className="flex flex-col justify-between rounded-2xl border border-[#006044]/20 bg-white p-8 shadow-sm transition hover:shadow-md">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF3C7] text-2xl">
                  🚚
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#1F1B17]">
                  For Verified Drivers &amp; Fleets
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3F4943]">
                  Turn your pickup, van, canter, or lorry into consistent daily earnings. Pick your routes, submit competitive bids, and get reliable payouts.
                </p>

                <ul className="mt-6 space-y-3 text-sm text-[#3F4943]">
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Direct access to open delivery loads across Kenya
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Guaranteed M-Pesa disbursements after delivery
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="font-bold text-[#006044]">•</span>
                    Build repeat business with verified ratings
                  </li>
                </ul>
              </div>

              <div className="mt-8 border-t border-[#EAE1DA] pt-6">
                <Link
                  href="/signup?role=driver"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006044] hover:underline"
                >
                  Apply to drive &amp; deliver →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works (4-step Figma Bento Grid) */}
      <section id="how-it-works" className="border-t border-[#BEC9C1]/60 bg-[#F7F1E5] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#006044]">
              Simple &amp; Reliable
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#1F1B17] sm:text-3xl">
              New to TaniAfrika? See how it works.
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '1. Tell us where', desc: 'Input your origin and destination pins to define your route.' },
              { step: '2. Choose truck', desc: 'Select a vehicle size tailored to your inventory volume.' },
              { step: '3. Pick driver', desc: 'Compare transparent bids, ratings, and arrival times.' },
              { step: '4. Track live', desc: 'Follow your cargo on the map until confirmed arrival.' },
            ].map((item, idx) => (
              <div key={item.step} className="rounded-2xl border border-[#BEC9C1]/80 bg-white p-6 shadow-xs">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAE1DA] font-display text-sm font-bold text-[#006044]">
                  {idx + 1}
                </span>
                <h4 className="mt-4 font-display text-base font-bold text-[#1F1B17]">
                  {item.step}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#3F4943]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Bottom CTA Banner */}
      <section className="border-t border-[#012D1D] bg-[#006044] py-14 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to experience reliable logistics?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Join movers, verified drivers, and fleet operators delivering across Kenya every day.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/signup"
              className="flex h-11 items-center justify-center rounded-full bg-white px-8 text-sm font-bold text-[#006044] shadow-md transition hover:bg-[#F7F1E5]"
            >
              Create Free Account
            </Link>
            <Link
              href="/login"
              className="flex h-11 items-center justify-center rounded-full border border-white/25 bg-white/10 px-8 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Sign In to Portal
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="border-t border-[#BEC9C1]/60 bg-white px-4 py-8 text-center text-xs text-[#7A9080] sm:px-6">
        <p>© 2026 TaniAfrika. Reliable Neighbour Logistics Standard • Nairobi, Kenya</p>
      </footer>
    </main>
  );
}
