import { createClient } from '@/lib/supabase/server';
import FeedbackButton from './FeedbackButton';

export default async function FeedbackButtonWrapper() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <FeedbackButton isAuthenticated={!!user} />;
}
