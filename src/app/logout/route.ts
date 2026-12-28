import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Proceed with cookie cleanup and login redirect even if upstream signOut fails.
  }

  const response = NextResponse.redirect(new URL('/login', request.url));

  request.cookies.getAll().forEach((cookie) => {
    if (
      cookie.name.includes('auth-token') ||
      cookie.name.includes('supabase') ||
      cookie.name === 'taniafrika_dev_role'
    ) {
      response.cookies.delete(cookie.name);
    }
  });

  return response;
}

export const POST = GET;
