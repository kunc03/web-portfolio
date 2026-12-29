'use server';

import React from 'react';
import { validateString, getErrorMessage } from '@/lib/utils';
import { Resend } from 'resend';
import ContactFormEmail from '@/email/contact-form-email';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FALLBACK_PUBLIC_ERROR =
  'Email service is temporarily unavailable. Please use Copy Email or email directly.';

export const sendEmail = async (formData: FormData) => {
  const rawEmail = formData.get('senderEmail');
  const rawMessage = formData.get('message');

  if (typeof rawEmail !== 'string' || !validateString(rawEmail, 500) || !EMAIL_PATTERN.test(rawEmail.trim())) {
    return {
      error: 'Please enter a valid email address.',
    };
  }

  if (typeof rawMessage !== 'string' || !validateString(rawMessage, 5000) || rawMessage.trim().length < 2) {
    return {
      error: 'Please enter a valid message.',
    };
  }

  const senderEmail = rawEmail.trim();
  const message = rawMessage.trim();
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();

  if (!apiKey) {
    console.error('[sendEmail] Missing RESEND_API_KEY environment variable.');
    return {
      error: FALLBACK_PUBLIC_ERROR,
    };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() || 'MyPKunc Portfolio <onboarding@resend.dev>';
  const toAddress =
    process.env.CONTACT_TO_EMAIL?.trim() || 'baguskuncoro003@gmail.com';

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: fromAddress,
      to: toAddress,
      subject: `Portfolio inquiry from ${senderEmail}`,
      reply_to: senderEmail,
      react: React.createElement(ContactFormEmail, {
        message,
        senderEmail,
      }),
    });

    if (result && typeof result === 'object' && 'error' in result && result.error) {
      console.error('[sendEmail] Resend returned error:', result.error);
      return {
        error: FALLBACK_PUBLIC_ERROR,
      };
    }

    return {
      data: result,
    };
  } catch (error: unknown) {
    console.error('[sendEmail] Delivery failed:', getErrorMessage(error));
    return {
      error: FALLBACK_PUBLIC_ERROR,
    };
  }
};


