import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { sanitizeHttpUrl } from '../utils/links';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Renders validated image URLs safely with referrerPolicy and an intentional studio fallback
 * so the layout never displays broken browser image frames.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = sanitizeHttpUrl(src);

  if (!validSrc || failed) {
    return (
      <div
        className="w-full h-full bg-[var(--color-canvas-subtle)] flex flex-col items-center justify-center p-6 text-center text-[var(--color-ink-subtle)]"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-5 h-5 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium max-w-[180px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
