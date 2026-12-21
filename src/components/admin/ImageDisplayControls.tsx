import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FramedImage } from '../SafeImage';
import {
  ASPECT_RATIO_OPTIONS,
  FIT_MODE_OPTIONS,
  OBJECT_POSITION_OPTIONS,
  describeDisplaySettings,
  type ImageAspectRatio,
  type ImageDisplaySettings,
  type ImageFitMode,
  type ImageObjectPosition,
} from '../../utils/imageDisplay';

interface ImageDisplayControlsProps {
  label?: string;
  previewUrls: string[];
  value: ImageDisplaySettings;
  defaultValue: ImageDisplaySettings;
  onChange: (next: ImageDisplaySettings) => void;
}

/**
 * Reusable image display controls shared across admin forms (Portfolio & Services).
 * Shows Fit mode, Aspect ratio (with Custom width/height), Object position, and a live preview.
 */
export function ImageDisplayControls({
  label = 'Image display settings',
  previewUrls,
  value,
  defaultValue,
  onChange,
}: ImageDisplayControlsProps) {
  const [previewIdx, setPreviewIdx] = useState(0);
  const validPreviewUrls = previewUrls.map((u) => u.trim()).filter(Boolean);
  const activePreviewUrl = validPreviewUrls[previewIdx] ?? validPreviewUrls[0] ?? '';

  const activeFitHint = FIT_MODE_OPTIONS.find((opt) => opt.value === value.fit)?.hint ?? '';

  const selectClass =
    'w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-ink)] min-h-[40px]';

  return (
    <div className="border border-[var(--color-border)] bg-[var(--color-canvas)] rounded-md p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[var(--color-ink)]">{label}</p>
          <p className="text-xs text-[var(--color-ink-subtle)] mt-0.5">
            {describeDisplaySettings(value)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(defaultValue)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer px-2.5 py-1.5 rounded-md hover:bg-[var(--color-canvas-subtle)] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset default
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--color-ink)] mb-1">
            Fit mode
          </label>
          <select
            value={value.fit}
            onChange={(e) => onChange({ ...value, fit: e.target.value as ImageFitMode })}
            className={selectClass}
          >
            {FIT_MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-[var(--color-ink-subtle)] leading-snug">
            {activeFitHint}
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--color-ink)] mb-1">
            Aspect ratio
          </label>
          <select
            value={value.aspectRatio}
            onChange={(e) =>
              onChange({ ...value, aspectRatio: e.target.value as ImageAspectRatio })
            }
            className={selectClass}
          >
            {ASPECT_RATIO_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--color-ink)] mb-1">
            Object position
          </label>
          <select
            value={value.position}
            onChange={(e) =>
              onChange({ ...value, position: e.target.value as ImageObjectPosition })
            }
            className={selectClass}
          >
            {OBJECT_POSITION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {value.aspectRatio === 'custom' && (
        <div className="grid grid-cols-2 gap-4 max-w-sm">
          <div>
            <label className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              Custom width ratio
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              step="any"
              value={value.customWidth ?? ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  customWidth: e.target.value === '' ? undefined : Number(e.target.value),
                })
              }
              placeholder="16"
              className={`${selectClass} tabular-nums`}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              Custom height ratio
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              step="any"
              value={value.customHeight ?? ''}
              onChange={(e) =>
                onChange({
                  ...value,
                  customHeight: e.target.value === '' ? undefined : Number(e.target.value),
                })
              }
              placeholder="9"
              className={`${selectClass} tabular-nums`}
            />
          </div>
        </div>
      )}

      {/* Live Preview */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Live preview</p>
          {validPreviewUrls.length > 1 && (
            <div className="flex items-center gap-1">
              {validPreviewUrls.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPreviewIdx(idx)}
                  className={`px-2 py-0.5 text-[11px] font-mono-tabular rounded cursor-pointer border transition-colors ${
                    (previewIdx >= validPreviewUrls.length ? 0 : previewIdx) === idx
                      ? 'bg-[var(--color-surface)] border-[var(--color-ink)] text-[var(--color-ink)]'
                      : 'border-[var(--color-border)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="max-w-md w-full rounded-md border border-[var(--color-border)] overflow-hidden bg-[var(--color-surface)]">
          <FramedImage
            src={activePreviewUrl}
            alt="Live image display preview"
            fallbackLabel="Enter an HTTPS image URL above to preview"
            display={value}
            loading="eager"
          />
        </div>
      </div>
    </div>
  );
}
