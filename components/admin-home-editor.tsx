'use client';

import { useEffect, useState } from 'react';
import { BsArrowRight, BsLinkedin } from 'react-icons/bs';
import { FaGitSquare } from 'react-icons/fa';
import { HiDownload } from 'react-icons/hi';
import { parseHeadlineTokens } from '@/lib/home-format';
import type { HomeContent } from '@/lib/home';

interface AdminHomeEditorProps {
  initialData: HomeContent;
  defaultData: HomeContent;
  dbReady: boolean;
}

export default function AdminHomeEditor({ initialData, defaultData, dbReady }: AdminHomeEditorProps) {
  const [headline, setHeadline] = useState(initialData.headline);
  const [profileImageUrl, setProfileImageUrl] = useState(initialData.profileImageUrl);
  const [profileAlt, setProfileAlt] = useState(initialData.profileAlt);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [contactLabel, setContactLabel] = useState(initialData.contactLabel);
  const [contactHref, setContactHref] = useState(initialData.contactHref);
  const [cvLabel, setCvLabel] = useState(initialData.cvLabel);
  const [cvUrl, setCvUrl] = useState(initialData.cvUrl);
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [linkedinUrl, setLinkedinUrl] = useState(initialData.linkedinUrl);
  const [showLinkedin, setShowLinkedin] = useState(initialData.showLinkedin);
  const [githubUrl, setGithubUrl] = useState(initialData.githubUrl);
  const [showGithub, setShowGithub] = useState(initialData.showGithub);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  function handleImageFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    if (file) {
      setLocalPreviewUrl(URL.createObjectURL(file));
    } else {
      setLocalPreviewUrl(null);
    }
  }

  function handleCvFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setCvFileName(file ? file.name : null);
  }

  const activeAvatarSrc = localPreviewUrl || profileImageUrl || defaultData.profileImageUrl;
  const tokens = parseHeadlineTokens(headline || defaultData.headline);

  const inputCls = [
    'h-10 w-full rounded-xl px-3 text-sm',
    'bg-white/80 dark:bg-black/20',
    'ring-1 ring-inset ring-black/10 dark:ring-white/10',
    'focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20',
    !dbReady ? 'opacity-60 cursor-not-allowed' : '',
  ].join(' ');

  return (
    <div className="space-y-6">
      {/* Live Preview */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-gray-950 text-white p-6 sm:p-8 text-center shadow-inner">
        <div className="text-[11px] uppercase tracking-wider text-white/50 mb-4">Live Preview Section Home</div>
        <div className="flex justify-center mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeAvatarSrc}
            alt={profileAlt || defaultData.profileAlt}
            className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-xl bg-gray-800"
          />
        </div>
        <p className="mx-auto max-w-2xl text-lg sm:text-2xl font-medium leading-relaxed text-white mb-6">
          {tokens.map((tok, i) => {
            if (tok.type === 'bold') {
              return (
                <span key={i} className="font-bold">
                  {tok.value}
                </span>
              );
            }
            if (tok.type === 'italic') {
              return (
                <span key={i} className="italic">
                  {tok.value}
                </span>
              );
            }
            return <span key={i}>{tok.value}</span>;
          })}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-medium">
          <span className="bg-gray-900 border border-white/15 text-white px-5 py-2.5 inline-flex items-center gap-2 rounded-full">
            {contactLabel || defaultData.contactLabel}
            <BsArrowRight className="opacity-70" />
          </span>
          <span className="bg-white/10 border border-white/15 text-white px-5 py-2.5 inline-flex items-center gap-2 rounded-full">
            {cvLabel || defaultData.cvLabel}
            <HiDownload className="opacity-70" />
          </span>
          {showLinkedin && linkedinUrl.trim() && (
            <span className="bg-white/10 border border-white/15 text-white/85 px-4 py-3 inline-flex items-center rounded-full">
              <BsLinkedin />
            </span>
          )}
          {showGithub && githubUrl.trim() && (
            <span className="bg-white/10 border border-white/15 text-white/85 px-4 py-3 inline-flex items-center rounded-full">
              <FaGitSquare />
            </span>
          )}
        </div>
      </div>

      {/* Form */}
      <form
        action="/api/admin/home/update"
        method="post"
        encType="multipart/form-data"
        onSubmit={() => setSubmitting(true)}
        className="space-y-6"
      >
        {/* Profile Image & Alt */}
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">1. Foto Profil</h2>
            <button
              type="button"
              disabled={!dbReady}
              onClick={() => {
                setProfileImageUrl(defaultData.profileImageUrl);
                setProfileAlt(defaultData.profileAlt);
                if (localPreviewUrl) {
                  URL.revokeObjectURL(localPreviewUrl);
                  setLocalPreviewUrl(null);
                }
              }}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 dark:text-white/70 dark:hover:text-white underline disabled:opacity-50"
            >
              Reset Default
            </button>
          </div>

          <div className="flex flex-wrap items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeAvatarSrc}
              alt="Avatar saat ini"
              className="h-20 w-20 rounded-full object-cover ring-2 ring-black/10 dark:ring-white/20 shrink-0 bg-gray-200 dark:bg-gray-800"
            />
            <div className="flex-1 min-w-[16rem] grid gap-3">
              <div className="grid gap-1">
                <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-profile-file">
                  Upload Foto Baru (opsional, maks 5 MB)
                </label>
                <input
                  id="home-profile-file"
                  name="profileImageFile"
                  type="file"
                  accept="image/*"
                  disabled={!dbReady}
                  onChange={handleImageFileChange}
                  className="text-sm text-gray-700 dark:text-white/80 file:mr-3 file:h-9 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-900 file:text-white hover:file:bg-gray-950 file:cursor-pointer disabled:opacity-60"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-profile-url">
                    Atau URL / Path Foto
                  </label>
                  <input
                    id="home-profile-url"
                    name="profileImageUrl"
                    value={profileImageUrl}
                    onChange={(e) => setProfileImageUrl(e.target.value)}
                    placeholder="/Bisa2.png atau https://..."
                    disabled={!dbReady}
                    className={inputCls}
                  />
                </div>
                <div className="grid gap-1">
                  <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-profile-alt">
                    Alt Text Foto
                  </label>
                  <input
                    id="home-profile-alt"
                    name="profileAlt"
                    value={profileAlt}
                    onChange={(e) => setProfileAlt(e.target.value)}
                    placeholder="Kunc portrait"
                    disabled={!dbReady}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-semibold text-gray-900 dark:text-white" htmlFor="home-headline">
              2. Teks Headline Home
            </label>
            <button
              type="button"
              disabled={!dbReady}
              onClick={() => setHeadline(defaultData.headline)}
              className="text-xs font-medium text-gray-600 hover:text-gray-900 dark:text-white/70 dark:hover:text-white underline disabled:opacity-50"
            >
              Reset Default
            </button>
          </div>
          <textarea
            id="home-headline"
            name="headline"
            rows={3}
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            disabled={!dbReady}
            className={[
              'w-full rounded-xl px-3 py-2 text-sm',
              'bg-white/80 dark:bg-black/20',
              'ring-1 ring-inset ring-black/10 dark:ring-white/10',
              'focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/20',
              !dbReady ? 'opacity-60 cursor-not-allowed' : '',
            ].join(' ')}
          />
          <p className="text-xs text-gray-600 dark:text-white/70">
            Tips format: gunakan <code>**teks**</code> untuk <strong>bold</strong> dan <code>*teks*</code> untuk <em>italic</em>.
          </p>
        </div>

        {/* Contact & CV */}
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-4 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">3. Tombol Utama &amp; File CV</h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="grid gap-1">
              <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-contact-label">
                Teks Tombol Contact
              </label>
              <input
                id="home-contact-label"
                name="contactLabel"
                value={contactLabel}
                onChange={(e) => setContactLabel(e.target.value)}
                required
                disabled={!dbReady}
                className={inputCls}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-contact-href">
                Link Tombol Contact (#contact, mailto:, atau https://)
              </label>
              <input
                id="home-contact-href"
                name="contactHref"
                value={contactHref}
                onChange={(e) => setContactHref(e.target.value)}
                required
                disabled={!dbReady}
                className={inputCls}
              />
            </div>
          </div>

          <div className="border-t border-black/10 dark:border-white/10 pt-4 space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="grid gap-1">
                <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-cv-label">
                  Teks Tombol CV
                </label>
                <input
                  id="home-cv-label"
                  name="cvLabel"
                  value={cvLabel}
                  onChange={(e) => setCvLabel(e.target.value)}
                  required
                  disabled={!dbReady}
                  className={inputCls}
                />
              </div>
              <div className="grid gap-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-cv-url">
                    URL / Path File CV
                  </label>
                  <div className="flex items-center gap-3">
                    {cvUrl && (
                      <a
                        href={cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Lihat CV
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={!dbReady}
                      onClick={() => setCvUrl(defaultData.cvUrl)}
                      className="text-xs font-medium text-gray-600 hover:text-gray-900 dark:text-white/70 dark:hover:text-white underline disabled:opacity-50"
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <input
                  id="home-cv-url"
                  name="cvUrl"
                  value={cvUrl}
                  onChange={(e) => setCvUrl(e.target.value)}
                  placeholder="/CV.pdf atau https://..."
                  required
                  disabled={!dbReady}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-1">
              <label className="text-xs font-medium text-gray-600 dark:text-white/70" htmlFor="home-cv-file">
                Upload File CV Baru (PDF, opsional, maks 10 MB — otomatis menggantikan URL CV saat disimpan)
              </label>
              <input
                id="home-cv-file"
                name="cvFile"
                type="file"
                accept="application/pdf,.pdf"
                disabled={!dbReady}
                onChange={handleCvFileChange}
                className="text-sm text-gray-700 dark:text-white/80 file:mr-3 file:h-9 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-900 file:text-white hover:file:bg-gray-950 file:cursor-pointer disabled:opacity-60"
              />
              {cvFileName && (
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  File siap diupload: <strong>{cvFileName}</strong>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Social & Git Links */}
        <div className="rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-4 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">4. Link Sosial &amp; Git</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-600 dark:text-white/70 block" htmlFor="home-linkedin-url">
                URL LinkedIn
              </label>
              <input
                id="home-linkedin-url"
                name="linkedinUrl"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/in/..."
                disabled={!dbReady}
                className={inputCls}
              />
              <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-white/80">
                <input
                  name="showLinkedin"
                  type="checkbox"
                  checked={showLinkedin}
                  onChange={(e) => setShowLinkedin(e.target.checked)}
                  disabled={!dbReady}
                  className="h-4 w-4 accent-gray-900 dark:accent-white"
                />
                Tampilkan tombol LinkedIn
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-gray-600 dark:text-white/70 block" htmlFor="home-github-url">
                URL GitHub / Git
              </label>
              <input
                id="home-github-url"
                name="githubUrl"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                disabled={!dbReady}
                className={inputCls}
              />
              <label className="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-white/80">
                <input
                  name="showGithub"
                  type="checkbox"
                  checked={showGithub}
                  onChange={(e) => setShowGithub(e.target.checked)}
                  disabled={!dbReady}
                  className="h-4 w-4 accent-gray-900 dark:accent-white"
                />
                Tampilkan tombol Git / GitHub
              </label>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between gap-3">
          {!dbReady ? (
            <div className="text-sm text-amber-800 dark:text-amber-200">
              Database belum dikonfigurasi. Perubahan tidak bisa disimpan.
            </div>
          ) : (
            <div className="text-xs text-gray-600 dark:text-white/70">
              Perubahan langsung tampil di halaman utama tanpa perlu deploy ulang.
            </div>
          )}
          <button
            type="submit"
            disabled={!dbReady || submitting}
            className="h-10 rounded-xl px-5 text-sm font-medium bg-gray-900 text-white hover:bg-gray-800 dark:bg-white/15 dark:text-white dark:hover:bg-white/20 disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
          >
            {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </div>
  );
}
