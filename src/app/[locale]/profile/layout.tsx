import { redirect } from 'next/navigation';
import { getCurrentUserFresh } from '@/server/auth/session';
import Header from '@/components/shared/layout/Header';
import ProfileLayoutClient from './ProfileLayoutClient';

export default async function ProfileLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // proxy.ts already redirects anonymous visitors; this is defense in depth.
  const user = await getCurrentUserFresh();

  if (!user) {
    redirect(`/${locale}/auth/login?redirectTo=/profile`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <ProfileLayoutClient user={user}>{children}</ProfileLayoutClient>
        </div>
      </main>
    </div>
  );
}
