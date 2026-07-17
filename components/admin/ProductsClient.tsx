'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useDebounce } from '@/lib/hooks';
import { useToast } from '@/lib/store/toast';
import { formatPrice } from '@/lib/utils';
import type { ProductDTO } from '@/lib/types';
import { AdminHeader } from './AdminHeader';
import { ConfirmDialog } from './ConfirmDialog';

interface ListResponse {
  products: ProductDTO[];
  total: number;
  page: number;
  totalPages: number;
}

export function ProductsClient() {
  const showToast = useToast((s) => s.show);
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<ProductDTO | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: '20' });
    if (debounced.trim()) params.set('search', debounced.trim());
    apiFetch<ListResponse>(`/api/admin/products?${params.toString()}`)
      .then(setData)
      .catch(() => showToast('Failed to load products', 'error'))
      .finally(() => setLoading(false));
  }, [page, debounced, showToast]);

  useEffect(() => setPage(1), [debounced]);
  useEffect(() => load(), [load]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await apiFetch(`/api/admin/products/${pendingDelete.id}`, { method: 'DELETE' });
      showToast('Product deleted', 'success');
      setPendingDelete(null);
      load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to delete', 'error');
      setPendingDelete(null);
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Products" description={data ? `${data.total} products` : undefined}>
        <Link href="/admin/products/new" className="btn-primary">+ New product</Link>
      </AdminHeader>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search products…"
        className="field mb-5 max-w-sm"
      />

      <div className="overflow-x-auto border border-sand bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-sand text-left text-xs uppercase tracking-widest text-ink-muted">
              <th className="px-5 py-3 font-medium">Product</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Price</th>
              <th className="px-3 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-sand/60">
                  <td colSpan={5} className="px-5 py-4"><div className="skeleton h-5 w-full" /></td>
                </tr>
              ))
            ) : !data || data.products.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">No products found.</td>
              </tr>
            ) : (
              data.products.map((p) => (
                <tr key={p.id} className="border-b border-sand/60 last:border-none">
                  <td className="px-5 py-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-ink-muted">
                      {p.featured && 'Featured · '}{p.sizes.length} sizes · {p.colors.length} colours
                    </div>
                  </td>
                  <td className="px-3 py-3 text-ink-muted">{p.category?.name ?? '—'}</td>
                  <td className="px-3 py-3">
                    {p.salePrice != null ? (
                      <span className="text-accent">{formatPrice(p.salePrice)}</span>
                    ) : (
                      formatPrice(p.price)
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <span className={p.stock === 0 ? 'font-semibold text-accent' : p.stock <= 10 ? 'text-accent' : ''}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/products/${p.id}/edit`} className="text-xs uppercase tracking-widest hover:text-accent">
                      Edit
                    </Link>
                    <button
                      onClick={() => setPendingDelete(p)}
                      className="ml-4 text-xs uppercase tracking-widest text-ink-muted hover:text-accent"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="border border-sand px-4 py-2 text-xs uppercase tracking-widest disabled:opacity-40">Prev</button>
          <span className="text-sm text-ink-muted">Page {data.page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="border border-sand px-4 py-2 text-xs uppercase tracking-widest disabled:opacity-40">Next</button>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete product?"
        message={pendingDelete ? `“${pendingDelete.name}” will be permanently removed.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
