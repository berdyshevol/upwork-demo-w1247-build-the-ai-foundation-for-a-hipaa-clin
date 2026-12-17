import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { REPO_URL } from '@/lib/repo';

export const metadata: Metadata = {
  title: 'Clinic Agent Platform: HIPAA-safe AI foundation',
  description: 'Shared versioned skills, a PHI guard and a scheduled agent for a specialty clinic. Synthetic data.',
};

const NAV = [
  ['/skills', 'Skills'],
  ['/guard', 'PHI Guard'],
  ['/agents', 'Agents'],
  ['/settings', 'AI settings'],
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div data-testid="synthetic-banner" className="bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900 border-b border-amber-200">
          Demo: all patient data shown here is synthetic. No real PHI, no EHR connection.
        </div>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
            <Link href="/" className="font-semibold text-teal-800">
              Clinic Agent Platform
            </Link>
            <nav className="flex gap-4 text-sm">
              {NAV.map(([href, label]) => (
                <Link key={href} href={href} className="text-slate-600 hover:text-teal-800">
                  {label}
                </Link>
              ))}
            </nav>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="ml-auto text-sm text-slate-500 hover:text-teal-800">
              Plugin repo ↗
            </a>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-xs text-slate-400">
          Visitor actions (guard audit trail, feedback) are kept in your browser cookie only and reset when it expires.
        </footer>
      </body>
    </html>
  );
}
