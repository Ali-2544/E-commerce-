'use client';

import Image, { type ImageProps } from 'next/image';
import { useState } from 'react';
import { isAllowedImageHost } from '@/image-hosts';
import { cn } from '@/lib/utils';

// Drop-in replacement for next/image for any image whose URL comes from the
// database (i.e. typed in by an admin).
//
// It solves two failure modes that would otherwise break the page:
//
// 1. Unconfigured host — next/image THROWS an unrecoverable render error for a
//    host missing from next.config.js, killing the whole route. Admins can paste
//    a URL from any shop, so we can't know hosts ahead of time. For hosts not on
//    the optimize allowlist we set `unoptimized`, which makes Next skip the
//    loader (and its host check) and emit a plain <img> src.
// 2. Dead URL — a 404/broken link renders a torn-image icon. We swap in a quiet
//    branded fallback instead.

function canOptimize(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return true; // static import — always fine
  if (src.startsWith('/')) return true; // same-origin (e.g. /uploads/…)
  try {
    return isAllowedImageHost(new URL(src).hostname);
  } catch {
    return false; // not a parseable absolute URL
  }
}

function isRenderable(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return true;
  if (src.trim() === '') return false;
  if (src.startsWith('/')) return true;
  try {
    const { protocol } = new URL(src);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export function SafeImage({ className, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);

  // Empty/malformed src, or a load error → branded fallback, never a crash.
  if (!isRenderable(props.src) || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn('flex items-center justify-center bg-sand', props.fill && 'absolute inset-0', className)}
      >
        <span className="font-display text-[10px] uppercase tracking-[0.25em] text-ink-muted">
          Atelier
        </span>
      </div>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      className={className}
      unoptimized={props.unoptimized ?? !canOptimize(props.src)}
      onError={() => setFailed(true)}
    />
  );
}
