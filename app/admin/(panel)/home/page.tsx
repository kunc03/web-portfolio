export const dynamic = 'force-dynamic';

import AdminHomeEditor from '@/components/admin-home-editor';
import { isDbConfigured } from '@/lib/db';
import { DEFAULT_HOME, getHome } from '@/lib/home';

export default async function AdminHomePage(props: {
  searchParams?: Promise<{ saved?: string; error?: string }>;
}) {
  const searchParams = await props.searchParams;
  const saved = searchParams?.saved === '1';
  const error = searchParams?.error ?? null;

  const dbReady = isDbConfigured();
  const home = await getHome();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Home / Intro</h1>
        <p className="text-sm text-gray-600 dark:text-white/70 mt-1">
          Ubah foto profil, teks headline, file CV, link Contact, LinkedIn, dan Git yang tampil di section Home.
        </p>
      </div>

      {saved && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
          Konten Home berhasil disimpan dan langsung diperbarui di halaman utama.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      )}

      <AdminHomeEditor initialData={home} defaultData={DEFAULT_HOME} dbReady={dbReady} />
    </div>
  );
}
