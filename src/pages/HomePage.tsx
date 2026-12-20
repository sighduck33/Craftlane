import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import heroImage from '../assets/images/craftlane_hero_editorial_1797788889057.jpg';
import servicesImage from '../assets/images/craftlane_services_flatlay_1797788888851.jpg';
import portfolioBackdrop from '../assets/images/craftlane_portfolio_backdrop_1797788889969.jpg';
import { useContent } from '../context/ContentContext';
import { ButtonLink } from '../components/Button';
import { SafeImage } from '../components/SafeImage';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { buildWhatsAppUrl, normalizeInstagramUrl } from '../utils/links';
import type { Project } from '../types';

export function HomePage() {
  const { projects, services, settings, loading } = useContent();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const featuredProjects = projects.filter((p) => p.published && p.featured).slice(0, 4);
  const visibleServices = services.filter((s) => s.visible).slice(0, 4);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Craftlane, I would like to discuss a project.'
  );
  const instagramUrl = normalizeInstagramUrl(settings.instagramUrl);

  return (
    <div className="w-full">
      {/* Split Hero Section */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] font-bold leading-[1.06] tracking-tight text-[var(--color-ink)]">
              Clean design for decks, documents &amp; digital craft.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[var(--color-ink-muted)] max-w-xl leading-relaxed">
              {settings.tagline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/portfolio" size="lg">
                View portfolio
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink to="/contact" variant="secondary" size="lg">
                Start an enquiry
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/11] lg:aspect-auto lg:h-full min-h-[300px] w-full overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas-subtle)]">
              <img
                src={heroImage}
                alt="Editorial layout spreads and printed presentation folios on a stone studio desk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Brand Introduction Band */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-12">
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">About {settings.brandName}</h2>
          </div>
          <div className="md:col-span-8">
            <p className="text-lg sm:text-xl text-[var(--color-ink)] leading-relaxed max-w-2xl">
              {settings.introduction}
            </p>
            <p className="mt-4 text-sm text-[var(--color-ink-subtle)]">
              Portfolio entries, services, pricing, and brand details are managed dynamically through the admin dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Portfolio */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--color-border)]">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Featured work</h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Selected projects published and highlighted by Craftlane.
            </p>
          </div>
          <ButtonLink to="/portfolio" variant="ghost" size="sm">
            Browse all projects
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
            {[0, 1].map((idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[4/3] rounded-lg bg-[var(--color-canvas-subtle)]" />
                <div className="h-4 w-32 bg-[var(--color-canvas-subtle)] rounded" />
                <div className="h-6 w-2/3 bg-[var(--color-canvas-subtle)] rounded" />
              </div>
            ))}
          </div>
        ) : featuredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group cursor-pointer flex flex-col"
                onClick={() => setSelectedProject(project)}
              >
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas-subtle)]">
                  <SafeImage
                    src={project.images[0]}
                    alt={project.title}
                    fallbackLabel={project.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-4 flex flex-col gap-1">
                  <p className="text-xs text-[var(--color-ink-subtle)]">
                    {project.category} · Featured
                  </p>
                  <h3 className="text-xl font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[var(--color-ink-muted)] line-clamp-2">
                    {project.shortDescription}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg overflow-hidden">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full bg-[var(--color-canvas-subtle)]">
              <img
                src={portfolioBackdrop}
                alt="Minimalist linen-bound presentation booklets resting on a pale plinth"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-6 sm:p-10">
              <p className="text-xs text-[var(--color-ink-subtle)]">Portfolio placeholder</p>
              <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
                No featured projects published yet
              </h3>
              <p className="mt-3 text-sm text-[var(--color-ink-muted)] max-w-lg leading-relaxed">
                This section automatically displays projects marked as featured and published in your Firestore database. No sample client work has been fabricated here.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink to="/admin" variant="secondary" size="sm">
                  Open admin setup
                </ButtonLink>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Services Overview */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-canvas-subtle)]/60">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Services</h2>
                <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  Explore available services, deliverables, and transparent pricing once added to the Craftlane catalogue.
                </p>
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas-subtle)]">
                <img
                  src={servicesImage}
                  alt="Design swatches, brass ruler, and tablet displaying a geometric slide layout grid"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between">
              {visibleServices.length > 0 ? (
                <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                  {visibleServices.map((service, index) => (
                    <div key={service.id} className="py-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[var(--color-ink)]">
                          {String(index + 1).padStart(2, '0')}. {service.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[var(--color-ink-muted)] max-w-lg leading-relaxed">
                          {service.description}
                        </p>
                      </div>
                      <ButtonLink
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        variant="ghost"
                        size="sm"
                      >
                        Enquire
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </ButtonLink>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 sm:p-10">
                  <p className="text-xs text-[var(--color-ink-subtle)]">Services placeholder</p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">
                    Service catalogue awaiting database entries
                  </h3>
                  <p className="mt-3 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                    Once Firebase Firestore is connected, every visible service you create in the admin dashboard will appear here and on the Services and Pricing pages automatically.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink to="/services" variant="secondary" size="sm">
                      View services page
                    </ButtonLink>
                    <ButtonLink to="/pricing" variant="ghost" size="sm">
                      View pricing page
                    </ButtonLink>
                  </div>
                </div>
              )}

              {visibleServices.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink to="/services" variant="secondary">
                    All services
                  </ButtonLink>
                  <ButtonLink to="/pricing" variant="ghost">
                    See pricing
                  </ButtonLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-20 pb-4">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg px-6 py-12 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Have a project or custom brief in mind?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
              {settings.customQuoteNote}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <ButtonLink to="/contact" size="lg">
              Send an enquiry
            </ButtonLink>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-md border border-[var(--color-border-strong)] text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors min-h-[40px]"
              >
                WhatsApp
              </a>
            )}
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium rounded-md border border-[var(--color-border-strong)] text-[var(--color-ink)] hover:border-[var(--color-ink)] transition-colors min-h-[40px]"
              >
                Instagram
              </a>
            )}
          </div>
        </div>
      </section>

      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </div>
  );
}
