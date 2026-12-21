import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../Button';
import { SafeImage } from '../SafeImage';
import { ImageDisplayControls } from './ImageDisplayControls';
import {
  DEFAULT_IMAGE_DISPLAY,
  encodeImageUrlWithDisplay,
  isSameAsFallbackDisplay,
  parseImageUrlAndDisplay,
  type ImageDisplaySettings,
} from '../../utils/imageDisplay';
import { extractUserFriendlyError } from '../../config/firebase';
import { deleteProjectById, saveProject } from '../../services/craftlaneService';
import type { Project } from '../../types';

interface ProjectsManagerProps {
  projects: Project[];
  onChanged: () => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  shortDescription: '',
  fullDescription: '',
  category: '',
  imagesText: '',
  technologiesText: '',
  projectUrl: '',
  featured: false,
  published: true,
};

const PROJECT_DEFAULT_DISPLAY: ImageDisplaySettings = {
  ...DEFAULT_IMAGE_DISPLAY,
  fit: 'cover',
  aspectRatio: '4:3',
  position: 'center',
};

export function ProjectsManager({ projects, onChanged }: ProjectsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageDisplay, setImageDisplay] = useState<ImageDisplaySettings>(PROJECT_DEFAULT_DISPLAY);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageDisplay(PROJECT_DEFAULT_DISPLAY);
    setMessage(null);
    setShowForm(true);
  };

  const openEdit = (project: Project) => {
    const parsedImages = project.images.map((raw) => parseImageUrlAndDisplay(raw));
    const existingDisplay =
      parsedImages.find((item) => item.settings !== null)?.settings ?? PROJECT_DEFAULT_DISPLAY;

    setEditingId(project.id);
    setForm({
      title: project.title,
      shortDescription: project.shortDescription,
      fullDescription: project.fullDescription,
      category: project.category,
      imagesText: parsedImages.map((item) => item.url).filter(Boolean).join('\n'),
      technologiesText: (project.technologies ?? []).join(', '),
      projectUrl: project.projectUrl ?? '',
      featured: project.featured,
      published: project.published,
    });
    setImageDisplay(existingDisplay);
    setMessage(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageDisplay(PROJECT_DEFAULT_DISPLAY);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!form.title.trim() || !form.category.trim()) {
      setMessage({ kind: 'error', text: 'Title and category are required.' });
      return;
    }

    setSaving(true);
    try {
      const rawImages = form.imagesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const shouldEncode = !isSameAsFallbackDisplay(imageDisplay, '4:3');
      const images = rawImages.map((rawUrl) =>
        encodeImageUrlWithDisplay(rawUrl, shouldEncode ? imageDisplay : null)
      );
      if (images.some((u) => u.length > 500)) {
        setMessage({
          kind: 'error',
          text: 'One of the image URLs is too long to save with display settings (max 500 characters). Please use a shorter URL.',
        });
        setSaving(false);
        return;
      }
      const technologies = form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await saveProject({
        id: editingId ?? undefined,
        title: form.title,
        shortDescription: form.shortDescription,
        fullDescription: form.fullDescription,
        category: form.category,
        images,
        technologies,
        projectUrl: form.projectUrl,
        featured: form.featured,
        published: form.published,
      });

      await onChanged();
      setMessage({
        kind: 'success',
        text: editingId ? 'Project updated.' : 'Project added.',
      });
      closeForm();
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not save project.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (project: Project) => {
    setMessage(null);
    try {
      await saveProject({
        id: project.id,
        title: project.title,
        shortDescription: project.shortDescription,
        fullDescription: project.fullDescription,
        category: project.category,
        images: project.images,
        technologies: project.technologies ?? [],
        projectUrl: project.projectUrl ?? '',
        featured: project.featured,
        published: !project.published,
      });
      await onChanged();
      setMessage({
        kind: 'success',
        text: project.published ? 'Project unpublished.' : 'Project published.',
      });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not update project status.'),
      });
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await deleteProjectById(id);
      setConfirmDeleteId(null);
      await onChanged();
      setMessage({ kind: 'success', text: 'Project deleted.' });
    } catch (err) {
      setMessage({
        kind: 'error',
        text: extractUserFriendlyError(err, 'Could not delete project.'),
      });
    }
  };

  const inputClass =
    'w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-ink)] min-h-[42px]';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">Portfolio projects</h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            Use validated external HTTPS image URLs (no paid Storage bucket required).
          </p>
        </div>
        {!showForm && (
          <Button size="sm" onClick={openCreate}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add project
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
              {editingId ? 'Edit project' : 'New project'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close project form"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md hover:bg-[var(--color-canvas-subtle)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Title *</label>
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
              <label className="block text-xs font-medium mb-1">Category *</label>
              <input
                type="text"
                maxLength={80}
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
                placeholder="e.g. Presentation Deck, PDF Design"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Short description</label>
            <input
              type="text"
              maxLength={300}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Full description</label>
            <textarea
              rows={4}
              maxLength={5000}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className={`${inputClass} py-2.5`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Image URLs (one HTTPS URL per line, max 10)
              </label>
              <textarea
                rows={3}
                value={form.imagesText}
                onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                className={`${inputClass} py-2.5 font-mono-tabular text-xs`}
                placeholder="https://example.com/project-cover.jpg"
              />
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Technologies / tools (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                  className={inputClass}
                  placeholder="PowerPoint, Figma, InDesign"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Optional project link (HTTPS URL)
                </label>
                <input
                  type="url"
                  maxLength={500}
                  value={form.projectUrl}
                  onChange={(e) => setForm({ ...form, projectUrl: e.target.value })}
                  className={inputClass}
                  placeholder="https://"
                />
              </div>
            </div>
          </div>

          <ImageDisplayControls
            label="Project image display"
            previewUrls={form.imagesText.split('\n')}
            value={imageDisplay}
            defaultValue={PROJECT_DEFAULT_DISPLAY}
            onChange={setImageDisplay}
          />

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 accent-[var(--color-accent)]"
              />
              Published (visible on public site)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[var(--color-accent)]"
              />
              Featured on homepage
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create project'}
            </Button>
            <Button type="button" variant="secondary" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center text-sm text-[var(--color-ink-muted)]">
          No portfolio projects added yet.
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg divide-y divide-[var(--color-border)]">
          {projects.map((project) => (
            <div
              key={project.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="w-full sm:w-24 aspect-[4/3] rounded overflow-hidden border border-[var(--color-border)] shrink-0 bg-[var(--color-canvas-subtle)]">
                <SafeImage
                  src={project.images[0]}
                  alt={project.title}
                  fallbackLabel={project.category}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[var(--color-ink-subtle)]">
                  {project.category} · {project.published ? 'Published' : 'Draft'}
                  {project.featured ? ' · Featured' : ''}
                </p>
                <h3 className="text-base font-semibold text-[var(--color-ink)] truncate">
                  {project.title}
                </h3>
                {project.shortDescription && (
                  <p className="text-xs text-[var(--color-ink-muted)] line-clamp-1 mt-0.5">
                    {project.shortDescription}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void handleTogglePublished(project)}
                >
                  {project.published ? 'Unpublish' : 'Publish'}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => openEdit(project)}>
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit
                </Button>
                {confirmDeleteId === project.id ? (
                  <>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDelete(project.id)}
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
                    onClick={() => setConfirmDeleteId(project.id)}
                    aria-label={`Delete ${project.title}`}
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
