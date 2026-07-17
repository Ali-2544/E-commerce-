import Link from 'next/link';
import Image from 'next/image';

export function Hero() {
  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden bg-ink">
      <Image
        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=2400&q=85"
        alt="Two models wearing pieces from Atelier's autumn/winter collection"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-90"
      />

      {/* Layered scrims: a vertical wash for the type, plus a bottom fade so the
          stat strip stays legible over any part of the photograph. */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/30" />

      <div className="container-x relative flex min-h-[92vh] flex-col justify-end pb-0">
        <div className="flex flex-1 flex-col justify-center pt-28">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-bone/60" />
              <p className="eyebrow text-bone/90">Autumn / Winter 2026</p>
            </div>

            <h1 className="mt-6 font-display text-[clamp(3.5rem,9vw,8rem)] font-bold leading-[0.88] tracking-[-0.02em] text-bone">
              Quietly
              <br />
              <span className="italic text-bone/95">confident.</span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-relaxed text-bone/80 sm:text-lg">
              A wardrobe built on natural fabrics and considered cuts — pieces designed to
              outlast the season and earn their place for years.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/shop/women"
                className="btn bg-bone text-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
              >
                Shop Women
              </Link>
              <Link
                href="/shop/men"
                className="btn border border-bone/70 text-bone transition-colors hover:bg-bone hover:text-ink"
              >
                Shop Men
              </Link>
              <Link
                href="/shop"
                className="group ml-2 hidden items-center gap-2 text-xs uppercase tracking-widest text-bone/80 hover:text-bone sm:inline-flex"
              >
                View everything
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
          </div>
        </div>

        {/* stat / proof strip */}
        <dl className="grid grid-cols-2 gap-px border-t border-bone/15 bg-bone/10 sm:grid-cols-4">
          {[
            { k: 'Natural fibres', v: '100%' },
            { k: 'Free returns', v: '30 days' },
            { k: 'Shipping over $150', v: 'Free' },
            { k: 'Made in limited runs', v: 'Ethical' },
          ].map((s) => (
            <div key={s.k} className="bg-ink/40 px-5 py-6 backdrop-blur-sm">
              <dt className="font-display text-2xl font-semibold text-bone">{s.v}</dt>
              <dd className="mt-1 text-[10px] uppercase tracking-[0.18em] text-bone/60">{s.k}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
