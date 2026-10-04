import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, signToken } from './crypto';
import crypto from 'crypto';
import { supabase, isSupabaseConfigured } from '../../../src/lib/supabaseClient';

const CMS_PASSWORD = process.env.CMS_PASSWORD || 'tonySTARK@85';
const EXPECTED_HASH = crypto.createHash('sha256').update(CMS_PASSWORD).digest('hex');

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin_session');
    const token = sessionCookie ? sessionCookie.value : null;
    const authenticated = !!verifyToken(token);

    return NextResponse.json({
      credentialsConfigured: !!CMS_PASSWORD || isSupabaseConfigured(),
      authenticated
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to retrieve auth status: ' + error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, hash, accessToken } = body;

    if (action === 'logout') {
      const cookieStore = await cookies();
      cookieStore.set('admin_session', '', {
        maxAge: -1,
        path: '/'
      });
      return NextResponse.json({ success: true });
    }

    if (action === 'supabase_session') {
      if (!accessToken) {
        return NextResponse.json({ error: 'Access token missing' }, { status: 400 });
      }

      if (isSupabaseConfigured() && supabase) {
        const { data, error } = await supabase.auth.getUser(accessToken);
        if (error || !data?.user) {
          return NextResponse.json({ error: 'Invalid Supabase session' }, { status: 401 });
        }

        const token = signToken({ role: 'admin', email: data.user.email });
        const cookieStore = await cookies();
        cookieStore.set('admin_session', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60,
          path: '/'
        });

        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ error: 'Supabase is not configured' }, { status: 500 });
    }

    if (action === 'login') {
      if (!CMS_PASSWORD) {
        return NextResponse.json({ error: 'Server Configuration Error: CMS_PASSWORD is not set' }, { status: 500 });
      }

      if (!hash) {
        return NextResponse.json({ error: 'Bad Request: Credentials hash is missing' }, { status: 400 });
      }

      if (hash !== EXPECTED_HASH) {
        return NextResponse.json({ error: 'Unauthorized: Invalid password' }, { status: 401 });
      }

      // Sign token & set HttpOnly cookie
      const token = signToken({ role: 'admin' });
      const cookieStore = await cookies();
      cookieStore.set('admin_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60,
        path: '/'
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Bad Request: Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Authentication action failed: ' + error.message }, { status: 500 });
  }
}
