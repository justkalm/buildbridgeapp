// src/lib/message-notifications.ts
//
// "You have a new message" for the other side of a conversation, by email
// AND as a phone/browser notification (the owner's rule: every
// notification goes by email and in the app; push is the app's way of
// reaching someone who isn't looking at it). The in-app unread badge needs
// nothing from here; it's computed from the messages themselves.
//
// Push goes out for every message, each as its own notification (see the
// note at the sendPush call for why they aren't grouped by conversation).
// Email is throttled: at most one per unread batch, i.e. only if we haven't
// emailed this side since they last read the thread (see notifiedAt on
// QuoteRequest in schema.prisma), so a quick back-and-forth doesn't flood
// an inbox.
//
// The email and notification include a short preview of the message (the
// owner's decision: previews are what make people open it). Read-then-write
// rather than one atomic update, so two messages sent in the same instant
// could both email; the worst case is one duplicate email.

import { prisma } from '@/lib/prisma';
import { sendNewMessageEmail } from '@/lib/email';
import { sendPush } from '@/lib/push';
import { conversationTitle } from '@/lib/conversations';
import { blurredLeadIdsFor } from '@/lib/quote-request-access';
import { notificationTextFor } from '@/lib/notification-text';
import { requesterContactFor } from '@/lib/contractor-buyer';
export { messagePreview } from '@/lib/notification-text';

export async function notifyNewMessage(
  quoteRequestId: string,
  senderRole: 'DEVELOPER' | 'CONTRACTOR',
  body: string
): Promise<void> {
  const qr = await prisma.quoteRequest.findUnique({
    where: { id: quoteRequestId },
    select: {
      kind: true,
      projectType: true,
      location: true,
      developerId: true,
      contractorId: true,
      developerLastReadAt: true,
      contractorLastReadAt: true,
      developerNotifiedAt: true,
      contractorNotifiedAt: true,
      developer: { select: { id: true, name: true, email: true } },
      contractor: { select: { name: true, email: true, passwordHash: true } },
    },
  });
  if (!qr) return;

  const toDeveloper = senderRole === 'CONTRACTOR';
  // An admin-entered placeholder contractor has no account to read it with.
  if (!toDeveloper && !qr.contractor.passwordHash) return;

  // The requester side may be a contractor who sent it through their buyer
  // account (src/lib/contractor-buyer.ts): then they are notified at their
  // real email and on their contractor devices, and named by business name.
  const requester = await requesterContactFor(qr.developer);
  const fromName = toDeveloper ? qr.contractor.name : requester.name;
  // Is this lead blurred for the contractor who is about to be notified?
  const blurredForRecipient = !toDeveloper && (await blurredLeadIdsFor(qr.contractorId)).has(quoteRequestId);
  const { preview, title: threadTitle } = notificationTextFor(blurredForRecipient, body, conversationTitle(qr));
  const baseUrl = process.env.NEXTAUTH_URL ?? '';
  const path = `/messages/${quoteRequestId}`;

  await sendPush(toDeveloper ? requester.pushRole : 'CONTRACTOR', toDeveloper ? requester.pushId : qr.contractorId, {
    title: fromName,
    body: preview,
    url: path,
    // No tag on purpose: every message gets its own notification. With a
    // shared per-conversation tag, each new message REPLACED the previous
    // notification, and on macOS Chrome does that replacement silently
    // (straight into Notification Center, no banner), so only the first
    // message of a conversation ever popped up.
  });

  const lastRead = toDeveloper ? qr.developerLastReadAt : qr.contractorLastReadAt;
  const lastNotified = toDeveloper ? qr.developerNotifiedAt : qr.contractorNotifiedAt;
  const alreadyEmailedSinceLastRead = lastNotified !== null && (lastRead === null || lastNotified > lastRead);
  if (alreadyEmailedSinceLastRead) return;

  const sent = await sendNewMessageEmail({
    toEmail: toDeveloper ? requester.email : qr.contractor.email,
    toName: toDeveloper ? requester.name : qr.contractor.name,
    fromName,
    projectType: threadTitle,
    preview,
    conversationUrl: `${baseUrl}${path}`,
  });
  // Only record it if it actually went out, so a failed send doesn't
  // suppress the next attempt.
  if (sent) {
    await prisma.quoteRequest.update({
      where: { id: quoteRequestId },
      data: { [toDeveloper ? 'developerNotifiedAt' : 'contractorNotifiedAt']: new Date() },
      select: { id: true },
    });
  }
}
