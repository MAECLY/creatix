import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Validate redirect path to prevent open redirect attacks
function isValidRedirect(path: string): boolean {
  // Must start with /
  if (!path.startsWith('/')) return false;
  // Prevent protocol-relative URLs (//evil.com)
  if (path.startsWith('//')) return false;
  // Prevent URL username syntax (@evil.com)
  if (path.includes('@')) return false;
  // Prevent javascript:, data:, vbscript: URIs
  if (path.match(/^(javascript|data|vbscript):/i)) return false;
  return true;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const redirectTo = searchParams.get('redirectTo') || '/';

  // Validate redirect path to prevent open redirect attacks
  const safeRedirect = isValidRedirect(redirectTo) ? redirectTo : '/';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Redirect to the intended destination or home
      return NextResponse.redirect(`${origin}${safeRedirect}`);
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/login?error=auth_callback_error`);
}
