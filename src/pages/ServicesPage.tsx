import { ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { EmptyState } from '../components/EmptyState';
import { ButtonLink } from '../components/Button';
import { SafeImage } from '../components/SafeImage';

export function ServicesPage() {
  const { services, loading, status } = useContent();
  const visibleServices = services
    .filter((service) => service.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Services</h1>
        <p className="mt-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          Clear descriptions of every service offered by Craftlane. Reach out directly if you need a custom scope or combined deliverables.
        </p>
      </div>

      <div className="mt-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-56 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        ) : visibleServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visibleServices.map((service, index) => (
              <article
                key={service.id}
                className="flex flex-col border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg overflow-hidden"
              >
                {service.imageUrl && (
                  <div className="aspect-[16/9] bg-[var(--color-canvas-subtle)] border-b border-[var(--color-border)]">
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.title}
                      fallbackLabel={service.title}
                    />
                  </div>
                )}
                <div className="p-6 sm:p-8 flex flex-col flex-1">
                  <p className="text-xs font-mono-tabular text-[var(--color-ink-subtle)]">
                    Service {String(index + 1).padStart(2, '0')}
                    {service.turnaroundNote ? ` · ${service.turnaroundNote}` : ''}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
                    {service.title}
                  </h2>
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    {service.description}
                  </p>
                  {service.deliverables && service.deliverables.length > 0 && (
                    <ul className="mt-5 pt-5 border-t border-[var(--color-border)] space-y-2 text-sm text-[var(--color-ink-muted)]">
                      {service.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-6">
                    <ButtonLink
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      variant="secondary"
                      size="sm"
                    >
                      Enquire about this service
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No services published yet"
            description={
              status.state === 'unconfigured'
                ? 'Connect Firebase Firestore and add your real service offerings through the admin dashboard. No placeholder services are hardcoded.'
                : 'No visible services have been created yet. Open the admin dashboard to add services.'
            }
            action={
              <>
                <ButtonLink to="/admin" variant="secondary" size="sm">
                  Go to admin setup
                </ButtonLink>
                <ButtonLink to="/contact" size="sm">
                  Ask about a project
                </ButtonLink>
              </>
            }
          />
        )}
      </div>
    </div>
  );
}
