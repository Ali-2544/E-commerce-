import type { Metadata } from 'next';
import { SafeImage } from '@/components/ui/SafeImage';
import { notFound } from 'next/navigation';
import { ShopBrowser } from '@/components/shop/ShopBrowser';
import { getCategoryBySlug, getFilterFacets } from '@/lib/data';

interface Props {
  params: { category: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategoryBySlug(params.category);
  if (!category) return { title: 'Not found' };
  return {
    title: category.name,
    description: `Shop the Atelier ${category.name} collection.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = await getCategoryBySlug(params.category);
  if (!category) notFound();

  const facets = await getFilterFacets();

  return (
    <>
      <section className="relative h-64 w-full overflow-hidden bg-sand sm:h-80">
        <SafeImage
          src={category.image}
          alt={category.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-ink/35" />
        <div className="container-x relative flex h-full flex-col items-center justify-center text-center text-bone">
          <p className="eyebrow text-bone/80">Collection</p>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">{category.name}</h1>
          {category.productCount !== undefined && (
            <p className="mt-2 text-sm text-bone/80">{category.productCount} pieces</p>
          )}
        </div>
      </section>
      <ShopBrowser facets={facets} lockedCategory={category.slug} />
    </>
  );
}
