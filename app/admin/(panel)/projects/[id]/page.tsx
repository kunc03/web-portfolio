import { isDbConfigured } from '@/lib/db';
import { getProjects } from '@/lib/projects';
import AdminProjectForm from '@/components/admin-project-form';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AdminProjectDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const saved = searchParams?.saved === '1';
  const error = searchParams?.error ?? null;

  const dbReady = isDbConfigured();
  const id = Number(params.id);
  if (!Number.isFinite(id) || id <= 0) redirect('/admin/projects');

  const projects = await getProjects({ includeHidden: true });
  const sortedProjects = [...projects].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  const project = sortedProjects.find((p) => p.id === id) ?? null;
  if (!project) redirect('/admin/projects');

  const disabled = !dbReady || project.id <= 0;
  const orderNumber = sortedProjects.findIndex((p) => p.id === project.id) + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Edit Project</h1>
          <p className="text-sm text-gray-600 dark:text-white/70 mt-1">
            Ubah detail project, poin highlight, tech stack, gambar, dan status tampil secara dinamis.
          </p>
        </div>
        <Link
          href="/admin/projects"
          className="h-10 inline-flex items-center px-4 rounded-lg bg-white dark:bg-white/10 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-sm font-medium text-gray-900 dark:text-white hover:bg-black/5 dark:hover:bg-white/15"
        >
          Kembali
        </Link>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Perubahan project berhasil disimpan.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/10 overflow-hidden">
        <div className="p-4 sm:p-6">
          <div className="rounded-xl ring-1 ring-inset ring-black/5 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-4 sm:p-5">
            <AdminProjectForm
              mode="edit"
              action="/api/admin/projects/update"
              project={project}
              orderNumber={orderNumber}
              disabled={disabled}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
