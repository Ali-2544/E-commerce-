import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { serializeProduct } from '@/lib/utils';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ProductForm } from '@/components/admin/ProductForm';

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { category: true },
  });
  if (!product) notFound();

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Edit Product" description={product.name} />
      <ProductForm product={serializeProduct(product)} />
    </div>
  );
}
