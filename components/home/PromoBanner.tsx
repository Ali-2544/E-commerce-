import Link from 'next/link';
import { SafeImage } from '@/components/ui/SafeImage';
import type { CategoryDTO } from '@/lib/types';

// Split-panel promo for the Sale category.
export function PromoBanner({ category }: { category: CategoryDTO | undefined }) {
  if (!category) return null;

  return (
    <section className="container-x py-6">
      <div className="grid overflow-hidden bg-ink lg:grid-cols-2">
        <div className="relative order-2 aspect-[4/3] lg:order-1 lg:aspect-auto lg:min-h-[440px]">
          <SafeImage
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div className="order-1 flex flex-col justify-center p-8 sm:p-12 lg:order-2 lg:p-16">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-accent" />
            <p className="eyebrow text-accent">Final markdowns</p>
          </div>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] text-bone sm:text-5xl lg:text-6xl">
            Up to 40% off
            <br />
            end of season.
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-bone/70">
            Considered pieces at considered prices. Once they&apos;re gone, they&apos;re gone —
            we don&apos;t reprint past seasons.
          </p>
          <div className="mt-8">
            <Link
              href={`/shop/${category.slug}`}
              className="btn bg-bone text-ink transition-transform hover:-translate-y-0.5 hover:bg-white"
            >
              Shop the sale
            </Link>
          </div>
          {category.productCount !== undefined && (
            <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-bone/40">
              {category.productCount} pieces reduced
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
