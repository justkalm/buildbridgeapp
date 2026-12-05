// src/app/signup/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { PASSWORD_MIN_LENGTH, PASSWORD_HINT } from '@/lib/password-rules';
import PasswordInput from '@/components/PasswordInput';
import { returnToFromLocation, withReturnTo } from '@/lib/return-to';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Back to the contractor's profile afterwards when they came from one
  // (?next=, see src/lib/return-to.ts). Read after load: the page is cached.
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setNext(returnToFromLocation()), 0);
    return () => clearTimeout(t);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/developers/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong');
        setSubmitting(false);
        return;
      }

      const signInResult = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      // `ok` alone isn't enough in NextAuth v5 beta — a failed credentials
      // sign-in still resolves ok:true with `error` set (see login page).
      if (signInResult?.ok && !signInResult.error) {
        // Straight to their own dashboard (owner, 1 Oct), not Browse, so
        // it's clear the account now exists and they're signed in.
        // Or straight back to the contractor they were looking at.
        router.push(returnToFromLocation() ?? '/dashboard');
      } else {
        router.push(withReturnTo('/login', returnToFromLocation()));
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <Nav />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[420px]">
          <h1 className="font-display font-light text-3xl mb-2">Sign up as a developer</h1>
          <p className="text-stone text-sm mb-8">
            Shortlist contractors, message them, visit their sites and request quotes.{' '}
            Are you a contractor?{' '}
            <Link href="/contractor/signup" className="text-ink underline underline-offset-2">
              List your business instead
            </Link>
            .
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Full name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-line rounded-[4px] text-sm bg-paper focus:outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-line rounded-[4px] text-sm bg-paper focus:outline-none focus:ring-2 focus:ring-ink"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91XXXXXXXXXX"
                className="w-full px-3.5 py-2.5 border border-line rounded-[4px] text-sm bg-paper focus:outline-none focus:ring-2 focus:ring-ink"
              />
              <p className="text-xs text-stone mt-1">So contractors can reach you about your quote requests.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <PasswordInput
                autoComplete="new-password"
                required
                minLength={PASSWORD_MIN_LENGTH}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-line rounded-[4px] text-sm bg-paper focus:outline-none focus:ring-2 focus:ring-ink"
              />
              <p className="text-xs text-stone mt-1">{PASSWORD_HINT}</p>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}

            <p className="text-xs text-stone">
              By creating an account, you agree to our{' '}
              <Link href="/terms" className="underline underline-offset-2 hover:text-ink">
                Terms
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">
                Privacy Policy
              </Link>
              .
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 bg-ink text-paper font-medium text-sm py-3 rounded-full hover:bg-stone transition-colors disabled:opacity-60"
            >
              {submitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="text-sm text-stone mt-6 text-center">
            Already have an account?{' '}
            <Link href={withReturnTo('/login', next)} className="text-ink font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
