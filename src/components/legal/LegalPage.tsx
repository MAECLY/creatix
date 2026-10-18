import type { ReactNode } from 'react';
import Header from '@/components/shared/layout/Header';
import { CONTACT_EMAIL, LEGAL_LAST_UPDATED } from '@/config/site';

/** Formats LEGAL_LAST_UPDATED for the page locale (fixed date, not "today"). */
export function formatLegalDate(locale: string): string {
  return new Date(`${LEGAL_LAST_UPDATED}T12:00:00Z`).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function LegalPage({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string;
  lastUpdated: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-zinc-900">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold text-zinc-100 mb-2">{title}</h1>
        <p className="text-zinc-500 mb-8">{lastUpdated}</p>
        <div className="max-w-none">
          {intro && <p className="text-zinc-300 text-lg leading-relaxed mb-8">{intro}</p>}
          {children}
        </div>
      </main>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <h2 className="text-xl font-semibold text-zinc-100 mb-4">{title}</h2>
      {children}
    </section>
  );
}

export function LegalText({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <p className={`${muted ? 'text-zinc-400' : 'text-zinc-300'} mb-4 leading-relaxed`}>{children}</p>;
}

export function LegalList({ items, marker = '•' }: { items: ReactNode[]; marker?: string }) {
  return (
    <ul className="space-y-3 mb-4">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3">
          <span className="text-cyan-400 mt-0.5" aria-hidden="true">
            {marker}
          </span>
          <span className="text-zinc-300">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function LegalCallout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4 mb-4">
      <p className="text-cyan-300 font-medium">{children}</p>
    </div>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-cyan-400 hover:text-cyan-300 transition-colors underline-offset-2 hover:underline"
    >
      {children}
    </a>
  );
}

export function LegalContact({ title, description }: { title: string; description: string }) {
  return (
    <LegalSection id="contact" title={title}>
      <p className="text-zinc-300 mb-2">{description}</p>
      <a href={`mailto:${CONTACT_EMAIL}`} className="text-cyan-400 hover:text-cyan-300 transition-colors">
        {CONTACT_EMAIL}
      </a>
    </LegalSection>
  );
}

/** Links YouTube API Services policy requires wherever the API is used. */
export const YOUTUBE_TOS_URL = 'https://www.youtube.com/t/terms';
export const GOOGLE_PRIVACY_URL = 'https://policies.google.com/privacy';
