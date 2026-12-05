import { getDbPool, isDbConfigured } from '@/lib/db';
import { put } from '@vercel/blob';

export type StoredMediaFile = {
  id: number;
  filename: string;
  mimeType: string;
  data: Buffer;
};

async function ensureMediaTable() {
  if (!isDbConfigured()) return;
  const pool = getDbPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS media_files (
      id SERIAL PRIMARY KEY,
      folder TEXT NOT NULL DEFAULT 'home',
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

function sanitizeFilename(name: string, fallbackExt: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^_+/, '');
  if (!base) return `file-${Date.now()}.${fallbackExt}`;
  return base.slice(0, 120);
}

let blobStoreUnavailable = false;

/**
 * Uploads a File to Vercel Blob when a valid store token is available,
 * and falls back to storing the binary in PostgreSQL (`media_files`) when
 * Vercel Blob is unconfigured or unavailable (e.g. store deleted/missing).
 */
export async function uploadMediaFile(
  file: File,
  opts: { folder: string; fallbackExt: string; contentType?: string }
): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || opts.fallbackExt;
  const safeName = sanitizeFilename(file.name, ext);
  const blobPath = `${opts.folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const mimeType = opts.contentType || file.type || 'application/octet-stream';

  if (process.env.BLOB_READ_WRITE_TOKEN && !blobStoreUnavailable) {
    try {
      const blob = await put(blobPath, file, {
        access: 'public',
        ...(opts.contentType ? { contentType: opts.contentType } : {}),
      });
      return blob.url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('store does not exist')) {
        blobStoreUnavailable = true;
      }
      console.info(`[media] Vercel Blob dilewati (${msg}), menggunakan penyimpanan PostgreSQL.`);
    }
  }

  if (!isDbConfigured()) {
    throw new Error('Penyimpanan file tidak tersedia (Vercel Blob dan Database tidak aktif)');
  }

  await ensureMediaTable();
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const pool = getDbPool();
  const { rows } = await pool.query<{ id: number }>(
    `
      INSERT INTO media_files (folder, filename, mime_type, size_bytes, data)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `,
    [opts.folder, safeName, mimeType, buffer.length, buffer]
  );

  const id = rows[0]?.id;
  if (!id) {
    throw new Error('Gagal menyimpan file ke database');
  }

  return `/api/media/${id}/${encodeURIComponent(safeName)}`;
}

export async function getMediaFileById(id: number): Promise<StoredMediaFile | null> {
  if (!isDbConfigured() || !Number.isFinite(id) || id <= 0) return null;

  try {
    await ensureMediaTable();
    const pool = getDbPool();
    const { rows } = await pool.query<{
      id: number;
      filename: string;
      mime_type: string;
      data: Buffer;
    }>(
      `
        SELECT id, filename, mime_type, data
        FROM media_files
        WHERE id = $1
        LIMIT 1
      `,
      [id]
    );

    const row = rows[0];
    if (!row) return null;

    return {
      id: row.id,
      filename: row.filename,
      mimeType: row.mime_type,
      data: row.data,
    };
  } catch {
    return null;
  }
}
