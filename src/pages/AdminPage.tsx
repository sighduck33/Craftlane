import { Lock, ShieldCheck, Database, FolderKanban, Briefcase, BadgeDollarSign, Settings } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { ButtonLink } from '../components/Button';

const PLANNED_COLLECTIONS = [
  { name: 'projects', access: 'Public read (published only) · Admin write' },
  { name: 'services', access: 'Public read (visible only) · Admin write' },
  { name: 'pricing', access: 'Public read (visible only) · Admin write' },
  { name: 'settings/public', access: 'Public read · Admin write' },
  { name: 'enquiries', access: 'Public create (validated) · Admin read/manage' },
  { name: 'admins/{uid}', access: 'Admin allowlist checked by Firestore rules' },
];

export function AdminPage() {
  const { status, projects, services, pricing } = useContent();

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--color-border)]">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[var(--color-ink-subtle)] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            Protected administrator area
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight">Admin dashboard</h1>
          <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-muted)] leading-relaxed">
            Manage Craftlane&apos;s portfolio projects, services, pricing, enquiries, and site settings. Authentication and Firestore rules are required before any changes can be saved.
          </p>
        </div>
        <ButtonLink to="/" variant="secondary" size="sm">
          Back to website
        </ButtonLink>
      </div>

      {/* Firebase Connection Status */}
      <section className="mt-8 border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <Database className="w-5 h-5 text-[var(--color-accent)] mt-0.5 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">
              {status.state === 'unconfigured'
                ? 'Firebase configuration required'
                : 'Awaiting Firebase provisioning & rules deployment'}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed max-w-3xl">
              {status.message}
            </p>

            {status.missingEnvKeys.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold text-[var(--color-ink)] mb-2.5">
                  Missing environment variables
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {status.missingEnvKeys.map((envKey) => (
                    <li
                      key={envKey}
                      className="font-mono-tabular text-xs px-3 py-2 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] truncate"
                    >
                      {envKey}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-[var(--color-border)] grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="font-semibold text-[var(--color-ink)]">1. Provision Firebase</p>
                <p className="mt-1 text-[var(--color-ink-muted)] leading-relaxed">
                  Approve the Firebase setup prompt in chat, or create a Firebase project with Firestore and Authentication enabled.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--color-ink)]">2. Configure environment</p>
                <p className="mt-1 text-[var(--color-ink-muted)] leading-relaxed">
                  Copy <span className="font-mono-tabular text-xs">.env.example</span> to{' '}
                  <span className="font-mono-tabular text-xs">.env</span> and fill in the web app keys. Never commit secrets to Git.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[var(--color-ink)]">3. Authorize admin account</p>
                <p className="mt-1 text-[var(--color-ink-muted)] leading-relaxed">
                  Public sign-up is disabled. Add trusted administrator UIDs to the protected{' '}
                  <span className="font-mono-tabular text-xs">admins</span> collection.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Locked KPI overview */}
      <section className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6">
          <p className="text-xs text-[var(--color-ink-subtle)]">Portfolio projects</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-[var(--color-ink)]">
            {projects.length}
          </p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6">
          <p className="text-xs text-[var(--color-ink-subtle)]">Services listed</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-[var(--color-ink)]">
            {services.length}
          </p>
        </div>
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6">
          <p className="text-xs text-[var(--color-ink-subtle)]">Pricing items</p>
          <p className="mt-2 text-3xl font-bold font-mono-tabular text-[var(--color-ink)]">
            {pricing.length}
          </p>
        </div>
      </section>

      {/* Management modules overview (locked until auth + Firestore connected) */}
      <section className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            icon: FolderKanban,
            title: 'Portfolio management',
            description:
              'Create, edit, publish, feature, and delete projects with image galleries, categories, and optional external links.',
          },
          {
            icon: Briefcase,
            title: 'Service management',
            description:
              'Maintain service titles, descriptions, deliverables, associated images, display order, and visibility toggles.',
          },
          {
            icon: BadgeDollarSign,
            title: 'Pricing management',
            description:
              'Switch entries between fixed prices, starting prices, and custom quotations without rebuilding the site.',
          },
          {
            icon: Settings,
            title: 'Website settings',
            description:
              'Update the brand introduction, WhatsApp enquiry number, Instagram profile link, contact email, and custom quote note.',
          },
        ].map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 flex items-start gap-4"
          >
            <Icon className="w-5 h-5 text-[var(--color-ink-subtle)] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-base font-semibold text-[var(--color-ink)]">{title}</h3>
              <p className="mt-1.5 text-sm text-[var(--color-ink-muted)] leading-relaxed">
                {description}
              </p>
              <p className="mt-3 text-xs text-[var(--color-ink-subtle)]">
                Locked until Firebase Authentication and Firestore are connected.
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Firestore Security Blueprint */}
      <section className="mt-10 border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--color-border)] flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Planned Firestore collections &amp; access control
            </h2>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Server-enforced security rules protect every collection; hiding UI controls is never relied upon for security.
            </p>
          </div>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {PLANNED_COLLECTIONS.map((col) => (
            <div
              key={col.name}
              className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
            >
              <span className="font-mono-tabular text-xs font-medium text-[var(--color-ink)]">
                {col.name}
              </span>
              <span className="text-xs text-[var(--color-ink-muted)]">{col.access}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
