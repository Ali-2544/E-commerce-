'use client';

import { SafeImage } from '@/components/ui/SafeImage';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : [''];

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {/* thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-3 lg:flex-col">
          {safeImages.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn(
                'relative h-20 w-16 shrink-0 overflow-hidden bg-sand transition-opacity lg:h-24 lg:w-20',
                active === i ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100',
              )}
              aria-label={`View image ${i + 1}`}
            >
              {src && <SafeImage src={src} alt="" fill sizes="80px" className="object-cover" />}
            </button>
          ))}
        </div>
      )}

      {/* main image */}
      <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-sand">
        {safeImages[active] && (
          <SafeImage
            src={safeImages[active]}
            alt={name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        )}
      </div>
    </div>
  );
}
