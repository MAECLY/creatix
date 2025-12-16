import Header from '@/components/shared/layout/Header';

export default function CompareAboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
}
