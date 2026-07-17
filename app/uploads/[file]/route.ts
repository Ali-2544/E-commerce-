import { NextRequest, NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR, MIME_BY_EXT, isSafeUploadName } from '@/lib/uploads';

// GET /uploads/<file> — serves an admin-uploaded image from disk.
//
// This exists because `next start` snapshots /public at boot, so runtime uploads
// placed there 404 until a restart. Reading from disk per request avoids that.
// Public by design: product images are public content.

export async function GET(
  _req: NextRequest,
  { params }: { params: { file: string } },
) {
  const name = params.file;

  // Reject anything that isn't exactly a `<uuid>.<ext>` we wrote ourselves.
  // This is what prevents `..%2F..%2F.env` style traversal.
  if (!isSafeUploadName(name)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const filePath = path.join(UPLOAD_DIR, name);

  // Defense in depth: the resolved path must still sit inside UPLOAD_DIR.
  if (!path.resolve(filePath).startsWith(path.resolve(UPLOAD_DIR))) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) return new NextResponse('Not found', { status: 404 });

    const data = await readFile(filePath);
    const ext = name.split('.').pop()!.toLowerCase();

    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': MIME_BY_EXT[ext] ?? 'application/octet-stream',
        'Content-Length': String(info.size),
        // Filenames are content-addressed by UUID and never reused, so this is
        // safe to cache indefinitely.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}

export const dynamic = 'force-dynamic';
