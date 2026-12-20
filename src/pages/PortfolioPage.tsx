import { useMemo, useState } from 'react';
import { useContent } from '../context/ContentContext';
import { EmptyState } from '../components/EmptyState';
import { ButtonLink } from '../components/Button';
import { SafeImage } from '../components/SafeImage';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import type { Project } from '../types';

export function PortfolioPage() {
  const { projects, loading, error, status } = useContent();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const publishedProjects = useMemo(
    () => projects.filter((project) => project.published),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    publishedProjects.forEach((p) => {
      if (p.category?.trim()) unique.add(p.category.trim());
    });
    return ['All', ...Array.from(unique)];
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? publishedProjects
        : publishedProjects.filter((p) => p.category.trim() === selectedCategory);

    // Highlight featured items first
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [publishedProjects, selectedCategory]);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Portfolio</h1>
        <p className="mt-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          Browse published projects created by Craftlane. Select any project to inspect additional images and details.
        </p>
      </div>

      {categories.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-8 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--color-canvas-subtle)] border border-[var(--color-border)]"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-10">
        {error && (
          <div className="mb-6 rounded-md border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[4/3] rounded-lg bg-[var(--color-canvas-subtle)]" />
                <div className="h-3.5 w-24 bg-[var(--color-canvas-subtle)] rounded" />
                <div className="h-5 w-3/4 bg-[var(--color-canvas-subtle)] rounded" />
              </div>
            ))}
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => setActiveProject(project)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas-subtle)]">
                  <SafeImage
                    src={project.images[0]}
                    alt={project.title}
                    fallbackLabel={project.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-1">
                  <p className="text-xs text-[var(--color-ink-subtle)]">
                    {project.category}
                    {project.featured ? ' · Featured' : ''}
                  </p>
                  <h2 className="text-lg font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                    {project.title}
                  </h2>
                  <p className="text-sm text-[var(--color-ink-muted)] line-clamp-2 leading-relaxed">
                    {project.shortDescription}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No portfolio projects available yet"
            description={
              status.state === 'unconfigured'
                ? 'Connect Firebase Firestore and add your real projects from the admin dashboard. Craftlane does not display fabricated portfolio entries.'
                : 'No published projects match the selected filter yet. Add and publish projects from the admin dashboard.'
            }
            action={
              <>
                <ButtonLink to="/admin" variant="secondary" size="sm">
                  Go to admin setup
                </ButtonLink>
                <ButtonLink to="/contact" size="sm">
                  Send an enquiry
                </ButtonLink>
              </>
            }
          />
        )}
      </div>

      {activeProject && (
        <ProjectDetailModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </div>
  );
}
