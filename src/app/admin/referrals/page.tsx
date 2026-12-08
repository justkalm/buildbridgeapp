// src/app/admin/referrals/page.tsx
//
// Referrals (8 Dec 2026): every Verified contractor, each with buttons to
// send them the "forward this" image and a short message on WhatsApp, asking
// them to pass (kalm) on to contractors they work with. The QR on the image
// opens a chat with (kalm) with a message already typed.
//
// Nothing is sent from the server and nothing is stored in the database:
// the admin presses send in WhatsApp themselves, and the "Sent" ticks live in
// this browser only (see referral-list.tsx).

import Image from 'next/image';
import { redirect } from 'next/navigation';
import AdminTabs from '@/components/AdminTabs';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { prisma } from '@/lib/prisma';
import { isDemoLicense } from '@/lib/license';
import { displayName } from '@/lib/display-name';
import { REFERRAL_IMAGE_PATH, referralWhatsappText, whatsappMessageLink } from '@/lib/whatsapp';
import ReferralList, { type ReferralRow } from './referral-list';

export default async function ReferralsPage() {
  if (!(await isAdminAuthenticated())) redirect('/admin');

  const contractors = await prisma.contractor.findMany({
    where: { verificationStatus: 'VERIFIED' },
    select: { slug: true, name: true, phone: true, licenseNumber: true },
    orderBy: { name: 'asc' },
  });

  const rows: ReferralRow[] = contractors
    .filter((c) => !isDemoLicense(c.licenseNumber))
    .map((c) => {
      const name = displayName(c.name);
      const text = referralWhatsappText(name);
      return { slug: c.slug, name, phone: c.phone, text, chatLink: whatsappMessageLink(c.phone, text) };
    });

  return (
    <main className="min-h-screen bg-paper py-10 px-6">
      <div className="max-w-4xl mx-auto">
        <AdminTabs active="referrals" />
        <h1 className="font-display font-bold text-2xl tracking-tight mb-1">Referrals</h1>
        <p className="text-sm text-stone mb-6">
          Send each verified contractor this image with a short message, asking them to forward it to contractors they
          know. Anyone who scans the QR gets a WhatsApp chat with (kalm), with a message ready to send.
        </p>

        <div className="flex flex-col sm:flex-row gap-5 mb-8">
          <Image
            src={REFERRAL_IMAGE_PATH}
            alt="The forward-this referral image"
            width={216}
            height={270}
            className="border border-line rounded-md shrink-0"
          />
          <div className="text-sm text-stone space-y-2">
            <p>
              <span className="text-ink font-medium">On your phone:</span> tap Share, choose WhatsApp, then the
              contractor. The image and message go together.
            </p>
            <p>
              <span className="text-ink font-medium">On a laptop, or if Share isn&apos;t offered:</span> Open chat
              goes straight to their chat with the message typed in. Attach the image there (Download image below).
            </p>
            <p>If the message doesn&apos;t come through with the image, tap Copy message and paste it.</p>
            <a
              href={REFERRAL_IMAGE_PATH}
              download="kalm-referral.png"
              className="inline-block text-ink underline underline-offset-2"
            >
              Download image
            </a>
          </div>
        </div>

        <ReferralList rows={rows} />
      </div>
    </main>
  );
}
