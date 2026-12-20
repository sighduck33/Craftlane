import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../Button';
import { extractUserFriendlyError } from '../../config/firebase';
import { saveSiteSettings } from '../../services/craftlaneService';
import type { SiteSettings } from '../../types';

interface SettingsManagerProps {
  settings: SiteSettings;
  onChanged: () => Promise<void>;
}

export function SettingsManager({ settings, onChanged }: SettingsManagerProps) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!form.brandName.trim()) {
      setMessage({ kind: 'error', text: 'Brand name is required.' });
      return;
    }

    setSaving(true);
    try {
      await saveSiteSettings(form);
      await onChanged();
      setMessage({ kind: 'success', text: 'Website settings saved.' });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not save settings.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-ink)] min-h-[42px]';

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 space-y-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">Website settings</h2>
        <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
          Changes save directly to <span className="font-mono-tabular">settings/public</span> and appear immediately across the public website.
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">Brand name *</label>
          <input
            type="text"
            maxLength={80}
            required
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Location label (optional)</label>
          <input
            type="text"
            maxLength={120}
            value={form.locationLabel}
            onChange={(e) => setForm({ ...form, locationLabel: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">Hero tagline</label>
        <input
          type="text"
          maxLength={240}
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">Brand introduction</label>
        <textarea
          rows={4}
          maxLength={2000}
          value={form.introduction}
          onChange={(e) => setForm({ ...form, introduction: e.target.value })}
          className={`${inputClass} py-2.5`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium mb-1">
            WhatsApp number (with country code)
          </label>
          <input
            type="tel"
            maxLength={30}
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className={`${inputClass} font-mono-tabular`}
            placeholder="+91 98765 43210"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">
            Instagram URL or @handle
          </label>
          <input
            type="text"
            maxLength={200}
            value={form.instagramUrl}
            onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
            className={inputClass}
            placeholder="https://instagram.com/..."
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Public contact email</label>
          <input
            type="email"
            maxLength={160}
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className={inputClass}
            placeholder="hello@example.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1">Custom quotation note</label>
        <textarea
          rows={2}
          maxLength={500}
          value={form.customQuoteNote}
          onChange={(e) => setForm({ ...form, customQuoteNote: e.target.value })}
          className={`${inputClass} py-2.5`}
        />
      </div>

      <div className="pt-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving settings...' : 'Save website settings'}
        </Button>
      </div>
    </form>
  );
}
