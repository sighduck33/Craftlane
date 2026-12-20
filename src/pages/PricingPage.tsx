import { useContent } from '../context/ContentContext';
import { EmptyState } from '../components/EmptyState';
import { ButtonLink } from '../components/Button';
import { formatPriceDisplay, pricingTypeLabel } from '../utils/validation';

export function PricingPage() {
  const { pricing, settings, loading, status } = useContent();
  const visiblePricing = pricing
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="mt-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          Transparent fixed rates, starting prices, and custom quotations maintained directly from the Craftlane admin dashboard.
        </p>
      </div>

      <div className="mt-12">
        {loading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-24 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        ) : visiblePricing.length > 0 ? (
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
            {visiblePricing.map((item) => (
              <div
                key={item.id}
                className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-6">
                  <p className="text-xs text-[var(--color-ink-subtle)]">
                    {pricingTypeLabel(item.pricingType)}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-[var(--color-ink)]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    {item.description}
                  </p>
                  {item.notes && (
                    <p className="mt-2 text-xs text-[var(--color-ink-subtle)]">{item.notes}</p>
                  )}
                </div>
                <div className="md:col-span-3 md:text-right">
                  <p className="font-mono-tabular text-lg font-semibold text-[var(--color-ink)]">
                    {formatPriceDisplay(item)}
                  </p>
                </div>
                <div className="md:col-span-3 md:text-right">
                  <ButtonLink
                    to={`/contact?service=${encodeURIComponent(item.title)}`}
                    variant="secondary"
                    size="sm"
                  >
                    Request quote
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No pricing entries configured yet"
            description={
              status.state === 'unconfigured'
                ? 'Connect Firebase Firestore to manage fixed prices, starting prices, and custom quotations without rebuilding the site.'
                : 'No visible pricing entries have been added yet. Add rates inside the admin dashboard.'
            }
            action={
              <>
                <ButtonLink to="/admin" variant="secondary" size="sm">
                  Go to admin setup
                </ButtonLink>
                <ButtonLink to="/contact" size="sm">
                  Request a custom quote
                </ButtonLink>
              </>
            }
          />
        )}
      </div>

      {/* Custom requirements note */}
      <div className="mt-10 border border-[var(--color-border)] bg-[var(--color-canvas-subtle)] rounded-lg px-6 py-6 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[var(--color-ink-muted)] max-w-2xl leading-relaxed">
          {settings.customQuoteNote}
        </p>
        <ButtonLink to="/contact" size="sm">
          Contact for custom quote
        </ButtonLink>
      </div>
    </div>
  );
}
