import type { BlogListResponse, BlogPost, BlogCategory, BlogTag, BlogCommentNested, CurrentUser } from './types';

// Server-side: replace localhost→127.0.0.1 so Node doesn't resolve localhost→::1
// first (the API binds IPv4 only). Browser keeps localhost to stay same-origin.
const _BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
const API_URL = typeof window === 'undefined'
  ? _BASE.replace('localhost', '127.0.0.1')
  : _BASE;
const BLOG_TOKEN_KEY = 'blog_auth_token';

export function getStoredToken(): string | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(BLOG_TOKEN_KEY);
}

export function clearStoredToken(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(BLOG_TOKEN_KEY);
  }
}

function authHeaders(): Record<string, string> {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch<T>(path: string, revalidate = 60): Promise<T> {
  const isDev = process.env.NODE_ENV === 'development';
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      next: isDev ? { revalidate: 0 } : { revalidate },
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    throw new Error(`API unreachable (${API_URL}${path}): ${(err as Error).message}`);
  }
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${path}`);
  }
  return res.json();
}

export async function getPosts(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  tag?: string;
} = {}): Promise<BlogListResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (params.tag) qs.set('tag', params.tag);
  const query = qs.toString() ? `?${qs}` : '';
  try {
    const result = await apiFetch<BlogListResponse>(`/api/blog${query}`, 60);
    return result;
  } catch (err) {
    console.error('[getPosts] FAIL:', (err as Error).message, '| API_URL=', process.env.NEXT_PUBLIC_API_URL ?? 'undefined');
    return { posts: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } };
  }
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  try {
    const res = await apiFetch<{ success: boolean; data: BlogPost }>(
      `/api/blog/${slug}`,
      30,
    );
    return res.data ?? null;
  } catch {
    return null;
  }
}

export async function getCategories(): Promise<BlogCategory[]> {
  try {
    const res = await apiFetch<{ categories: BlogCategory[] }>('/api/blog/categories', 300);
    return res.categories ?? [];
  } catch {
    return [];
  }
}

export async function getTags(): Promise<BlogTag[]> {
  try {
    const res = await apiFetch<{ tags: BlogTag[] }>('/api/blog/tags', 300);
    return res.tags ?? [];
  } catch {
    return [];
  }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Exchange a one-time auth_code from the URL set after the login redirect.
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('auth_code');
    if (code) {
      params.delete('auth_code');
      const cleanUrl =
        window.location.pathname +
        (params.toString() ? '?' + params.toString() : '') +
        window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
      try {
        const res = await fetch(`${API_URL}/api/auth/exchange?code=${code}`, {
          credentials: 'include',
        });
        if (res.ok) {
          const { token } = await res.json();
          if (token) localStorage.setItem(BLOG_TOKEN_KEY, token);
        }
      } catch { /* ignore network errors */ }
    }
  }

  const token = getStoredToken();
  if (!token) return null;

  try {
    const res = await fetch(`${API_URL}/api/auth/blog-profile`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      credentials: 'include',
    });
    if (!res.ok) { clearStoredToken(); return null; }
    const { user } = await res.json();
    if (!user) { clearStoredToken(); return null; }
    return user as CurrentUser;
  } catch {
    return null;
  }
}

export async function getComments(slug: string): Promise<BlogCommentNested[]> {
  try {
    const res = await fetch(`${API_URL}/api/blog/${slug}/comments`, {
      headers: authHeaders(),
      cache: 'no-store',
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.comments ?? [];
  } catch {
    return [];
  }
}

export async function postComment(slug: string, content: string): Promise<BlogCommentNested> {
  const res = await fetch(`${API_URL}/api/blog/${slug}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to post comment');
  }
  return (await res.json()).comment;
}

export async function replyComment(commentId: string, content: string): Promise<BlogCommentNested> {
  const res = await fetch(`${API_URL}/api/blog/comments/${commentId}/reply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to post reply');
  }
  return (await res.json()).comment;
}

export async function likeComment(commentId: string): Promise<{ liked: boolean; likesCount: number }> {
  const res = await fetch(`${API_URL}/api/blog/comments/${commentId}/like`, {
    method: 'POST',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to toggle like');
  return res.json();
}

export async function deleteComment(commentId: string): Promise<void> {
  const res = await fetch(`${API_URL}/api/blog/comments/${commentId}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete comment');
}

export function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
}

export function estimateReadingTime(content: string): number {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
