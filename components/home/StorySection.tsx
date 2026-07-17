import Link from 'next/link';
import Image from 'next/image';

export function StorySection() {
  return (
    <section id="story" className="container-x scroll-mt-24 py-20 lg:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {/* layered imagery */}
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden bg-sand">
            <Image
              src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80"
              alt="Inside the Atelier studio"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {/* offset accent image — hidden on small screens where it would crowd */}
          <div className="absolute -bottom-10 -right-6 hidden aspect-square w-48 overflow-hidden border-8 border-bone bg-sand sm:block lg:w-56">
            <Image
              src="https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80"
              alt="Fabric detail"
              fill
              sizes="224px"
              className="object-cover"
            />
          </div>
          {/* quiet stat block */}
          <div className="absolute -left-4 top-8 hidden bg-ink px-5 py-4 text-bone lg:block">
            <p className="font-display text-3xl font-bold">12</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-bone/60">
              Years in the making
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" />
            <p className="eyebrow">Our Story</p>
          </div>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Made slowly,
            <br />
            <span className="italic">worn for years.</span>
          </h2>
          <p className="mt-7 text-base leading-relaxed text-ink-soft">
            Atelier began with a simple idea: fewer, better clothes. We work with mills that
            share our values, choosing natural fibres and finishing every piece with the kind of
            detail you feel more than you see.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Nothing here is designed to be replaced next season. It&apos;s designed to become
            yours.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href="/shop" className="btn-outline">
              Explore the collection
            </Link>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 text-xs uppercase tracking-widest hover:text-accent"
            >
              Talk to us
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
