import path from 'path';

// Uploaded images are stored OUTSIDE /public on purpose.
//
// `next start` resolves the list of files under /public when the server boots,
// so a file written there at runtime 404s until the server restarts. Instead we
// write to <cwd>/uploads and serve it through app/uploads/[file]/route.ts, which
// reads from disk per request. The public URL is still same-origin (/uploads/…),
// so next/image can optimize it with no remote-host configuration.

export const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

// Extension is derived from the sniffed MIME type, never from the user-supplied
// filename — that avoids path traversal and disguised executables.
export const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

export const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
};

// Stored files are always `<uuid>.<ext>`. Anything else is rejected before it
// touches the filesystem, so "../../.env" style names can never resolve.
const SAFE_NAME = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp|avif|gif)$/i;

export function isSafeUploadName(name: string): boolean {
  return SAFE_NAME.test(name);
}
