import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react';
import type { Project } from '../types';
import { sanitizeHttpUrl } from '../utils/links';
import { FramedImage } from './SafeImage';
import { ButtonLink } from './Button';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const safeImages = project.images
    .map((url) => sanitizeHttpUrl(url))
    .filter((url): url is string => Boolean(url));
  const externalUrl = sanitizeHttpUrl(project.projectUrl);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (safeImages.length > 1) {
        if (event.key === 'ArrowRight') {
          setImageIndex((idx) => (idx + 1) % safeImages.length);
        }
        if (event.key === 'ArrowLeft') {
          setImageIndex((idx) => (idx - 1 + safeImages.length) % safeImages.length);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, safeImages.length]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[var(--color-surface)] rounded-lg border border-[var(--color-border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
          <div className="min-w-0">
            <p className="text-xs text-[var(--color-ink-subtle)] truncate">
              {project.category}
              {project.featured ? ' · Featured' : ''}
            </p>
            <h2 id="project-modal-title" className="text-xl font-semibold truncate">
              {project.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-10 h-10 rounded-md inline-flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-canvas-subtle)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="relative w-full">
            <FramedImage
              src={safeImages[imageIndex]}
              alt={`${project.title} preview ${imageIndex + 1}`}
              fallbackAspectRatio="16 / 10"
              fallbackLabel={project.title}
              loading="eager"
              containerClassName="rounded-md"
            />
            {safeImages.length > 1 && (
              <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-[var(--color-surface)]/95 rounded-md border border-[var(--color-border)] p-1">
                <button
                  type="button"
                  onClick={() =>
                    setImageIndex((idx) => (idx - 1 + safeImages.length) % safeImages.length)
                  }
                  aria-label="Previous image"
                  className="w-9 h-9 inline-flex items-center justify-center rounded hover:bg-[var(--color-canvas-subtle)] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-tabular px-2 text-[var(--color-ink)]">
                  {imageIndex + 1} / {safeImages.length}
                </span>
                <button
                  type="button"
                  onClick={() => setImageIndex((idx) => (idx + 1) % safeImages.length)}
                  aria-label="Next image"
                  className="w-9 h-9 inline-flex items-center justify-center rounded hover:bg-[var(--color-canvas-subtle)] cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3 max-w-2xl">
            <p className="text-base font-medium text-[var(--color-ink)]">
              {project.shortDescription}
            </p>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed whitespace-pre-line">
              {project.fullDescription}
            </p>
            {project.technologies && project.technologies.length > 0 && (
              <p className="pt-2 text-xs text-[var(--color-ink-subtle)]">
                Tools: {project.technologies.join(' · ')}
              </p>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--color-border)] flex flex-wrap items-center gap-3">
            <ButtonLink to="/contact">Enquire about similar work</ButtonLink>
            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md border border-[var(--color-border-strong)] text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors min-h-[40px]"
              >
                Open project link
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
