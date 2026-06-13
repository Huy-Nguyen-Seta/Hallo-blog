import { type NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function POST(req: NextRequest) {
  const cookie = req.headers.get('cookie') ?? '';
  try {
    const res = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { cookie },
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({ success: true }));
    const response = NextResponse.json(data);
    // Forward Set-Cookie header to clear the session cookie
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) response.headers.set('set-cookie', setCookie);
    return response;
  } catch {
    return NextResponse.json({ success: true });
  }
}
