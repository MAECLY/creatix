import { Suspense } from 'react';
import Header from '@/components/shared/layout/Header';

export default function ToolsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <Header />
      {/* Tool pages are static and read query params (?channel=, ?v=) on the
          client with useSearchParams, which requires a Suspense boundary. */}
      <main className="flex-1">
        <Suspense fallback={null}>{children}</Suspense>
      </main>
    </div>
  );
}
