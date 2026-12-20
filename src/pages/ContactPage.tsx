import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Instagram, Mail, MessageCircle, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { Button } from '../components/Button';
import { extractUserFriendlyError } from '../config/firebase';
import { submitEnquiry } from '../services/craftlaneService';
import { buildWhatsAppUrl, formatMailtoUrl, normalizeInstagramUrl } from '../utils/links';
import { validateEnquiry, type FieldErrors } from '../utils/validation';

export function ContactPage() {
  const { settings, status } = useContent();
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') ?? '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(preselectedService);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (preselectedService) {
      setServiceInterest(preselectedService);
    }
  }, [preselectedService]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    serviceInterest
      ? `Hello Craftlane, I would like to enquire about: ${serviceInterest}.`
      : 'Hello Craftlane, I would like to enquire about a project.'
  );
  const instagramUrl = normalizeInstagramUrl(settings.instagramUrl);
  const mailtoUrl = formatMailtoUrl(settings.contactEmail, 'Craftlane Project Enquiry');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    const payload = {
      name,
      email,
      phone,
      serviceInterest,
      message,
    };

    const validationErrors = validateEnquiry(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      await submitEnquiry(payload);
      setFeedback({
        kind: 'success',
        text: 'Thank you. Your enquiry has been received.',
      });
      setName('');
      setEmail('');
      setPhone('');
      setServiceInterest('');
      setMessage('');
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: extractUserFriendlyError(
          err,
          'Unable to send your enquiry right now. Please try again later.'
        ),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-md border px-3.5 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] transition-colors min-h-[44px] ${
      hasError
        ? 'border-[var(--color-danger)]'
        : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent)]'
    }`;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Contact</h1>
        <p className="mt-3 text-base text-[var(--color-ink-muted)] leading-relaxed">
          Share your project details using the enquiry form or connect through Craftlane&apos;s active contact channels.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Direct Channels */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
            <div className="p-6 flex items-start gap-4">
              <MessageCircle
                className="w-5 h-5 text-[var(--color-accent)] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">WhatsApp</h2>
                {whatsappUrl ? (
                  <>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      Message directly for quick enquiries.
                    </p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center text-sm font-medium text-[var(--color-accent)] hover:underline underline-offset-4"
                    >
                      Open WhatsApp chat
                    </a>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-[var(--color-ink-subtle)]">
                    WhatsApp number is not configured yet. Set it in Website settings inside the admin dashboard.
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 flex items-start gap-4">
              <Instagram
                className="w-5 h-5 text-[var(--color-accent)] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">Instagram</h2>
                {instagramUrl ? (
                  <>
                    <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                      View recent updates and reach out via direct message.
                    </p>
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center text-sm font-medium text-[var(--color-accent)] hover:underline underline-offset-4"
                    >
                      Visit Instagram profile
                    </a>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-[var(--color-ink-subtle)]">
                    Instagram profile URL is not configured yet.
                  </p>
                )}
              </div>
            </div>

            <div className="p-6 flex items-start gap-4">
              <Mail
                className="w-5 h-5 text-[var(--color-accent)] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">Email</h2>
                {mailtoUrl ? (
                  <a
                    href={mailtoUrl}
                    className="mt-1 block text-sm text-[var(--color-accent)] hover:underline underline-offset-4 break-all"
                  >
                    {settings.contactEmail}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-[var(--color-ink-subtle)]">
                    Contact email is not configured yet.
                  </p>
                )}
              </div>
            </div>

            {settings.locationLabel && (
              <div className="p-6 flex items-start gap-4">
                <MapPin
                  className="w-5 h-5 text-[var(--color-accent)] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-[var(--color-ink)]">Location</h2>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
                    {settings.locationLabel}
                  </p>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Enquiry Form */}
        <section className="lg:col-span-7 border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[var(--color-ink)]">Send an enquiry</h2>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
            Fields marked with * are required.
          </p>

          {status.state === 'unconfigured' && (
            <div className="mt-5 rounded-md border border-[var(--color-border)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-warning)]">
              Database storage is not connected yet. Form validation is active, and submissions will save to Firestore once Firebase setup is completed.
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`mt-5 rounded-md border px-4 py-3 text-sm ${
                feedback.kind === 'success'
                  ? 'border-[var(--color-success)]/30 bg-[var(--color-success-soft)] text-[var(--color-success)]'
                  : 'border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="enquiry-name"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Name *
                </label>
                <input
                  id="enquiry-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass(Boolean(errors.name))}
                  placeholder="Your full name"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-[var(--color-danger)]">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-email"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Email *
                </label>
                <input
                  id="enquiry-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass(Boolean(errors.email))}
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-[var(--color-danger)]">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Phone / WhatsApp (optional)
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass(Boolean(errors.phone))}
                  placeholder="+1 555 010 2000"
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-[var(--color-danger)]">{errors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-service"
                  className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
                >
                  Service or topic (optional)
                </label>
                <input
                  id="enquiry-service"
                  type="text"
                  value={serviceInterest}
                  onChange={(e) => setServiceInterest(e.target.value)}
                  className={inputClass(false)}
                  placeholder="e.g. Presentation deck, PDF layout"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-message"
                className="block text-sm font-medium text-[var(--color-ink)] mb-1.5"
              >
                Project details *
              </label>
              <textarea
                id="enquiry-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`${inputClass(Boolean(errors.message))} py-3 resize-y`}
                placeholder="Tell us about your timeline, deliverable format, and any specific requirements."
              />
              {errors.message && (
                <p className="mt-1.5 text-xs text-[var(--color-danger)]">{errors.message}</p>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                {submitting ? 'Sending enquiry...' : 'Send enquiry'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
