// src/components/JoinPortfolioForm.tsx
//
// The short way to join (14 Dec 2026): name, phone, email, trades, GST
// number and a PDF of the contractor's portfolio. The team makes the listing
// from it. Shown first on /join, with the full form one tap away. Everything
// but the PDF lives in the page, so it carries over when someone switches.
//
// The PDF uploads as soon as it is picked, straight to Vercel Blob (see
// src/app/api/join/portfolio/upload/route.ts); Send only carries its address.

'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import TradeTypePicker from '@/components/TradeTypePicker';
import { tradeOf } from '@/lib/trade-types';
import { JOIN_MAX_PORTFOLIO_BYTES, JOIN_MAX_PORTFOLIO_MB } from '@/lib/join-form';

type Props = {
  inputClass: string;
  businessName: string;
  onBusinessName: (v: string) => void;
  phone: string;
  onPhone: (v: string) => void;
  email: string;
  onEmail: (v: string) => void;
  tradeTypes: string[];
  onTradeTypes: (v: string[]) => void;
  gstNumber: string;
  onGstNumber: (v: string) => void;
  active: boolean; // this form is the one showing
  onSent: () => void;
};

const UPLOAD_FAILED =
  'Your PDF did not upload. Check your internet and pick it again, or send it to us on WhatsApp.';

// Some phones give a PDF no type, or the wrong one, so look inside: every PDF
// has this marker within its first 1024 bytes.
async function looksLikePdf(file: File): Promise<boolean> {
  try {
    return (await file.slice(0, 1024).text()).includes('%PDF-');
  } catch {
    return false;
  }
}

function sizeLabel(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb < 1 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${mb.toFixed(1)} MB`;
}

export default function JoinPortfolioForm({
  inputClass,
  businessName,
  onBusinessName,
  phone,
  onPhone,
  email,
  onEmail,
  tradeTypes,
  onTradeTypes,
  gstNumber,
  onGstNumber,
  active,
  onSent,
}: Props) {
  const [pdf, setPdf] = useState<{ url: string; name: string; size: number } | null>(null);
  // 0 to 100 while a PDF is going up, null otherwise.
  const [progress, setProgress] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // so the same file can be picked again after a failure
    if (!file) return;
    setPdfError(null);
    setError(null);

    if (file.size > JOIN_MAX_PORTFOLIO_BYTES) {
      setPdfError(
        `This PDF is ${sizeLabel(file.size)}. The most we can take here is ${JOIN_MAX_PORTFOLIO_MB} MB, so please send it to us on WhatsApp instead.`
      );
      return;
    }
    if (!(await looksLikePdf(file))) {
      setPdfError('That file is not a PDF. Please pick the PDF of your portfolio.');
      return;
    }

    setProgress(0);
    // The last progress report can arrive after the upload has finished;
    // without this it would leave the form stuck on "Uploading 100%".
    let finished = false;
    try {
      // Loaded only when needed, so the page itself stays light.
      const { uploadPresigned } = await import('@vercel/blob/client');
      const blob = await uploadPresigned(`join/portfolio-${crypto.randomUUID()}.pdf`, file, {
        access: 'public',
        contentType: 'application/pdf',
        handleUploadUrl: '/api/join/portfolio/upload',
        onUploadProgress: ({ percentage }) => {
          if (!finished) setProgress(Math.round(percentage));
        },
      });
      setPdf({ url: blob.url, name: file.name, size: file.size });
    } catch {
      setPdfError(UPLOAD_FAILED);
    } finally {
      finished = true;
      setProgress(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!tradeTypes.some((t) => tradeOf(t) !== null)) {
      setError('Pick your trade and tick at least one thing you do.');
      return;
    }
    if (!pdf) {
      setError('Add your portfolio PDF first.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/join/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessName, phone, email, tradeTypes, gstNumber, portfolioUrl: pdf.url, consent }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setSubmitting(false);
        return;
      }
      onSent();
    } catch {
      setError('Something went wrong. Please check your internet and try again.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="quick-name" className="block text-sm font-medium mb-1.5">Business name</label>
        <input id="quick-name" type="text" required maxLength={200} value={businessName}
          autoComplete="organization" onChange={(e) => onBusinessName(e.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor="quick-phone" className="block text-sm font-medium mb-1.5">Phone (WhatsApp)</label>
        <input id="quick-phone" type="tel" required maxLength={20} value={phone} autoComplete="tel"
          onChange={(e) => onPhone(e.target.value)} placeholder="+91XXXXXXXXXX" className={inputClass} />
      </div>
      <div>
        <label htmlFor="quick-email" className="block text-sm font-medium mb-1.5">Email</label>
        <input id="quick-email" type="email" required maxLength={320} value={email} autoComplete="email"
          onChange={(e) => onEmail(e.target.value)} className={inputClass} />
      </div>

      <div role="group" aria-labelledby="quick-trade-label">
        <p id="quick-trade-label" className="block text-sm font-medium mb-1.5">Your trade</p>
        {/* key: the picker reads `selected` only when it mounts, so remount it on a switch. */}
        <TradeTypePicker key={String(active)} selected={tradeTypes} onChange={onTradeTypes} />
      </div>
      <div>
        <label htmlFor="quick-gst" className="block text-sm font-medium mb-1.5">GST number</label>
        <input id="quick-gst" type="text" required maxLength={20} value={gstNumber} placeholder="27ABCDE1234F1Z5"
          autoCapitalize="characters" onChange={(e) => onGstNumber(e.target.value)} className={inputClass} />
      </div>

      <div>
        <p className="block text-sm font-medium mb-1.5">Your portfolio</p>
        <input ref={fileInput} id="quick-pdf" type="file" accept="application/pdf,.pdf" onChange={handlePick}
          aria-label="Portfolio PDF" className="sr-only" tabIndex={-1} />
        {pdf ? (
          <div className="flex items-center justify-between gap-3 border border-line rounded-md bg-paper p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{pdf.name}</p>
              <p className="text-xs text-sage mt-0.5">Added, {sizeLabel(pdf.size)}</p>
            </div>
            <button type="button" onClick={() => fileInput.current?.click()} disabled={progress !== null}
              className="text-xs font-medium underline underline-offset-2 shrink-0 disabled:opacity-60">
              {progress !== null ? `Uploading ${progress}%` : 'Change'}
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => fileInput.current?.click()} disabled={progress !== null}
            className="w-full border border-dashed border-stone rounded-md bg-paper px-4 py-7 text-center hover:border-ink">
            <span className="block text-sm font-medium">
              {progress !== null ? `Uploading ${progress}%` : 'Choose your PDF'}
            </span>
            <span className="block text-xs text-stone mt-1">
              {progress !== null
                ? 'Keep this page open until it finishes.'
                : `Company profile or brochure with photos of your work, up to ${JOIN_MAX_PORTFOLIO_MB} MB`}
            </span>
          </button>
        )}
        {pdfError && <p role="alert" className="text-sm text-danger mt-2">{pdfError}</p>}
      </div>

      <label className="flex items-start gap-2.5 text-sm pt-2">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5" />
        <span>
          I agree that (kalm) may use the details and photos in this portfolio to set up my business
          listing, and may contact me about it. See our{' '}
          <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
        </span>
      </label>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}

      <button type="submit" disabled={submitting || progress !== null}
        className="bg-ink text-paper font-medium text-sm py-3 rounded-full hover:bg-stone transition-colors disabled:opacity-60">
        {progress !== null ? 'Waiting for your PDF to upload…' : submitting ? 'Sending…' : 'Send my portfolio'}
      </button>
    </form>
  );
}
