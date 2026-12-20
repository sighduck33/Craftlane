import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '../Button';
import { extractUserFriendlyError } from '../../config/firebase';
import { deleteEnquiryById } from '../../services/craftlaneService';
import { formatMailtoUrl } from '../../utils/links';
import type { EnquirySubmission } from '../../types';

interface EnquiriesManagerProps {
  enquiries: EnquirySubmission[];
  onChanged: () => Promise<void>;
}

function formatDate(value: unknown): string {
  if (!value) return 'Unknown date';
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn().toLocaleString();
    }
  }
  return 'Pending timestamp';
}

export function EnquiriesManager({ enquiries, onChanged }: EnquiriesManagerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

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

      {enquiries.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          No customer enquiries received yet.
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
          {enquiries.map((item) => {
            const mailto = formatMailtoUrl(item.email, `Re: ${item.serviceInterest || 'Craftlane Enquiry'}`);
            return (
              <div key={item.id} className="p-5 sm:p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--color-ink-subtle)]">
                      {formatDate(item.createdAt)}
                      {item.serviceInterest ? ` · ${item.serviceInterest}` : ''}
                    </p>
                    <h3 className="text-base font-semibold text-[var(--color-ink)] mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                      {mailto ? (
                        <a href={mailto} className="text-[var(--color-accent)] hover:underline">
                          {item.email}
                        </a>
                      ) : (
                        item.email
                      )}
                      {item.phone ? ` · ${item.phone}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.id && confirmDeleteId === item.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => void handleDelete(item.id!)}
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
                      item.id && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(item.id!)}
                          aria-label={`Delete enquiry from ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4 text-[var(--color-danger)]" />
                        </Button>
                      )
                    )}
                  </div>
                </div>
                <p className="text-sm text-[var(--color-ink)] whitespace-pre-line leading-relaxed">
                  {item.message}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
