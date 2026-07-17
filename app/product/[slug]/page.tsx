import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug } from '@/lib/data';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductPurchasePanel } from '@/components/product/ProductPurchasePanel';
import { ProductRail } from '@/components/home/ProductRail';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getProductBySlug(params.slug);
  if (!result) return { title: 'Product not found' };
  const { product } = result;
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const result = await getProductBySlug(params.slug);
  if (!result) notFound();
  const { product, related } = result;

  return (
    <div className="container-x py-8">
      {/* breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-xs uppercase tracking-widest text-ink-muted">
        <Link href="/" className="hover:text-accent">Home</Link>
        <span>/</span>
        {product.category && (
          <>
            <Link href={`/shop/${product.category.slug}`} className="hover:text-accent">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} />
        <div className="lg:pt-4">
          <ProductPurchasePanel product={product} />
        </div>
      </div>

      {related.length > 0 && (
        <ProductRail eyebrow="You may also like" title="Related Pieces" products={related} />
      )}
    </div>
  );
}
