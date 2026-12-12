// src/components/Footer.tsx

'use client';

import Link from 'next/link';
import Wordmark from '@/components/Wordmark';
import { useSession } from 'next-auth/react';
import { SHOW_PLANS } from '@/lib/plans';
import { GOOGLE_REVIEW_URL } from '@/lib/site';

export default function Footer() {
  const { status, data: session } = useSession();
  const role = (session?.user as { role?: string })?.role;

  return (
    <footer className="bg-paper-dim text-stone pt-16 pb-8 mt-auto border-t border-line">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-line">
          <div>
            <div className="mb-3.5 text-[20px]"><Wordmark /></div>
            <p className="text-sm leading-relaxed max-w-[260px]">
              Connecting developers with verified contractors.
            </p>
          </div>
          <div>
            <h4 className="text-xs text-stone mb-4">Platform</h4>
            <ul className="flex flex-col gap-3">
              <li><Link href="/browse" className="text-sm hover:text-ink transition-colors">Browse Contractors</Link></li>
              <li><Link href="/trades" className="text-sm hover:text-ink transition-colors">All Trades</Link></li>
              <li><Link href="/guides" className="text-sm hover:text-ink transition-colors">Guides</Link></li>
              {status !== 'authenticated' || role === 'developer' ? (
                <li><Link href="/post-project" className="text-sm hover:text-ink transition-colors">Post a Project</Link></li>
              ) : null}
            </ul>
          </div>
          <div>
            <h4 className="text-xs text-stone mb-4">For Business</h4>
            <ul className="flex flex-col gap-3">
              <li><Link href="/signup" className="text-sm hover:text-ink transition-colors">Register as Developer</Link></li>
              <li><Link href="/contractor/signup" className="text-sm hover:text-ink transition-colors">List Your Business</Link></li>
              {SHOW_PLANS && (
                <li><Link href="/pricing" className="text-sm hover:text-ink transition-colors">Pricing</Link></li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="text-xs text-stone mb-4">Company</h4>
            <ul className="flex flex-col gap-3">
              <li><Link href="/about" className="text-sm hover:text-ink transition-colors">About</Link></li>
              <li><Link href="/contact" className="text-sm hover:text-ink transition-colors">Contact</Link></li>
              <li><Link href="/terms" className="text-sm hover:text-ink transition-colors">Terms</Link></li>
              <li><Link href="/privacy" className="text-sm hover:text-ink transition-colors">Privacy</Link></li>
              <li><Link href="/report" className="text-sm hover:text-ink transition-colors">Report content</Link></li>
              {GOOGLE_REVIEW_URL && (
                <li>
                  <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-ink transition-colors">
                    Review us on Google
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 pt-7 text-[13px]">
          <span>© {new Date().getFullYear()} (kalm). All rights reserved.</span>
          <span>Mumbai, India</span>
        </div>
      </div>
    </footer>
  );
}
