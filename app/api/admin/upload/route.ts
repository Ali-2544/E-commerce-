import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { put } from '@vercel/blob';
import { requireAdmin } from '@/lib/session';
import { errorResponse, handleApiError, jsonResponse } from '@/lib/api';
import { UPLOAD_DIR, EXT_BY_MIME } from '@/lib/uploads';

// POST /api/admin/upload — accepts a single image file and returns its URL.
//
// Storage backend is chosen at runtime:
//   • BLOB_READ_WRITE_TOKEN present (Vercel with a Blob store) → Vercel Blob.
//     Required in production: Vercel's filesystem is ephemeral and read-only,
//     so disk writes would vanish between requests.
//   • Otherwise (local dev) → <cwd>/uploads, served by app/uploads/[file].
//
// Either way the client contract is identical: { url }.

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return errorResponse('No file provided', 400, 'NO_FILE');
    }

    const ext = EXT_BY_MIME[file.type];
    if (!ext) {
      return errorResponse(
        'Unsupported file type. Use JPEG, PNG, WebP, AVIF or GIF.',
        415,
        'UNSUPPORTED_TYPE',
      );
    }

    if (file.size > MAX_BYTES) {
      return errorResponse('File is too large (max 5 MB)', 413, 'FILE_TOO_LARGE');
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    // Extension comes from the sniffed MIME type, never the uploaded filename.
    const filename = `${randomUUID()}.${ext}`;

    // --- Production: Vercel Blob ---
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${filename}`, bytes, {
        access: 'public',
        contentType: file.type,
        addRandomSuffix: false, // filename is already a unique UUID
      });
      return jsonResponse({ url: blob.url }, 201);
    }

    // --- Local dev: disk ---
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, filename), bytes);
    return jsonResponse({ url: `/uploads/${filename}` }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

// Handles multipart uploads per request; never cache or prerender.
export const dynamic = 'force-dynamic';
