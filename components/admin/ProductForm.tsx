'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import type { ProductDTO, CategoryDTO } from '@/lib/types';
import { TagInput } from './TagInput';
import { ImageUploader } from './ImageUploader';

interface ProductFormProps {
  product?: ProductDTO; // present when editing
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const showToast = useToast((s) => s.show);
  const isEdit = !!product;

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [salePrice, setSalePrice] = useState(product?.salePrice != null ? String(product.salePrice) : '');
  const [images, setImages] = useState<string[]>(product?.images ?? ['']);
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? []);
  const [colors, setColors] = useState<string[]>(product?.colors ?? []);
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ categories: CategoryDTO[] }>('/api/admin/categories')
      .then((res) => {
        setCategories(res.categories);
        if (!product && res.categories[0]) setCategoryId((c) => c || res.categories[0].id);
      })
      .catch(() => showToast('Failed to load categories', 'error'));
  }, [product, showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanImages = images.map((i) => i.trim()).filter(Boolean);
    if (cleanImages.length === 0) return showToast('Add at least one image URL', 'error');
    if (sizes.length === 0) return showToast('Add at least one size', 'error');
    if (colors.length === 0) return showToast('Add at least one colour', 'error');
    if (!categoryId) return showToast('Select a category', 'error');

    const payload = {
      name,
      description,
      price: Number(price),
      salePrice: salePrice.trim() === '' ? null : Number(salePrice),
      images: cleanImages,
      sizes,
      colors,
      stock: Number(stock),
      featured,
      categoryId,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await apiFetch(`/api/admin/products/${product!.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        showToast('Product updated', 'success');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product created', 'success');
      }
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setSaving(false);
      showToast(err instanceof ApiClientError ? err.message : 'Failed to save', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="border border-sand bg-white p-6">
        <label className="field-label">Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="field" />

        <label className="field-label mt-4">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          minLength={10}
          rows={4}
          className="field resize-y"
        />

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label">Price ($)</label>
            <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className="field" />
          </div>
          <div>
            <label className="field-label">Sale price ($)</label>
            <input type="number" min={0} step="0.01" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} placeholder="—" className="field" />
          </div>
          <div>
            <label className="field-label">Stock</label>
            <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} required className="field" />
          </div>
        </div>

        <div className="mt-4">
          <label className="field-label">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="field">
            <option value="" disabled>Select a category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Featured on homepage
        </label>
      </div>

      {/* images */}
      <div className="border border-sand bg-white p-6">
        <ImageUploader images={images} onChange={setImages} />
      </div>

      {/* sizes & colors */}
      <div className="grid gap-6 border border-sand bg-white p-6 sm:grid-cols-2">
        <div>
          <label className="field-label">Sizes</label>
          <TagInput values={sizes} onChange={setSizes} placeholder="Type & press Enter" />
        </div>
        <div>
          <label className="field-label">Colours</label>
          <TagInput values={colors} onChange={setColors} placeholder="Type & press Enter" />
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
        </button>
        <button type="button" onClick={() => router.back()} className="btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}
