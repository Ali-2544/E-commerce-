import { AdminHeader } from '@/components/admin/AdminHeader';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="New Product" description="Add a product to the catalogue." />
      <ProductForm />
    </div>
  );
}
