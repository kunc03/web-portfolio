'use client';

import { useEffect, useState } from 'react';
import ImageKeySelect from '@/components/image-key-select';
import { PROJECT_IMAGE_KEYS, isExternalImageUrl, resolveProjectPreviewSrc } from '@/lib/project-images';
import type { ProjectItem } from '@/lib/projects';

const CATEGORY_SUGGESTIONS = ['Production', 'Client', 'Personal', 'Featured'];
const ROLE_SUGGESTIONS = [
  'Lead Frontend & Full-Stack Contributor',
  'Primary Frontend Developer',
  'Core Frontend & Firebase Engineer',
  'Frontend & Full-Stack Developer',
  'Frontend Engineer',
];
const TAG_SUGGESTIONS = [
  'Nuxt 4',
  'Vue 3',
  'React',
  'Next.js',
  'TypeScript',
  'Tailwind CSS',
  'PrimeVue',
  'Pinia',
  'Laravel',
  'Supabase',
  'Firebase',
  'Stripe',
  'Vitest',
  'Web NFC',
];

type ImageMode = 'keep' | 'upload' | 'preset' | 'url' | 'none';

interface AdminProjectFormProps {
  mode: 'create' | 'edit';
  action: string;
  project?: ProjectItem;
  orderNumber?: number;
  disabled?: boolean;
}

export default function AdminProjectForm({
  mode,
  action,
  project,
  orderNumber,
  disabled = false,
}: AdminProjectFormProps) {
  const initialImageKey = project?.imageKey ?? 'none';
  const isPreset = (PROJECT_IMAGE_KEYS as readonly string[]).includes(initialImageKey);
  const hasCustomImage = initialImageKey !== 'none' && isExternalImageUrl(initialImageKey);

  const defaultMode: ImageMode =
    mode === 'create'
      ? 'none'
      : initialImageKey === 'none'
      ? 'none'
      : hasCustomImage
      ? 'keep'
      : isPreset
      ? 'preset'
      : 'none';

  const [title, setTitle] = useState(project?.title ?? '');
  const [category, setCategory] = useState(project?.category ?? 'Production');
  const [role, setRole] = useState(project?.role ?? '');
  const [clientLabel, setClientLabel] = useState(project?.clientLabel ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [metricsText, setMetricsText] = useState((project?.metrics ?? []).join(', '));
  const [highlights, setHighlights] = useState<string[]>(
    project?.highlights && project.highlights.length > 0 ? project.highlights : ['']
  );
  const [tags, setTags] = useState<string[]>(project?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [linkUrl, setLinkUrl] = useState(project?.linkUrl ?? '');
  const [repoUrl, setRepoUrl] = useState(project?.repoUrl ?? '');
  const [ctaLabel, setCtaLabel] = useState(project?.ctaLabel ?? '');
  const [isFeatured, setIsFeatured] = useState(project?.isFeatured ?? false);
  const [isVisible, setIsVisible] = useState(project?.isVisible ?? true);

  const [imageMode, setImageMode] = useState<ImageMode>(defaultMode);
  const [customImageUrl, setCustomImageUrl] = useState(hasCustomImage ? initialImageKey : '');
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (uploadPreview) URL.revokeObjectURL(uploadPreview);
    };
  }, [uploadPreview]);

  const currentPreviewSrc = resolveProjectPreviewSrc(initialImageKey);

  function addTagsFromRaw(raw: string) {
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setTags((prev) => Array.from(new Set([...prev, ...incoming])).slice(0, 50));
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        addTagsFromRaw(tagInput);
        setTagInput('');
      }
    }
  }

  function updateHighlight(idx: number, val: string) {
    setHighlights((prev) => prev.map((h, i) => (i === idx ? val : h)));
  }

  function moveHighlight(idx: number, dir: -1 | 1) {
    setHighlights((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = prev.slice();
      const [item] = next.splice(idx, 1);
      if (item === undefined) return prev;
      next.splice(target, 0, item);
      return next;
    });
  }

  function removeHighlight(idx: number) {
    setHighlights((prev) => (prev.length <= 1 ? [''] : prev.filter((_, i) => i !== idx)));
  }

  const inputCls = [
    'h-10 w-full px-3 rounded-lg text-sm',
    'bg-white dark:bg-black/20',
    'ring-1 ring-inset ring-black/10 dark:ring-white/10',
    'focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20',
    'disabled:opacity-60',
  ].join(' ');

  const cleanedHighlights = highlights.map((h) => h.trim()).filter(Boolean);
  const effectiveTags = tagInput.trim()
    ? Array.from(
        new Set([
          ...tags,
          ...tagInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        ])
      ).slice(0, 50)
    : tags;

  return (
    <form
      action={action}
      method="post"
      encType="multipart/form-data"
      onSubmit={() => setSubmitting(true)}
      className="space-y-5"
    >
      {mode === 'edit' && project && (
        <>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="sortOrder" value={orderNumber ?? project.sortOrder} />
        </>
      )}
      <input type="hidden" name="imageMode" value={imageMode} />
      <input type="hidden" name="currentImageKey" value={initialImageKey} />
      <input type="hidden" name="highlights" value={JSON.stringify(cleanedHighlights)} />
      <input type="hidden" name="tags" value={effectiveTags.join(', ')} />

      {/* 1. Core Info */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Judul Project *</label>
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Configurable Gamification Platform"
            className={inputCls}
            required
            disabled={disabled}
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Kategori</label>
          <input
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Production / Client / Personal"
            className={inputCls}
            disabled={disabled}
          />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_SUGGESTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                disabled={disabled}
                onClick={() => setCategory(cat)}
                className={[
                  'rounded-full px-2.5 py-0.5 text-[11px] font-medium transition',
                  category === cat
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                    : 'bg-black/5 dark:bg-white/10 text-gray-700 dark:text-white/75 hover:bg-black/10',
                ].join(' ')}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Role & Client/Scope */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Peran / Role</label>
          <input
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Contoh: Lead Frontend & Full-Stack Contributor"
            className={inputCls}
            disabled={disabled}
          />
          <div className="flex flex-wrap gap-1.5">
            {ROLE_SUGGESTIONS.slice(0, 3).map((r) => (
              <button
                key={r}
                type="button"
                disabled={disabled}
                onClick={() => setRole(r)}
                className="rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 px-2.5 py-0.5 text-[11px] text-gray-700 dark:text-white/75"
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Label Klien / Scope (NDA-Safe)</label>
          <input
            name="clientLabel"
            value={clientLabel}
            onChange={(e) => setClientLabel(e.target.value)}
            placeholder="Contoh: Japan Market Clients · NDA"
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      {/* 3. Description & Key Metrics */}
      <div className="grid gap-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Deskripsi Singkat *</label>
        <textarea
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan masalah, solusi, dan skala sistem yang dibangun..."
          rows={3}
          className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 disabled:opacity-60"
          required
          disabled={disabled}
        />
      </div>

      <div className="grid gap-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
          Badge Metrik / Kapabilitas Utama (maks. 6, pisah koma)
        </label>
        <input
          name="metrics"
          value={metricsText}
          onChange={(e) => setMetricsText(e.target.value)}
          placeholder="Contoh: 570+ Commits, 5 Languages (EN/JA/ID/KO/ZH), Stripe & Vitest E2E"
          className={inputCls}
          disabled={disabled}
        />
        <p className="text-[11px] text-gray-500 dark:text-white/60">
          Ditampilkan sebagai highlight badge di area visual kartu project (terutama kartu NDA tanpa screenshot).
        </p>
      </div>

      {/* 4. Dynamic Key Highlights */}
      <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Poin Highlight / Pencapaian (Dinamis)</div>
            <div className="text-[11px] text-gray-500 dark:text-white/60">Tampil sebagai bullet points di kartu project &amp; modal detail.</div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setHighlights((prev) => [...prev, ''])}
            className="shrink-0 h-8 px-3 rounded-lg bg-gray-900 text-white dark:bg-white/15 text-xs font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            + Tambah Poin
          </button>
        </div>

        <div className="space-y-2">
          {highlights.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-400 w-5 text-center shrink-0">{idx + 1}.</span>
              <input
                type="text"
                value={item}
                onChange={(e) => updateHighlight(idx, e.target.value)}
                placeholder="Contoh: Integrated Stripe Elements checkout & subscription lifecycle..."
                disabled={disabled}
                className={inputCls}
              />
              <button
                type="button"
                disabled={disabled || idx === 0}
                onClick={() => moveHighlight(idx, -1)}
                title="Geser naik"
                className="h-9 w-9 shrink-0 rounded-lg bg-white dark:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-xs disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={disabled || idx === highlights.length - 1}
                onClick={() => moveHighlight(idx, 1)}
                title="Geser turun"
                className="h-9 w-9 shrink-0 rounded-lg bg-white dark:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-xs disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeHighlight(idx)}
                title="Hapus poin"
                className="h-9 w-9 shrink-0 rounded-lg bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300 text-sm font-semibold hover:bg-red-100 disabled:opacity-40"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Dynamic Tech Stack Tags */}
      <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-2.5">
        <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Tech Stack / Tags (Dinamis)</div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 text-white dark:bg-white/15 px-3 py-1 text-xs font-medium"
              >
                {tag}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                  className="text-white/70 hover:text-white font-bold leading-none"
                  aria-label={`Hapus ${tag}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Ketik tech stack lalu tekan Enter (atau pisah koma)..."
            disabled={disabled}
            className={inputCls}
          />
          <button
            type="button"
            disabled={disabled || !tagInput.trim()}
            onClick={() => {
              addTagsFromRaw(tagInput);
              setTagInput('');
            }}
            className="shrink-0 h-10 px-4 rounded-lg bg-gray-900 text-white dark:bg-white/15 text-xs font-medium disabled:opacity-40"
          >
            Tambah
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TAG_SUGGESTIONS.filter((s) => !tags.includes(s)).map((sug) => (
            <button
              key={sug}
              type="button"
              disabled={disabled}
              onClick={() => setTags((prev) => (prev.includes(sug) ? prev : [...prev, sug]))}
              className="rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 px-2.5 py-0.5 text-[11px] text-gray-700 dark:text-white/75"
            >
              + {sug}
            </button>
          ))}
        </div>
      </div>

      {/* 6. Visual / Image Mode */}
      <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-3">
        <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Tampilan Visual Kartu</div>

        <div className="flex flex-wrap gap-2">
          {mode === 'edit' && currentPreviewSrc && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => setImageMode('keep')}
              className={[
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                imageMode === 'keep'
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                  : 'bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10',
              ].join(' ')}
            >
              Pertahankan Gambar Saat Ini
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setImageMode('none')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs font-medium transition',
              imageMode === 'none'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                : 'bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10',
            ].join(' ')}
          >
            Tanpa Gambar (Mode Kartu NDA)
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setImageMode('upload')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs font-medium transition',
              imageMode === 'upload'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                : 'bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10',
            ].join(' ')}
          >
            Upload Gambar Baru
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setImageMode('preset')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs font-medium transition',
              imageMode === 'preset'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                : 'bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10',
            ].join(' ')}
          >
            Pilih Preset
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => setImageMode('url')}
            className={[
              'rounded-lg px-3 py-1.5 text-xs font-medium transition',
              imageMode === 'url'
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                : 'bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10',
            ].join(' ')}
          >
            URL Gambar
          </button>
        </div>

        {imageMode === 'keep' && currentPreviewSrc && (
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentPreviewSrc}
              alt={title || 'Preview'}
              className="h-20 w-32 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
            />
            <span className="text-xs text-gray-600 dark:text-white/70 truncate">{initialImageKey}</span>
          </div>
        )}

        {imageMode === 'upload' && (
          <div className="flex flex-wrap items-center gap-3">
            <input
              name="imageFile"
              type="file"
              accept="image/*"
              disabled={disabled}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (uploadPreview) URL.revokeObjectURL(uploadPreview);
                setUploadPreview(f ? URL.createObjectURL(f) : null);
              }}
              className="text-sm text-gray-700 dark:text-white/80 file:mr-3 file:h-9 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-900 file:text-white hover:file:bg-gray-950 file:cursor-pointer disabled:opacity-60"
            />
            {uploadPreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={uploadPreview}
                alt="Preview"
                className="h-20 w-32 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/15"
              />
            )}
          </div>
        )}

        {imageMode === 'preset' && (
          <ImageKeySelect
            defaultValue={isPreset ? initialImageKey : PROJECT_IMAGE_KEYS[0]}
            disabled={disabled}
          />
        )}

        {imageMode === 'url' && (
          <input
            name="customImageUrl"
            value={customImageUrl}
            onChange={(e) => setCustomImageUrl(e.target.value)}
            placeholder="https://... atau /api/media/..."
            disabled={disabled}
            className={inputCls}
          />
        )}

        {imageMode === 'none' && (
          <p className="text-xs text-gray-600 dark:text-white/65">
            Kartu akan tampil bersih tanpa thumbnail gambar (cocok untuk proyek NDA / sistem internal).
          </p>
        )}
      </div>

      {/* 7. Link & CTA */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            Link Live Demo / Project (opsional — kosongkan jika NDA)
          </label>
          <input
            name="linkUrl"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://... (kosongkan jika confidential)"
            className={inputCls}
            disabled={disabled}
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            Link Repository / Case Study GitHub (opsional)
          </label>
          <input
            name="repoUrl"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            placeholder="https://github.com/kunc03/case-study-..."
            className={inputCls}
            disabled={disabled}
          />
        </div>

        <div className="grid gap-1.5 sm:col-span-2">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Label Tombol / Status (opsional)</label>
          <input
            name="ctaLabel"
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            placeholder={linkUrl.trim() ? 'Live Demo / Visit Project' : 'Confidential / NDA'}
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      {/* 8. Flags & Actions */}
      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-black/10 dark:border-white/10">
        {mode === 'edit' && orderNumber !== undefined && (
          <span className="inline-flex h-10 min-w-[3rem] items-center justify-center rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-sm font-semibold text-gray-800 dark:text-white/80 px-3">
            #{orderNumber}
          </span>
        )}

        <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-white/85">
          <input
            name="isFeatured"
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            disabled={disabled}
            className="h-4 w-4 accent-amber-500"
          />
          Tandai Featured
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-white/85">
          <input
            name="isVisible"
            type="checkbox"
            checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)}
            disabled={disabled}
            className="h-4 w-4 accent-gray-900 dark:accent-white"
          />
          Tampil di Website
        </label>

        <div className="flex gap-2 ml-auto">
          <button
            type="submit"
            disabled={disabled || submitting}
            className="h-10 px-5 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-950 disabled:opacity-50"
          >
            {submitting ? 'Menyimpan...' : mode === 'create' ? 'Tambah Project' : 'Simpan Perubahan'}
          </button>

          {mode === 'edit' && (
            <button
              type="submit"
              formAction="/api/admin/projects/delete"
              formMethod="post"
              disabled={disabled || submitting}
              className="h-10 px-4 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
            >
              Hapus
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
