import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '../Button';
import { extractUserFriendlyError } from '../../config/firebase';
import { deleteEnquiryById, parseTimestampDate } from '../../services/craftlaneService';
import { formatMailtoUrl } from '../../utils/links';
import type { EnquirySubmission } from '../../types';

interface EnquiriesManagerProps {
  enquiries: EnquirySubmission[];
  onChanged: () => Promise<void>;
  loading?: boolean;
  error?: string | null;
}

function formatDate(value: unknown): string {
  if (value === null || value === undefined || value === '') return 'Unknown date';
  const date = parseTimestampDate(value);
  if (!date) return 'Date unavailable';
  try {
    return date.toLocaleString();
  } catch {
    return date.toISOString();
  }
}

function safeText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value.trim() || fallback;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return fallback;
}

export function EnquiriesManager({
  enquiries,
  onChanged,
  loading = false,
  error = null,
}: EnquiriesManagerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const safeEnquiries = Array.isArray(enquiries) ? enquiries : [];

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await deleteEnquiryById(id);
      setConfirmDeleteId(null);
      await onChanged();
      setMessage({ kind: 'success', text: 'Enquiry deleted.' });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not delete enquiry.'),
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">Customer enquiries</h2>
        <p className="text-xs text-[var(--color-ink-muted)]">
          Readable and manageable only by the single authorized administrator UID.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className={`rounded-md border px-4 py-3 text-sm ${
            message.kind === 'success'
              ? 'border-[var(--color-success)]/30 bg-[var(--color-success-soft)] text-[var(--color-success)]'
              : 'border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
          }`}
        >
          {message.text}
        </div>
      )}

      {loading && safeEnquiries.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          Loading customer enquiries...
        </div>
      ) : error && safeEnquiries.length === 0 ? (
        <div
          role="alert"
          className="border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] rounded-lg p-6 text-sm text-[var(--color-danger)]"
        >
          {error}
        </div>
      ) : safeEnquiries.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          No customer enquiries received yet.
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
          {safeEnquiries.map((rawItem, index) => {
            try {
              if (!rawItem || typeof rawItem !== 'object') {
                return (
                  <div
                    key={`malformed-enquiry-${index}`}
                    className="p-5 sm:p-6 text-sm text-[var(--color-ink-muted)]"
                  >
                    Unable to display this enquiry because the saved record is incomplete or malformed.
                  </div>
                );
              }

              const id = typeof rawItem.id === 'string' && rawItem.id.trim() ? rawItem.id : null;
              const name = safeText(rawItem.name, 'Unnamed sender');
              const email = safeText(rawItem.email);
              const phone = safeText(rawItem.phone);
              const serviceInterest = safeText(rawItem.serviceInterest);
              const enquiryMessage = safeText(rawItem.message, 'No message provided.');
              const mailto = email
                ? formatMailtoUrl(email, `Re: ${serviceInterest || 'Craftlane Enquiry'}`)
                : null;

              return (
                <div key={id ?? `enquiry-${index}`} className="p-5 sm:p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--color-ink-subtle)]">
                        {formatDate(rawItem.createdAt)}
                        {serviceInterest ? ` · ${serviceInterest}` : ''}
                      </p>
                      <h3 className="text-base font-semibold text-[var(--color-ink)] mt-0.5 break-words">
                        {name}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-muted)] mt-0.5 break-all">
                        {mailto ? (
                          <a href={mailto} className="text-[var(--color-accent)] hover:underline">
                            {email}
                          </a>
                        ) : (
                          email || 'No email provided'
                        )}
                        {phone ? ` · ${phone}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {id && confirmDeleteId === id ? (
                        <>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => void handleDelete(id)}
                          >
                            Confirm delete
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        id && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(id)}
                            aria-label={`Delete enquiry from ${name}`}
                          >
                            <Trash2 className="w-4 h-4 text-[var(--color-danger)]" />
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-[var(--color-ink)] whitespace-pre-line leading-relaxed break-words">
                    {enquiryMessage}
                  </p>
                </div>
              );
            } catch (err) {
              console.error('Failed to render enquiry record:', err);
              return (
                <div
                  key={`error-enquiry-${index}`}
                  className="p-5 sm:p-6 text-sm text-[var(--color-danger)]"
                >
                  Unable to display this enquiry due to unexpected data formatting.
                </div>
              );
            }
          })}
        </div>
      )}
    </div>
  );
}
