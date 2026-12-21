/**
 * Reusable image display customization utilities for Craftlane.
 *
 * Non-destructive metadata encoding:
 * To preserve the existing deployed Firestore security rules and schema without
 * requiring a rules change or data migration, optional display settings are
 * stored in a compact `#cl-display=...` URL fragment. Browsers never send URL
 * fragments to remote image servers, so original remote files remain untouched.
 */

export type ImageFitMode = 'contain' | 'cover' | 'fill';

export type ImageAspectRatio =
  | 'original'
  | '16:9'
  | '4:3'
  | '3:2'
  | '1:1'
  | 'a4-portrait'
  | 'a4-landscape'
  | 'custom';

export type ImageObjectPosition = 'center' | 'top' | 'bottom' | 'left' | 'right';

export interface ImageDisplaySettings {
  fit: ImageFitMode;
  aspectRatio: ImageAspectRatio;
  customWidth?: number;
  customHeight?: number;
  position: ImageObjectPosition;
}

export const DEFAULT_IMAGE_DISPLAY: ImageDisplaySettings = {
  fit: 'cover',
  aspectRatio: '4:3',
  customWidth: 16,
  customHeight: 9,
  position: 'center',
};

export const FIT_MODE_OPTIONS: { value: ImageFitMode; label: string; hint: string }[] = [
  { value: 'contain', label: 'Contain', hint: 'Shows the entire image without cropping' },
  { value: 'cover', label: 'Cover', hint: 'Fills the frame and may crop edges' },
  { value: 'fill', label: 'Fill (stretches image)', hint: 'Stretches the image to fill the frame' },
];

export const ASPECT_RATIO_OPTIONS: { value: ImageAspectRatio; label: string; cssRatio?: string }[] = [
  { value: 'original', label: 'Original' },
  { value: '16:9', label: '16:9', cssRatio: '16 / 9' },
  { value: '4:3', label: '4:3', cssRatio: '4 / 3' },
  { value: '3:2', label: '3:2', cssRatio: '3 / 2' },
  { value: '1:1', label: '1:1', cssRatio: '1 / 1' },
  { value: 'a4-portrait', label: 'A4 Portrait', cssRatio: '210 / 297' },
  { value: 'a4-landscape', label: 'A4 Landscape', cssRatio: '297 / 210' },
  { value: 'custom', label: 'Custom' },
];

export const OBJECT_POSITION_OPTIONS: { value: ImageObjectPosition; label: string }[] = [
  { value: 'center', label: 'Center' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

const VALID_FITS = new Set<ImageFitMode>(['contain', 'cover', 'fill']);
const VALID_RATIOS = new Set<ImageAspectRatio>([
  'original',
  '16:9',
  '4:3',
  '3:2',
  '1:1',
  'a4-portrait',
  'a4-landscape',
  'custom',
]);
const VALID_POSITIONS = new Set<ImageObjectPosition>([
  'center',
  'top',
  'bottom',
  'left',
  'right',
]);

const FRAGMENT_PREFIX = 'cl-display=';

function clampDimension(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.min(10000, Math.max(1, Math.round(num * 100) / 100));
}

export function getObjectFitClass(fit: ImageFitMode): string {
  switch (fit) {
    case 'contain':
      return 'object-contain';
    case 'fill':
      return 'object-fill';
    case 'cover':
    default:
      return 'object-cover';
  }
}

export function getObjectPositionClass(position: ImageObjectPosition): string {
  switch (position) {
    case 'top':
      return 'object-top';
    case 'bottom':
      return 'object-bottom';
    case 'left':
      return 'object-left';
    case 'right':
      return 'object-right';
    case 'center':
    default:
      return 'object-center';
  }
}

/**
 * Returns the CSS aspect-ratio string for the container, or null when the
 * image should keep its natural/original aspect ratio.
 */
export function resolveCssAspectRatio(
  settings: ImageDisplaySettings | null | undefined,
  fallbackCssRatio: string
): string | null {
  if (!settings) return fallbackCssRatio;
  switch (settings.aspectRatio) {
    case 'original':
      return null;
    case '16:9':
      return '16 / 9';
    case '4:3':
      return '4 / 3';
    case '3:2':
      return '3 / 2';
    case '1:1':
      return '1 / 1';
    case 'a4-portrait':
      return '210 / 297';
    case 'a4-landscape':
      return '297 / 210';
    case 'custom': {
      const w = clampDimension(settings.customWidth, 16);
      const h = clampDimension(settings.customHeight, 9);
      return `${w} / ${h}`;
    }
    default:
      return fallbackCssRatio;
  }
}

export function parseImageUrlAndDisplay(raw?: string | null): {
  url: string;
  settings: ImageDisplaySettings | null;
} {
  if (!raw) return { url: '', settings: null };
  const trimmed = raw.trim();
  if (!trimmed) return { url: '', settings: null };

  const hashIndex = trimmed.indexOf('#');
  if (hashIndex === -1) {
    return { url: trimmed, settings: null };
  }

  const baseUrl = trimmed.slice(0, hashIndex);
  const rawHash = trimmed.slice(hashIndex + 1);
  const parts = rawHash.split('&').filter(Boolean);

  let encodedSettings: string | null = null;
  const otherParts: string[] = [];

  for (const part of parts) {
    if (part.startsWith(FRAGMENT_PREFIX)) {
      encodedSettings = part.slice(FRAGMENT_PREFIX.length);
    } else {
      otherParts.push(part);
    }
  }

  const cleanUrl = otherParts.length > 0 ? `${baseUrl}#${otherParts.join('&')}` : baseUrl;
  if (!encodedSettings) {
    return { url: trimmed, settings: null };
  }

  const parsed: Partial<ImageDisplaySettings> = {};
  for (const token of encodedSettings.split(',')) {
    const [key, val] = token.split(':');
    if (!key || !val) continue;
    if (key === 'f' && VALID_FITS.has(val as ImageFitMode)) {
      parsed.fit = val as ImageFitMode;
    } else if (key === 'a' && VALID_RATIOS.has(val as ImageAspectRatio)) {
      parsed.aspectRatio = val as ImageAspectRatio;
    } else if (key === 'p' && VALID_POSITIONS.has(val as ImageObjectPosition)) {
      parsed.position = val as ImageObjectPosition;
    } else if (key === 'w') {
      const n = Number(val);
      if (Number.isFinite(n) && n >= 1 && n <= 10000) parsed.customWidth = n;
    } else if (key === 'h') {
      const n = Number(val);
      if (Number.isFinite(n) && n >= 1 && n <= 10000) parsed.customHeight = n;
    }
  }

  if (!parsed.fit && !parsed.aspectRatio && !parsed.position) {
    return { url: cleanUrl, settings: null };
  }

  return {
    url: cleanUrl,
    settings: {
      fit: parsed.fit ?? DEFAULT_IMAGE_DISPLAY.fit,
      aspectRatio: parsed.aspectRatio ?? DEFAULT_IMAGE_DISPLAY.aspectRatio,
      customWidth: parsed.customWidth ?? DEFAULT_IMAGE_DISPLAY.customWidth,
      customHeight: parsed.customHeight ?? DEFAULT_IMAGE_DISPLAY.customHeight,
      position: parsed.position ?? DEFAULT_IMAGE_DISPLAY.position,
    },
  };
}

/**
 * Encodes optional display settings onto a validated URL fragment without
 * altering the remote image URL sent to servers.
 */
export function encodeImageUrlWithDisplay(
  rawUrl: string,
  settings: ImageDisplaySettings | null
): string {
  const { url: cleanUrl } = parseImageUrlAndDisplay(rawUrl);
  if (!cleanUrl) return '';
  if (!settings) return cleanUrl;

  const tokens = [
    `f:${settings.fit}`,
    `a:${settings.aspectRatio}`,
    `p:${settings.position}`,
  ];
  if (settings.aspectRatio === 'custom') {
    tokens.push(`w:${clampDimension(settings.customWidth, 16)}`);
    tokens.push(`h:${clampDimension(settings.customHeight, 9)}`);
  }

  const separator = cleanUrl.includes('#') ? '&' : '#';
  return `${cleanUrl}${separator}${FRAGMENT_PREFIX}${tokens.join(',')}`;
}

export function isSameAsFallbackDisplay(
  settings: ImageDisplaySettings | null,
  fallbackRatio: ImageAspectRatio
): boolean {
  if (!settings) return true;
  return (
    settings.fit === 'cover' &&
    settings.position === 'center' &&
    settings.aspectRatio === fallbackRatio
  );
}

export function describeDisplaySettings(settings: ImageDisplaySettings): string {
  const fitLabel = FIT_MODE_OPTIONS.find((o) => o.value === settings.fit)?.label ?? settings.fit;
  const posLabel =
    OBJECT_POSITION_OPTIONS.find((o) => o.value === settings.position)?.label ?? settings.position;
  const ratioLabel =
    settings.aspectRatio === 'custom'
      ? `${clampDimension(settings.customWidth, 16)}:${clampDimension(settings.customHeight, 9)}`
      : ASPECT_RATIO_OPTIONS.find((o) => o.value === settings.aspectRatio)?.label ??
        settings.aspectRatio;
  return `${fitLabel} · ${ratioLabel} · ${posLabel}`;
}
