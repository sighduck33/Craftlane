import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { sanitizeHttpUrl } from '../utils/links';
import {
  getObjectFitClass,
  getObjectPositionClass,
  parseImageUrlAndDisplay,
  resolveCssAspectRatio,
  type ImageDisplaySettings,
} from '../utils/imageDisplay';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  display?: ImageDisplaySettings | null;
}

/**
 * Renders validated image URLs safely with referrerPolicy, optional display
 * customization (object-fit / object-position), and an intentional studio fallback.
 */
export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
  display,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const parsed = parseImageUrlAndDisplay(src);
  const validSrc = sanitizeHttpUrl(parsed.url);
  const activeDisplay = display ?? parsed.settings;

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  if (!validSrc || failed) {
    return (
      <div
        className="w-full h-full min-h-[120px] bg-[var(--color-canvas-subtle)] flex flex-col items-center justify-center p-6 text-center text-[var(--color-ink-subtle)]"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-5 h-5 mb-2 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium max-w-[200px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const fitClass = activeDisplay ? getObjectFitClass(activeDisplay.fit) : '';
  const posClass = activeDisplay ? getObjectPositionClass(activeDisplay.position) : '';

  const resolvedClass = activeDisplay
    ? `${className
        .replace(/\bobject-(contain|cover|fill|none|scale-down)\b/g, '')
        .replace(/\bobject-(center|top|bottom|left|right)\b/g, '')
        .trim()} ${fitClass} ${posClass}`.trim()
    : className;

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={resolvedClass}
    />
  );
}

interface FramedImageProps {
  src?: string | null;
  alt: string;
  fallbackAspectRatio?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  display?: ImageDisplaySettings | null;
  containerClassName?: string;
  imgClassName?: string;
}

/**
 * Responsive container + SafeImage wrapper that honors saved or overridden
 * aspect ratio, object-fit, and object-position settings across desktop and mobile.
 * Falls back gracefully to the existing layout ratio when no custom settings exist.
 */
export function FramedImage({
  src,
  alt,
  fallbackAspectRatio = '4 / 3',
  fallbackLabel,
  loading = 'lazy',
  display,
  containerClassName = '',
  imgClassName = '',
}: FramedImageProps) {
  const parsed = parseImageUrlAndDisplay(src);
  const activeDisplay = display ?? parsed.settings;
  const cssAspectRatio = resolveCssAspectRatio(activeDisplay, fallbackAspectRatio);

  if (cssAspectRatio === null) {
    // Original aspect ratio: let the image flow at its natural proportions.
    return (
      <div
        className={`w-full overflow-hidden bg-[var(--color-canvas-subtle)] ${containerClassName}`}
      >
        <SafeImage
          src={src}
          alt={alt}
          fallbackLabel={fallbackLabel}
          loading={loading}
          display={activeDisplay}
          className={`w-full h-auto block ${imgClassName}`.trim()}
        />
      </div>
    );
  }

  return (
    <div
      style={{ aspectRatio: cssAspectRatio }}
      className={`w-full overflow-hidden bg-[var(--color-canvas-subtle)] ${containerClassName}`}
    >
      <SafeImage
        src={src}
        alt={alt}
        fallbackLabel={fallbackLabel}
        loading={loading}
        display={activeDisplay}
        className={`w-full h-full object-cover ${imgClassName}`.trim()}
      />
    </div>
  );
}
