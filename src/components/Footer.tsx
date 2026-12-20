import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import { buildWhatsAppUrl, formatMailtoUrl, normalizeInstagramUrl } from '../utils/links';

export function Footer() {
  const { settings } = useContent();
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello Craftlane, I would like to enquire about a project.'
  );
  const instagramUrl = normalizeInstagramUrl(settings.instagramUrl);
  const mailtoUrl = formatMailtoUrl(settings.contactEmail, 'Craftlane Enquiry');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-canvas)] mt-24">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-10 border-b border-[var(--color-border)]">
          <div className="sm:col-span-2">
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]"
            >
              {settings.brandName || 'Craftlane'}
            </Link>
            <p className="mt-3 text-sm text-[var(--color-ink-muted)] max-w-sm leading-relaxed">
              {settings.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[var(--color-ink)] mb-3">Pages</p>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link to="/portfolio" className="hover:text-[var(--color-ink)] transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[var(--color-ink)] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-[var(--color-ink)] transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--color-ink)] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[var(--color-ink)] mb-3">Connect</p>
            <ul className="space-y-2 text-sm text-[var(--color-ink-muted)]">
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-ink)] transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {instagramUrl && (
                <li>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--color-ink)] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {mailtoUrl && (
                <li>
                  <a
                    href={mailtoUrl}
                    className="hover:text-[var(--color-ink)] transition-colors"
                  >
                    Email
                  </a>
                </li>
              )}
              {!whatsappUrl && !instagramUrl && !mailtoUrl && (
                <li className="text-[var(--color-ink-subtle)]">
                  Contact channels not configured yet.
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--color-ink-subtle)]">
          <p>
            © {year} {settings.brandName || 'Craftlane'}. All rights reserved.
          </p>
          <Link
            to="/admin"
            className="hover:text-[var(--color-ink)] transition-colors underline underline-offset-4"
          >
            Admin dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
