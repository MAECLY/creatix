import { createClient } from '@/lib/supabase/server';
import RedeemClient from './RedeemClient';

export default async function RedeemPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Middleware already redirects to login if no user
  // but we verify for safety
  if (!user) {
    return null;
  }

  return <RedeemClient token={token} userId={user.id} userEmail={user.email!} />;
}
