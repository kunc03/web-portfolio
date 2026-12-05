import { isDbConfigured } from '@/lib/db';
import { getExperiences } from '@/lib/experiences';
import AdminExperiencesEditor from '@/components/admin-experiences-editor';
import AdminExperienceForm from '@/components/admin-experience-form';

export const dynamic = 'force-dynamic';

export default async function AdminExperiencesPage(props: {
  searchParams?: Promise<{
    saved?: string;
    deleted?: string;
    imported?: string;
    updated?: string;
    skipped?: string;
    error?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const saved = searchParams?.saved === '1';
  const deleted = searchParams?.deleted === '1';
  const importedCount = searchParams?.imported !== undefined ? Number(searchParams.imported) : null;
  const updatedCount = searchParams?.updated !== undefined ? Number(searchParams.updated) : null;
  const skippedCount = searchParams?.skipped !== undefined ? Number(searchParams.skipped) : null;
  const error = searchParams?.error ?? null;

  const dbReady = isDbConfigured();
  const experiences = await getExperiences({ includeHidden: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Experiences</h1>
          <p className="text-sm text-gray-600 dark:text-white/70 mt-1">
            Kelola Work Experience (timeline karir) beserta poin highlight dan tech stack. Untuk Key Production &amp; Featured Projects dikelola di halaman Projects.
          </p>
        </div>

        <form action="/api/admin/experiences/seed-cv" method="post">
          <button
            type="submit"
            disabled={!dbReady}
            className="h-10 px-4 rounded-xl bg-sky-700 text-white text-xs sm:text-sm font-medium hover:bg-sky-800 disabled:opacity-50 transition"
          >
            + Import Work Experience dari CV
          </button>
        </form>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Experience berhasil disimpan.
        </div>
      )}

      {deleted && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Experience berhasil dihapus.
        </div>
      )}

      {importedCount !== null && !Number.isNaN(importedCount) && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
          Sinkronisasi CV selesai: <strong>{importedCount}</strong> item ditambahkan
          {updatedCount ? `, ${updatedCount} diperbarui` : ''}
          {skippedCount ? `, ${skippedCount} sudah ada sebelumnya` : ''}.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/10 overflow-hidden">
        <div className="p-4 sm:p-6">
          <AdminExperiencesEditor initialItems={experiences} dbReady={dbReady} />
        </div>

        <div className="px-4 sm:px-6 py-6 border-t border-black/10 dark:border-white/10 bg-gray-50/60 dark:bg-white/5">
          <details>
            <summary className="cursor-pointer font-semibold text-gray-900 dark:text-white select-none">
              + Tambah Work Experience Baru
            </summary>
            <div className="mt-4">
              <AdminExperienceForm mode="create" action="/api/admin/experiences/create" disabled={!dbReady} />
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
