// src/app/admin/page.tsx
//
// Server component. Checks the admin session cookie directly (no client
// round-trip, no flash of the wrong content) and renders either the login
// form or the dashboard: the What's new panel (whats-new.tsx), then the
// admin sections.

import Link from 'next/link';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import AdminLoginForm from './login-form';
import AdminSignOutButtons from './sign-out-buttons';
import WhatsNew from './whats-new';
import AdminPushToggle from './admin-push-toggle';

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  return (
    <main className="min-h-screen bg-paper py-10 px-6">
      <div className="max-w-2xl mx-auto">
        {/*
          Deliberately NO AdminTabs here. This page IS the thing the tab
          bar's "← Admin home" link points back to — showing the tabs (or
          a link back to this same page) here is circular and adds nothing
          the four cards below don't already cover. AdminTabs belongs only
          on the three actual sub-pages it switches between.
        */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display font-bold text-2xl tracking-tight">Admin</h1>
          <Link href="/browse" className="text-sm text-stone hover:text-ink">
            View live site →
          </Link>
        </div>

        <AdminPushToggle />
        <WhatsNew />

        <div className="grid gap-4">
          <Link
            href="/admin/contractors/new"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">New Contractor</h2>
            <p className="text-stone text-sm">Add a contractor to the directory by hand.</p>
          </Link>

          <Link
            href="/admin/applications"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Join forms</h2>
            <p className="text-stone text-sm">
              Contractor details sent in through the /join link. Check them and add the listing.
            </p>
          </Link>

          <Link
            href="/admin/contractors"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Contractors</h2>
            <p className="text-stone text-sm">
              View all contractors, update verification status or tier, or delete one.
            </p>
          </Link>

          <Link
            href="/admin/referrals"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Referrals</h2>
            <p className="text-stone text-sm">
              Send verified contractors the &quot;forward this&quot; image on WhatsApp, so they pass (kalm) on.
            </p>
          </Link>

          <Link
            href="/admin/developers"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Developers</h2>
            <p className="text-stone text-sm">See every developer account that has signed up on the site.</p>
          </Link>

          <Link
            href="/admin/project-posts"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Project Posts</h2>
            <p className="text-stone text-sm">
              Review projects submitted via &quot;Post a Project&quot; and alert Plus/Pro contractors.
            </p>
          </Link>

          <Link
            href="/admin/messages"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Messages</h2>
            <p className="text-stone text-sm">
              See how many leads turn into real conversations, and open a thread if needed.
            </p>
          </Link>

          <Link
            href="/admin/emails"
            className="block bg-white border border-line rounded-md p-6 hover:border-ink transition-colors"
          >
            <h2 className="font-display font-semibold text-lg mb-1">Failed emails</h2>
            <p className="text-stone text-sm">
              See which emails the site could not send, and to whom.
            </p>
          </Link>
        </div>

        <AdminSignOutButtons />
      </div>
    </main>
  );
}
