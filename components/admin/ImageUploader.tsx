'use client';

import { useRef, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';
import { useToast } from '@/lib/store/toast';
import { ApiClientError } from '@/lib/fetcher';

// Image list editor: paste a URL or upload from the device.
// Uploaded files are stored under /public/uploads and referenced by a
// same-origin path, so they need no remote-host configuration.
export function ImageUploader({
  images,
  onChange,
  max = 8,
  label = 'Image URLs',
  hint = 'The first image is the main product photo; the second shows on hover.',
}: {
  images: string[];
  onChange: (next: string[]) => void;
  max?: number;
  label?: string;
  hint?: string;
}) {
  const showToast = useToast((s) => s.show);
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const setAt = (i: number, v: string) => onChange(images.map((img, idx) => (idx === i ? v : img)));
  const removeAt = (i: number) => onChange(images.filter((_, idx) => idx !== i));
  const addRow = () => onChange([...images, '']);

  const uploadFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    // Fill blank rows first, then append — respecting the max.
    const room = max - images.filter((i) => i.trim()).length;
    if (room <= 0) {
      showToast(`You can add at most ${max} images`, 'error');
      return;
    }

    setUploading(true);
    const uploaded: string[] = [];
    try {
      for (const file of list.slice(0, room)) {
        const body = new FormData();
        body.append('file', file);
        // Note: no Content-Type header — the browser sets the multipart boundary.
        const res = await fetch('/api/admin/upload', { method: 'POST', body });
        const json = await res.json();
        if (!res.ok) {
          throw new ApiClientError(
            json?.error?.message ?? 'Upload failed',
            res.status,
            json?.error?.code ?? 'ERROR',
          );
        }
        uploaded.push(json.url);
      }

      const next = [...images];
      for (const url of uploaded) {
        const blank = next.findIndex((v) => !v.trim());
        if (blank !== -1) next[blank] = url;
        else next.push(url);
      }
      onChange(next);
      showToast(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label className="field-label mb-0">{label}</label>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="text-xs uppercase tracking-widest text-accent hover:underline disabled:opacity-50"
          >
            {uploading ? 'Uploading…' : '↑ Upload from device'}
          </button>
          {max > 1 && (
            <button
              type="button"
              onClick={addRow}
              disabled={images.length >= max}
              className="text-xs uppercase tracking-widest text-accent hover:underline disabled:opacity-50"
            >
              + Add image
            </button>
          )}
        </div>
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        multiple
        hidden
        onChange={(e) => e.target.files && uploadFiles(e.target.files)}
      />

      {/* drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files?.length) uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInput.current?.click()}
        className={`mb-3 cursor-pointer border border-dashed px-4 py-5 text-center text-xs transition-colors ${
          dragging ? 'border-ink bg-sand/50 text-ink' : 'border-sand text-ink-muted hover:border-ink/50'
        }`}
      >
        {uploading ? 'Uploading…' : 'Drop images here, or click to choose files (JPEG/PNG/WebP/AVIF/GIF, max 5 MB)'}
      </div>

      <div className="space-y-2">
        {images.map((img, i) => (
          <div key={i} className="flex items-center gap-2">
            {/* preview */}
            <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-sand">
              {img.trim() ? (
                <SafeImage src={img} alt="" fill sizes="40px" className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-[9px] text-ink-muted">—</div>
              )}
            </div>
            <input
              value={img}
              onChange={(e) => setAt(i, e.target.value)}
              placeholder="https://… or upload from device"
              className="field flex-1"
            />
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="px-2 text-ink-muted hover:text-accent"
                aria-label="Remove image"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {hint && <p className="mt-2 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}
