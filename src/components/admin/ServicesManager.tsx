import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../Button';
import { ImageDisplayControls } from './ImageDisplayControls';
import {
  DEFAULT_IMAGE_DISPLAY,
  encodeImageUrlWithDisplay,
  isSameAsFallbackDisplay,
  parseImageUrlAndDisplay,
  type ImageDisplaySettings,
} from '../../utils/imageDisplay';
import { extractUserFriendlyError } from '../../config/firebase';
import { deleteServiceById, saveService } from '../../services/craftlaneService';
import type { ServiceItem } from '../../types';

interface ServicesManagerProps {
  services: ServiceItem[];
  onChanged: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  imageUrl: '',
  deliverablesText: '',
  turnaroundNote: '',
  displayOrder: 0,
  visible: true,
};

const SERVICE_DEFAULT_DISPLAY: ImageDisplaySettings = {
  ...DEFAULT_IMAGE_DISPLAY,
  fit: 'cover',
  aspectRatio: '16:9',
  position: 'center',
};

export function ServicesManager({ services, onChanged }: ServicesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageDisplay, setImageDisplay] = useState<ImageDisplaySettings>(SERVICE_DEFAULT_DISPLAY);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: services.length });
    setImageDisplay(SERVICE_DEFAULT_DISPLAY);
    setMessage(null);
    setShowForm(true);
  };

  const openEdit = (service: ServiceItem) => {
    const parsedImage = parseImageUrlAndDisplay(service.imageUrl);
    setEditingId(service.id);
    setForm({
      title: service.title,
      description: service.description,
      imageUrl: parsedImage.url,
      deliverablesText: (service.deliverables ?? []).join('\n'),
      turnaroundNote: service.turnaroundNote ?? '',
      displayOrder: service.displayOrder,
      visible: service.visible,
    });
    setImageDisplay(parsedImage.settings ?? SERVICE_DEFAULT_DISPLAY);
    setMessage(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageDisplay(SERVICE_DEFAULT_DISPLAY);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!form.title.trim() || !form.description.trim()) {
      setMessage({ kind: 'error', text: 'Title and description are required.' });
      return;
    }

    setSaving(true);
    try {
      const shouldEncode = !isSameAsFallbackDisplay(imageDisplay, '16:9');
      const finalImageUrl = form.imageUrl.trim()
        ? encodeImageUrlWithDisplay(form.imageUrl, shouldEncode ? imageDisplay : null)
        : '';
      if (finalImageUrl.length > 500) {
        setMessage({
          kind: 'error',
          text: 'Image URL is too long to save with display settings (max 500 characters). Please use a shorter URL.',
        });
        setSaving(false);
        return;
      }

      await saveService({
        id: editingId ?? undefined,
        title: form.title,
        description: form.description,
        imageUrl: finalImageUrl,
        deliverables: form.deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
        turnaroundNote: form.turnaroundNote,
        displayOrder: form.displayOrder,
        visible: form.visible,
      });
      await onChanged();
      setMessage({ kind: 'success', text: editingId ? 'Service updated.' : 'Service added.' });
      closeForm();
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not save service.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await deleteServiceById(id);
      setConfirmDeleteId(null);
      await onChanged();
      setMessage({ kind: 'success', text: 'Service deleted.' });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not delete service.'),
      });
    }
  };

  const inputClass =
    'w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-ink)] min-h-[42px]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">Services</h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Manage descriptions, deliverables, image URLs, and visibility.
          </p>
        </div>
        {!showForm && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add service
          </Button>
        )}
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

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">
              {editingId ? 'Edit service' : 'New service'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close service form"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md hover:bg-[var(--color-canvas-subtle)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Service title *</label>
              <input
                type="text"
                maxLength={120}
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Display order</label>
              <input
                type="number"
                min={0}
                max={10000}
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description *</label>
            <textarea
              rows={3}
              maxLength={2000}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} py-2.5`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Features / deliverables (one per line)
              </label>
              <textarea
                rows={3}
                value={form.deliverablesText}
                onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
                className={`${inputClass} py-2.5`}
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Optional image URL (HTTPS)
                </label>
                <input
                  type="url"
                  maxLength={500}
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Turnaround note</label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.turnaroundNote}
                  onChange={(e) => setForm({ ...form, turnaroundNote: e.target.value })}
                  className={inputClass}
                  placeholder="e.g. 2–4 business days"
                />
              </div>
            </div>
          </div>

          <ImageDisplayControls
            label="Service image display"
            previewUrls={form.imageUrl.trim() ? [form.imageUrl] : []}
            value={imageDisplay}
            defaultValue={SERVICE_DEFAULT_DISPLAY}
            onChange={setImageDisplay}
          />

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
              className="w-4 h-4 accent-[var(--color-accent)]"
            />
            Visible on public website
          </label>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create service'}
            </Button>
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {services.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          No services added yet.
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
          {services.map((service) => (
            <div
              key={service.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-mono-tabular text-[var(--color-ink-subtle)]">
                  Order {service.displayOrder} · {service.visible ? 'Visible' : 'Hidden'}
                </p>
                <h3 className="text-base font-semibold text-[var(--color-ink)] truncate">
                  {service.title}
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)] line-clamp-1 mt-0.5">
                  {service.description}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button size="sm" variant="secondary" onClick={() => openEdit(service)}>
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </Button>
                {confirmDeleteId === service.id ? (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDelete(service.id)}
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
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirmDeleteId(service.id)}
                    aria-label={`Delete ${service.title}`}
                  >
                    <Trash2 className="w-4 h-4 text-[var(--color-danger)]" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
