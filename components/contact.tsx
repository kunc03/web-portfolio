'use client';

import { useSectionInView } from '@/lib/hooks';
import React, { useMemo, useState } from 'react';
import SectionHeading from './section-heading';
import { motion } from 'framer-motion';
import { sendEmail } from '@/actions/sendEmail';
import SubmitBtn from './submit-btn';
import toast from 'react-hot-toast';
import { BsCheck2, BsCopy, BsGithub, BsLinkedin } from 'react-icons/bs';
import { FiMail, FiMapPin } from 'react-icons/fi';

const CONTACT_EMAIL = 'baguskuncoro003@gmail.com';

export default function Contact({
  linkedinUrl = 'https://www.linkedin.com/in/bagus-kuncoro-851636275/',
  githubUrl = 'https://github.com/kunc03/',
}: {
  linkedinUrl?: string;
  githubUrl?: string;
}) {
  const { ref } = useSectionInView('#contact');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isFormFilled = useMemo(() => {
    return senderEmail.trim().length > 0 && message.trim().length > 0;
  }, [message, senderEmail]);

  const mailtoFallbackHref = useMemo(() => {
    const subject = encodeURIComponent(
      senderEmail.trim() ? `Portfolio inquiry (${senderEmail.trim()})` : 'Portfolio inquiry'
    );
    const body = encodeURIComponent(message.trim());
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }, [message, senderEmail]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      toast.success('Email address copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy email automatically');
    }
  }

  return (
    <motion.section
      id="contact"
      ref={ref}
      className="mt-8 sm:mt-10 mb-8 sm:mb-12 py-8 sm:py-12 w-full max-w-[68rem] mx-auto scroll-mt-28 text-center relative"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.3 }}
    >
      <SectionHeading
        eyebrow="05 · Contact"
        subtitle="Open for Frontend & Full-Stack Engineering roles, technical collaborations, and freelance consulting."
      >
        Contact me
      </SectionHeading>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch text-left">
        {/* Left Info & Direct Channels Card */}
        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/85 dark:bg-white/[0.05] backdrop-blur-md p-5 sm:p-7 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200 border border-emerald-500/20 px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              Available for Opportunities
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-gray-950 dark:text-white">
                Let&apos;s build something reliable together.
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Reach out directly via email or use the form alongside this card — I usually respond within one business day.
              </p>
            </div>

            <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.12] bg-black/[0.025] dark:bg-white/[0.04] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-gray-800 shadow-sm ring-1 ring-black/10 dark:bg-gray-900 dark:text-sky-300 dark:ring-white/15">
                  <FiMail className="text-sm" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Direct Email
                  </div>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="block truncate text-xs sm:text-sm font-semibold text-gray-900 dark:text-white hover:underline"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-white/10 hover:bg-gray-50 dark:hover:bg-white/15 border border-black/10 dark:border-white/15 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 transition"
              >
                {copied ? (
                  <>
                    <BsCheck2 className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <BsCopy className="text-[11px]" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
              <FiMapPin className="text-xs text-sky-600 dark:text-sky-400" aria-hidden="true" />
              Pekalongan / Semarang · Remote
            </span>

            <div className="flex items-center gap-2">
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.15] border border-black/[0.08] dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-100 transition"
                >
                  <BsLinkedin className="text-xs" aria-hidden="true" />
                  LinkedIn
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.15] border border-black/[0.08] dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-100 transition"
                >
                  <BsGithub className="text-xs" aria-hidden="true" />
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-white/85 dark:bg-white/[0.05] backdrop-blur-md p-5 sm:p-7 shadow-sm">
          <form
            className="flex flex-col gap-4 h-full"
            action={async (formData) => {
              setDeliveryStatus(null);
              const res = await sendEmail(formData);

              if (res?.error) {
                setDeliveryStatus({ type: 'error', text: res.error });
                toast.error(res.error);
                return;
              }

              setSenderEmail('');
              setMessage('');
              const okText = 'Thanks! Your message has been sent successfully.';
              setDeliveryStatus({ type: 'success', text: okText });
              toast.success(okText, {
                duration: 5000,
              });
            }}
          >
            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1.5">
                Your Email
              </label>
              <input
                id="contact-email"
                name="senderEmail"
                value={senderEmail}
                className="w-full h-12 px-4 rounded-xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-gray-950/60 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none"
                type="email"
                required
                maxLength={500}
                placeholder="name@company.com"
                onChange={(e) => {
                  setSenderEmail(e.currentTarget.value);
                  if (deliveryStatus) setDeliveryStatus(null);
                }}
              />
            </div>

            <div className="flex-1 flex flex-col">
              <label htmlFor="contact-message" className="block text-xs font-semibold text-gray-700 dark:text-gray-200 mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={message}
                className="w-full flex-1 min-h-[10.5rem] p-4 rounded-xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-gray-950/60 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all outline-none resize-y"
                required
                maxLength={5000}
                placeholder="Tell me about the role, project scope, or timeline..."
                onChange={(e) => {
                  setMessage(e.currentTarget.value);
                  if (deliveryStatus) setDeliveryStatus(null);
                }}
              />
            </div>

            {deliveryStatus && (
              <div
                role="status"
                className={[
                  'rounded-xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2',
                  deliveryStatus.type === 'success'
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200',
                ].join(' ')}
              >
                <span>{deliveryStatus.text}</span>
                {deliveryStatus.type === 'error' && (
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80 shrink-0"
                  >
                    Open Email App
                  </a>
                )}
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <SubmitBtn disabled={!isFormFilled} />
            </div>
          </form>
        </div>
      </div>
    </motion.section>
  );
}
