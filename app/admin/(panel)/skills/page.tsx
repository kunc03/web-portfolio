import { isDbConfigured } from '@/lib/db';
import { getSkills } from '@/lib/skills';
import AdminSkillsEditor from '@/components/admin-skills-editor';

export const dynamic = 'force-dynamic';

export default async function AdminSkillsPage(props: {
  searchParams?: Promise<{ imported?: string; skipped?: string; error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const importedCount = searchParams?.imported !== undefined ? Number(searchParams.imported) : null;
  const skippedCount = searchParams?.skipped !== undefined ? Number(searchParams.skipped) : null;
  const error = searchParams?.error ?? null;

  const dbReady = isDbConfigured();
  const skills = await getSkills({ includeHidden: true });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Skills</h1>
          <p className="text-sm text-gray-600 dark:text-white/70 mt-1">Ubah skill list yang tampil di section Skills.</p>
        </div>

        <form action="/api/admin/skills/seed-cv" method="post">
          <button
            type="submit"
            disabled={!dbReady}
            className="h-10 px-4 rounded-xl bg-sky-700 text-white text-xs sm:text-sm font-medium hover:bg-sky-800 disabled:opacity-50 transition"
          >
            + Sync Skills dari CV
          </button>
        </form>
      </div>

      {importedCount !== null && !Number.isNaN(importedCount) && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:bg-sky-500/10 dark:text-sky-200">
          Sinkronisasi Skills CV selesai: <strong>{importedCount}</strong> ditambahkan
          {skippedCount ? `, ${skippedCount} sudah ada` : ''}.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/10 overflow-hidden">
        <div className="p-4 sm:p-6">
          <AdminSkillsEditor initialItems={skills} dbReady={dbReady} />
        </div>

        <div className="px-4 sm:px-6 py-6 border-t border-black/10 dark:border-white/10 bg-gray-50/60 dark:bg-white/5">
          <h3 className="font-semibold text-gray-900 dark:text-white">Tambah Skill</h3>
          <form action="/api/admin/skills/create" method="post" className="mt-4 flex flex-wrap gap-3 items-center">
            <input
              name="name"
              placeholder="Nama skill"
              className="h-10 w-56 px-3 rounded-lg text-sm bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 disabled:opacity-60"
              required
              disabled={!dbReady}
            />
            <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-white/80">
              <input name="isVisible" type="checkbox" defaultChecked className="h-4 w-4 accent-gray-900 dark:accent-white" disabled={!dbReady} />
              Tampil
            </label>
            <button
              type="submit"
              disabled={!dbReady}
              className="h-10 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-950 disabled:opacity-50 disabled:hover:bg-gray-900"
            >
              Tambah
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
