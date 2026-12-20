import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../Button';
import { extractUserFriendlyError } from '../../config/firebase';
import { deletePricingById, savePricing } from '../../services/craftlaneService';
import { formatPriceDisplay, pricingTypeLabel } from '../../utils/validation';
import type { PricingItem, PricingType } from '../../types';

interface PricingManagerProps {
  pricing: PricingItem[];
  onChanged: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  pricingType: 'starting' as PricingType,
  amount: 0,
  currency: 'INR',
  unitLabel: '',
  description: '',
  notes: '',
  displayOrder: 0,
  visible: true,
};

export function PricingManager({ pricing, onChanged }: PricingManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, displayOrder: pricing.length });
    setMessage(null);
    setShowForm(true);
  };

  const openEdit = (item: PricingItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      pricingType: item.pricingType,
      amount: item.amount ?? 0,
      currency: item.currency || 'INR',
      unitLabel: item.unitLabel ?? '',
      description: item.description,
      notes: item.notes ?? '',
      displayOrder: item.displayOrder,
      visible: item.visible,
    });
    setMessage(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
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
      await savePricing({
        id: editingId ?? undefined,
        title: form.title,
        pricingType: form.pricingType,
        amount: form.pricingType === 'custom' ? undefined : Number(form.amount),
        currency: form.currency,
        unitLabel: form.unitLabel,
        description: form.description,
        notes: form.notes,
        displayOrder: form.displayOrder,
        visible: form.visible,
      });
      await onChanged();
      setMessage({
        kind: 'success',
        text: editingId ? 'Pricing entry updated.' : 'Pricing entry added.',
      });
      closeForm();
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not save pricing entry.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await deletePricingById(id);
      setConfirmDeleteId(null);
      await onChanged();
      setMessage({ kind: 'success', text: 'Pricing entry deleted.' });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not delete pricing entry.'),
      });
    }
  };

  const inputClass =
    'w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-ink)] min-h-[42px]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">Pricing</h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Configure fixed prices, starting prices, or custom quotations.
          </p>
        </div>
        {!showForm && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add pricing item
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
              {editingId ? 'Edit pricing item' : 'New pricing item'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close pricing form"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md hover:bg-[var(--color-canvas-subtle)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">Package / service name *</label>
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
              <label className="block text-xs font-medium mb-1">Pricing type</label>
              <select
                value={form.pricingType}
                onChange={(e) =>
                  setForm({ ...form, pricingType: e.target.value as PricingType })
                }
                className={inputClass}
              >
                <option value="fixed">Fixed price</option>
                <option value="starting">Starting price</option>
                <option value="custom">Custom quotation</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Currency</label>
              <input
                type="text"
                maxLength={5}
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                className={`${inputClass} font-mono-tabular`}
                placeholder="INR"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Amount</label>
              <input
                type="number"
                min={0}
                max={10000000}
                disabled={form.pricingType === 'custom'}
                value={form.pricingType === 'custom' ? '' : form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className={`${inputClass} tabular-nums disabled:opacity-50`}
                placeholder={form.pricingType === 'custom' ? 'Custom' : '0'}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Unit (optional)</label>
              <input
                type="text"
                maxLength={40}
                value={form.unitLabel}
                onChange={(e) => setForm({ ...form, unitLabel: e.target.value })}
                className={inputClass}
                placeholder="deck, page, project"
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
              maxLength={1500}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={`${inputClass} py-2.5`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Optional note</label>
            <input
              type="text"
              maxLength={500}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={inputClass}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
              className="w-4 h-4 accent-[var(--color-accent)]"
            />
            Visible on public pricing page
          </label>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create pricing item'}
            </Button>
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {pricing.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          No pricing entries added yet.
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
          {pricing.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs text-[var(--color-ink-subtle)]">
                  {pricingTypeLabel(item.pricingType)} · {item.visible ? 'Visible' : 'Hidden'} · Order{' '}
                  {item.displayOrder}
                </p>
                <h3 className="text-base font-semibold text-[var(--color-ink)] truncate">
                  {item.title}
                </h3>
                <p className="font-mono-tabular text-sm text-[var(--color-accent)] mt-0.5">
                  {formatPriceDisplay(item)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </Button>
                {confirmDeleteId === item.id ? (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDelete(item.id)}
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
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Delete ${item.title}`}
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
