'use client';

import { useState } from 'react';
import ExperienceIcon, { EXPERIENCE_ICON_OPTIONS } from '@/components/experience-icon';
import type { ExperienceEntryType, ExperienceItem } from '@/lib/experiences';

const WORK_CATEGORY_SUGGESTIONS = ['Full-Time', 'Internship', 'Academic', 'Contract', 'Freelance'];
const PROJECT_CATEGORY_SUGGESTIONS = ['Production', 'Client', 'Personal', 'Open Source'];

const ROLE_SUGGESTIONS = [
  'Lead Frontend & Full-Stack Contributor',
  'Primary Frontend Developer',
  'Core Frontend & Firebase Engineer',
  'Frontend & Full-Stack Developer',
  'Frontend Engineer',
];

const TECH_SUGGESTIONS = [
  'Nuxt 3/4',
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
  'Stripe Elements',
  'Web NFC',
  'Vitest',
  'Service Workers',
];

interface AdminExperienceFormProps {
  mode: 'create' | 'edit';
  action: string;
  experience?: ExperienceItem;
  orderNumber?: number;
  disabled?: boolean;
}

/**
 * Reusable create/edit form for both Work Experience timeline entries and Key Production & Featured Projects.
 */
export default function AdminExperienceForm({
  mode,
  action,
  experience,
  orderNumber,
  disabled = false,
}: AdminExperienceFormProps) {
  const [entryType] = useState<ExperienceEntryType>(experience?.entryType ?? 'work');
  const [title, setTitle] = useState(experience?.title ?? '');
  const [category, setCategory] = useState(experience?.category ?? 'Full-Time');
  const [date, setDate] = useState(experience?.date ?? '');
  const [company, setCompany] = useState(experience?.company ?? '');
  const [role, setRole] = useState(experience?.role ?? '');
  const [location, setLocation] = useState(experience?.location ?? '');
  const [description, setDescription] = useState(experience?.description ?? '');
  const [highlights, setHighlights] = useState<string[]>(
    experience?.highlights && experience.highlights.length > 0 ? experience.highlights : ['']
  );
  const [techStack, setTechStack] = useState<string[]>(experience?.techStack ?? []);
  const [techInput, setTechInput] = useState('');
  const [linkUrl, setLinkUrl] = useState(experience?.linkUrl ?? '');
  const [icon, setIcon] = useState(experience?.icon ?? 'pi pi-briefcase');
  const [isFeatured, setIsFeatured] = useState(experience?.isFeatured ?? false);
  const [isVisible, setIsVisible] = useState(experience?.isVisible ?? true);
  const [submitting, setSubmitting] = useState(false);

  const isProject = entryType === 'project';
  const categorySuggestions = isProject ? PROJECT_CATEGORY_SUGGESTIONS : WORK_CATEGORY_SUGGESTIONS;

  function addTechFromRaw(raw: string) {
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setTechStack((prev) => Array.from(new Set([...prev, ...incoming])).slice(0, 50));
  }

  function handleTechKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (techInput.trim()) {
        addTechFromRaw(techInput);
        setTechInput('');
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
  const effectiveTechStack = techInput.trim()
    ? Array.from(
        new Set([
          ...techStack,
          ...techInput
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        ])
      ).slice(0, 50)
    : techStack;

  return (
    <form
      action={action}
      method="post"
      onSubmit={() => setSubmitting(true)}
      className="space-y-5"
    >
      {mode === 'edit' && experience && (
        <>
          <input type="hidden" name="id" value={experience.id} />
          <input type="hidden" name="sortOrder" value={experience.sortOrder} />
        </>
      )}
      <input type="hidden" name="entryType" value={entryType} />
      <input type="hidden" name="highlights" value={JSON.stringify(cleanedHighlights)} />
      <input type="hidden" name="techStack" value={effectiveTechStack.join(', ')} />
      <input type="hidden" name="icon" value={icon} />

      {/* 1. Title & Category */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            {isProject ? 'Nama Project / Sistem *' : 'Jabatan / Role *'}
          </label>
          <input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isProject ? 'Contoh: Configurable Gamification & Event Platform' : 'Contoh: Frontend & Full-Stack Web Developer'
            }
            className={inputCls}
            required
            disabled={disabled}
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">Kategori / Label</label>
          <input
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={isProject ? 'Production / Client / Personal' : 'Full-Time / Internship / Academic'}
            className={inputCls}
            disabled={disabled}
          />
          <div className="flex flex-wrap gap-1.5">
            {categorySuggestions.map((cat) => (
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

      {/* 3. Period/Scope, Company/Client, Role, Location */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            {isProject ? 'Scope / Metrik Singkat' : 'Periode Waktu'}
          </label>
          <input
            name="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            placeholder={isProject ? 'Contoh: 7+ Live Japan Campaigns / 570+ Commits' : 'Contoh: Oct 2024 – Present'}
            className={inputCls}
            disabled={disabled}
          />
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            {isProject ? 'Klien / Sektor' : 'Perusahaan / Institusi'}
          </label>
          <input
            name="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder={isProject ? 'Contoh: Japan B2B2C Client / Hospitality Client' : 'Contoh: PT Dynamic Talenta Navigator'}
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            {isProject ? 'Peran di Project' : 'Sub-Role / Status (opsional)'}
          </label>
          <input
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder={isProject ? 'Contoh: Lead Frontend & Full-Stack Contributor' : 'Contoh: Full-Time Developer'}
            className={inputCls}
            disabled={disabled}
          />
          {isProject && (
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
          )}
        </div>

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            {isProject ? 'Status / Lokasi (opsional)' : 'Lokasi'}
          </label>
          <input
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={isProject ? 'Contoh: Production · NDA / Client Project' : 'Contoh: Onsite · Semarang, Indonesia'}
            className={inputCls}
            disabled={disabled}
          />
        </div>
      </div>

      {/* 4. Description */}
      <div className="grid gap-1.5">
        <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
          Ringkasan Singkat (opsional jika sudah ada poin highlight)
        </label>
        <textarea
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan konteks sistem, tanggung jawab utama, atau dampak bisnisnya..."
          rows={3}
          className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20 disabled:opacity-60"
          disabled={disabled}
        />
      </div>

      {/* 5. Dynamic Highlights */}
      <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Poin Highlight / Pencapaian (Dinamis)</div>
            <div className="text-[11px] text-gray-500 dark:text-white/60">
              Tip: Gunakan format <code className="px-1 py-0.5 rounded bg-black/5 dark:bg-white/10">**Judul Poin:** keterangan</code> agar lead-in tampil tebal.
            </div>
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
                placeholder="Contoh: **Stripe Engineering:** Integrated Stripe Elements checkout & subscription lifecycles..."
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

      {/* 6. Dynamic Tech Stack */}
      <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-2.5">
        <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Tech Stack (Dinamis)</div>

        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 text-white dark:bg-white/15 px-3 py-1 text-xs font-medium"
              >
                {tech}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => setTechStack((prev) => prev.filter((t) => t !== tech))}
                  className="text-white/70 hover:text-white font-bold leading-none"
                  aria-label={`Hapus ${tech}`}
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
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            onKeyDown={handleTechKeyDown}
            placeholder="Ketik tech stack lalu tekan Enter (atau pisah koma)..."
            disabled={disabled}
            className={inputCls}
          />
          <button
            type="button"
            disabled={disabled || !techInput.trim()}
            onClick={() => {
              addTechFromRaw(techInput);
              setTechInput('');
            }}
            className="shrink-0 h-10 px-4 rounded-lg bg-gray-900 text-white dark:bg-white/15 text-xs font-medium disabled:opacity-40"
          >
            Tambah
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TECH_SUGGESTIONS.filter((s) => !techStack.includes(s)).map((sug) => (
            <button
              key={sug}
              type="button"
              disabled={disabled}
              onClick={() => setTechStack((prev) => (prev.includes(sug) ? prev : [...prev, sug]))}
              className="rounded-full bg-black/5 dark:bg-white/10 hover:bg-black/10 px-2.5 py-0.5 text-[11px] text-gray-700 dark:text-white/75"
            >
              + {sug}
            </button>
          ))}
        </div>
      </div>

      {/* 7. Icon & Link */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-white/50 dark:bg-black/15 p-3.5 space-y-2">
          <div className="text-xs font-semibold text-gray-800 dark:text-white/85">Ikon Tampilan</div>
          <div className="flex flex-wrap gap-1.5">
            {EXPERIENCE_ICON_OPTIONS.map((opt) => {
              const active = icon === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => setIcon(opt.value)}
                  title={opt.label}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition',
                    active
                      ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                      : 'bg-white dark:bg-white/10 text-gray-700 dark:text-white/80 ring-1 ring-black/10 dark:ring-white/10 hover:bg-black/5',
                  ].join(' ')}
                >
                  <ExperienceIcon icon={opt.value} entryType={entryType} className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-1.5 content-start">
          <label className="text-xs font-semibold text-gray-700 dark:text-white/80">
            Link Live / Referensi (opsional — kosongkan jika NDA)
          </label>
          <input
            name="linkUrl"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://mypkunc.vercel.app"
            className={inputCls}
            disabled={disabled}
          />
          <p className="text-[11px] text-gray-500 dark:text-white/60">
            Jika diisi, tombol kunjungi link akan tampil di kartu Experience.
          </p>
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
            {submitting ? 'Menyimpan...' : mode === 'create' ? 'Tambah Experience' : 'Simpan Perubahan'}
          </button>

          {mode === 'edit' && (
            <button
              type="submit"
              formAction="/api/admin/experiences/delete"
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
