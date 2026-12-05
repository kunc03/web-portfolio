import { getAdminSession } from '@/lib/admin-auth';
import { isDbConfigured } from '@/lib/db';
import { updateHome } from '@/lib/home';
import { uploadMediaFile } from '@/lib/media';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CV_BYTES = 10 * 1024 * 1024; // 10 MB

function getRedirectUrl(req: NextRequest, params: Record<string, string>) {
  const url = new URL('/admin/home', req.url);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  return url;
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.redirect(new URL('/admin/login', req.url), 303);
  if (!isDbConfigured()) {
    return NextResponse.redirect(getRedirectUrl(req, { error: 'Database belum dikonfigurasi' }), 303);
  }

  try {
    const formData = await req.formData();

    let profileImageUrl = String(formData.get('profileImageUrl') ?? '').trim();
    const profileImageFile = formData.get('profileImageFile');
    if (profileImageFile instanceof File && profileImageFile.size > 0) {
      if (!profileImageFile.type.startsWith('image/')) {
        return NextResponse.redirect(getRedirectUrl(req, { error: 'Foto profil harus berupa file gambar' }), 303);
      }
      if (profileImageFile.size > MAX_IMAGE_BYTES) {
        return NextResponse.redirect(getRedirectUrl(req, { error: 'Ukuran foto profil maksimal 5 MB' }), 303);
      }
      profileImageUrl = await uploadMediaFile(profileImageFile, {
        folder: 'home',
        fallbackExt: 'png',
      });
    }

    let cvUrl = String(formData.get('cvUrl') ?? '').trim();
    const cvFile = formData.get('cvFile');
    if (cvFile instanceof File && cvFile.size > 0) {
      const isPdf = cvFile.type === 'application/pdf' || cvFile.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        return NextResponse.redirect(getRedirectUrl(req, { error: 'File CV harus berformat PDF (.pdf)' }), 303);
      }
      if (cvFile.size > MAX_CV_BYTES) {
        return NextResponse.redirect(getRedirectUrl(req, { error: 'Ukuran file CV maksimal 10 MB' }), 303);
      }
      cvUrl = await uploadMediaFile(cvFile, {
        folder: 'home',
        fallbackExt: 'pdf',
        contentType: 'application/pdf',
      });
    }

    await updateHome({
      headline: formData.get('headline'),
      profileImageUrl,
      profileAlt: formData.get('profileAlt'),
      contactLabel: formData.get('contactLabel'),
      contactHref: formData.get('contactHref'),
      cvLabel: formData.get('cvLabel'),
      cvUrl,
      linkedinUrl: formData.get('linkedinUrl'),
      showLinkedin: formData.get('showLinkedin') === 'on',
      githubUrl: formData.get('githubUrl'),
      showGithub: formData.get('showGithub') === 'on',
    });

    revalidatePath('/');
    revalidatePath('/admin/home');
    return NextResponse.redirect(getRedirectUrl(req, { saved: '1' }), 303);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menyimpan perubahan Home';
    return NextResponse.redirect(getRedirectUrl(req, { error: message }), 303);
  }
}
