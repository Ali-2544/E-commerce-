'use client';

import { SafeImage } from '@/components/ui/SafeImage';
import { useEffect, useState, useCallback } from 'react';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import { useToast } from '@/lib/store/toast';
import type { CategoryDTO } from '@/lib/types';
import { AdminHeader } from './AdminHeader';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageUploader } from './ImageUploader';

export function CategoriesClient() {
  const showToast = useToast((s) => s.show);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [creating, setCreating] = useState(false);

  const [editing, setEditing] = useState<CategoryDTO | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CategoryDTO | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<{ categories: CategoryDTO[] }>('/api/admin/categories')
      .then((res) => setCategories(res.categories))
      .catch(() => showToast('Failed to load categories', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  useEffect(() => load(), [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image.trim()) {
      showToast('Add a category image (paste a URL or upload one)', 'error');
      return;
    }
    setCreating(true);
    try {
      await apiFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name, image }),
      });
      showToast('Category created', 'success');
      setName('');
      setImage('');
      load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to create', 'error');
    } finally {
      setCreating(false);
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    try {
      await apiFetch(`/api/admin/categories/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: editing.name, image: editing.image }),
      });
      showToast('Category updated', 'success');
      setEditing(null);
      load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to update', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await apiFetch(`/api/admin/categories/${pendingDelete.id}`, { method: 'DELETE' });
      showToast('Category deleted', 'success');
      setPendingDelete(null);
      load();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to delete', 'error');
      setPendingDelete(null);
    }
  };

  return (
    <div className="p-6 lg:p-10">
      <AdminHeader title="Categories" description="Organise the catalogue." />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* list */}
        <div className="border border-sand bg-white">
          {loading ? (
            <div className="space-y-2 p-5">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14" />)}
            </div>
          ) : (
            <ul className="divide-y divide-sand">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center gap-4 p-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-sand">
                    {c.image && <SafeImage src={c.image} alt={c.name} fill sizes="56px" className="object-cover" />}
                  </div>
                  {editing?.id === c.id ? (
                    <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                      <input
                        value={editing.name}
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        className="field flex-1 py-2"
                      />
                      <input
                        value={editing.image}
                        onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                        className="field flex-1 py-2"
                        placeholder="Image URL"
                      />
                    </div>
                  ) : (
                    <div className="flex-1">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-ink-muted">/{c.slug} · {c.productCount ?? 0} products</p>
                    </div>
                  )}

                  <div className="flex shrink-0 items-center gap-3">
                    {editing?.id === c.id ? (
                      <>
                        <button onClick={saveEdit} className="text-xs uppercase tracking-widest text-accent hover:underline">Save</button>
                        <button onClick={() => setEditing(null)} className="text-xs uppercase tracking-widest text-ink-muted">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => setEditing(c)} className="text-xs uppercase tracking-widest hover:text-accent">Edit</button>
                        <button onClick={() => setPendingDelete(c)} className="text-xs uppercase tracking-widest text-ink-muted hover:text-accent">Delete</button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* create */}
        <form onSubmit={create} className="h-fit border border-sand bg-white p-6">
          <h2 className="font-display text-lg font-semibold">New category</h2>
          <label className="field-label mt-4">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="field" />
          <div className="mt-4">
            <ImageUploader
              images={[image]}
              onChange={(next) => setImage(next[0] ?? '')}
              max={1}
              label="Category image"
              hint="Shown on the homepage category grid and the category banner."
            />
          </div>
          <button type="submit" disabled={creating} className="btn-primary mt-5 w-full">
            {creating ? 'Creating…' : 'Create category'}
          </button>
        </form>
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete category?"
        message={pendingDelete ? `“${pendingDelete.name}” will be removed. Categories with products cannot be deleted.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
