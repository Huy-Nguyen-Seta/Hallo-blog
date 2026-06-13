'use client';

import { useState, useCallback, useEffect } from 'react';
import { Heart, Reply, Trash2, MessageCircle, Send, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import type { BlogCommentNested, CurrentUser } from '@/lib/types';
import { getComments, postComment, replyComment, likeComment, deleteComment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function AuthorAvatar({ name, size = 'sm' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'lg' ? 'w-10 h-10 text-sm' :
    size === 'md' ? 'w-8 h-8 text-xs' :
    'w-7 h-7 text-[10px]';
  return (
    <span
      className={`inline-flex items-center justify-center ${dim} rounded-full text-white font-bold flex-shrink-0 select-none`}
      style={{ background: 'var(--gradient-primary)' }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/* ─── Single comment node ──────────────────────────────────────── */
function CommentNode({
  comment,
  currentUser,
  onReply,
  onLike,
  onDelete,
  depth = 0,
}: {
  comment: BlogCommentNested;
  currentUser: CurrentUser | null;
  onReply: (parentId: string, content: string) => Promise<void>;
  onLike: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  depth?: number;
}) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [showReplies, setShowReplies] = useState(true);
  const [liking, setLiking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const isPending = comment.status === 'pending';
  const canDelete = currentUser && (currentUser.id === comment.userId);

  async function handleReply() {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    setError('');
    try {
      await onReply(comment.id, replyText.trim());
      setReplyText('');
      setShowReplyForm(false);
      setShowReplies(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to post reply');
    } finally {
      setSubmittingReply(false);
    }
  }

  async function handleLike() {
    if (!currentUser || liking) return;
    setLiking(true);
    try { await onLike(comment.id); } finally { setLiking(false); }
  }

  async function handleDelete() {
    if (!canDelete || deleting) return;
    if (!confirm('Delete this comment?')) return;
    setDeleting(true);
    try { await onDelete(comment.id); } finally { setDeleting(false); }
  }

  return (
    <div className={`flex gap-3 ${depth > 0 ? 'pl-4 sm:pl-8 border-l-2' : ''}`}
      style={depth > 0 ? { borderColor: 'var(--border)' } : undefined}>
      <AuthorAvatar name={comment.authorName} size={depth === 0 ? 'md' : 'sm'} />
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
            {comment.authorName}
          </span>
          {isPending && (
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-medium"
              style={{ background: 'color-mix(in srgb,#f59e0b 15%,transparent)', color: '#b45309' }}>
              <AlertCircle className="h-2.5 w-2.5" />Pending review
            </span>
          )}
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>

        {/* Content */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words mb-2"
          style={{ color: isPending ? 'var(--muted-foreground)' : 'var(--foreground)' }}>
          {comment.content}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={handleLike}
            disabled={!currentUser || liking}
            className={`flex items-center gap-1 transition-colors ${
              comment.likedByMe ? 'text-rose-500' : ''
            } ${currentUser ? 'hover:text-rose-500' : 'cursor-default'}`}
            style={!comment.likedByMe ? { color: 'var(--muted-foreground)' } : undefined}
            title={currentUser ? (comment.likedByMe ? 'Unlike' : 'Like') : 'Login to like'}
          >
            <Heart className={`h-3.5 w-3.5 ${comment.likedByMe ? 'fill-current' : ''}`} />
            {comment.likesCount > 0 && <span>{comment.likesCount}</span>}
          </button>

          {depth === 0 && currentUser && (
            <button
              onClick={() => setShowReplyForm((v) => !v)}
              className="flex items-center gap-1 transition-colors hover:text-primary"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <Reply className="h-3.5 w-3.5" />Reply
            </button>
          )}

          {canDelete && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1 transition-colors hover:text-red-500"
              style={{ color: 'var(--muted-foreground)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
        </div>

        {/* Reply form */}
        {showReplyForm && (
          <div className="mt-3">
            {error && <p className="text-xs text-red-500 mb-1">{error}</p>}
            <div className="flex gap-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.authorName}…`}
                rows={2}
                className="flex-1 text-sm rounded-lg px-3 py-2 border resize-none outline-none focus:ring-2"
                style={{
                  background: 'var(--card)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleReply();
                }}
              />
              <div className="flex flex-col gap-1">
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim() || submittingReply}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity disabled:opacity-50"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  {submittingReply ? '…' : <Send className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => { setShowReplyForm(false); setReplyText(''); setError(''); }}
                  className="px-3 py-1.5 rounded-lg text-xs border transition-colors hover:border-primary"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Replies */}
        {comment.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {comment.replies.length > 2 && (
              <button
                onClick={() => setShowReplies((v) => !v)}
                className="flex items-center gap-1 text-xs transition-colors hover:text-primary"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {showReplies ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {showReplies ? 'Hide' : 'Show'} {comment.replies.length} replies
              </button>
            )}
            {showReplies && comment.replies.map((reply) => (
              <CommentNode
                key={reply.id}
                comment={reply}
                currentUser={currentUser}
                onReply={onReply}
                onLike={onLike}
                onDelete={onDelete}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main CommentSection ──────────────────────────────────────── */
export default function CommentSection({
  slug,
}: {
  slug: string;
}) {
  const { user: currentUser, loading: userLoading } = useAuth();
  const [comments, setComments] = useState<BlogCommentNested[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [newText, setNewText] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const loginUrl = `${API_URL}/login?redirect=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`;

  const totalCount = comments.reduce((acc, c) => acc + 1 + c.replies.length, 0);

  useEffect(() => {
    getComments(slug)
      .then(setComments)
      .finally(() => setLoadingComments(false));
  }, [slug]);

  async function refreshComments() {
    const updated = await getComments(slug);
    setComments(updated);
  }

  async function handlePost() {
    if (!newText.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await postComment(slug, newText.trim());
      setNewText('');
      await refreshComments();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  }

  const handleReply = useCallback(async (parentId: string, content: string) => {
    await replyComment(parentId, content);
    await refreshComments();
  }, [slug]);

  const handleLike = useCallback(async (id: string) => {
    await likeComment(id);
    await refreshComments();
  }, [slug]);

  const handleDelete = useCallback(async (id: string) => {
    await deleteComment(id);
    await refreshComments();
  }, [slug]);

  const hasComments = comments.length > 0;

  if (userLoading || loadingComments) {
    return (
      <section className="mt-16 pt-10 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 mb-8">
          <span className="block w-1 h-8 rounded-full flex-shrink-0" style={{ background: 'var(--primary)' }} />
          <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>Comments</h2>
        </div>
        <div className="h-24 rounded-2xl animate-pulse" style={{ background: 'var(--muted)' }} />
      </section>
    );
  }

  return (
    <section className="mt-16 pt-10 border-t" style={{ borderColor: 'var(--border)' }}>
      {/* Heading */}
      <div className="flex items-center gap-3 mb-8">
        <span className="block w-1 h-8 rounded-full flex-shrink-0" style={{ background: 'var(--primary)' }} />
        <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>
          Comments
          {totalCount > 0 && (
            <span className="ml-2 text-sm font-normal px-2 py-0.5 rounded-full"
              style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)', color: 'var(--primary)' }}>
              {totalCount}
            </span>
          )}
        </h2>
      </div>

      {/* ── Case 1: not logged in + no comments → single merged hero CTA ── */}
      {!currentUser && !hasComments && (
        <div className="relative overflow-hidden rounded-2xl p-8 text-center"
          style={{ background: 'color-mix(in srgb, var(--primary) 6%, var(--card))', border: '1px dashed color-mix(in srgb, var(--primary) 30%, transparent)' }}>
          <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full opacity-10"
            style={{ background: 'var(--gradient-primary)' }} />
          <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full opacity-5"
            style={{ background: 'var(--gradient-primary)' }} />
          <div className="relative">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
              style={{ background: 'color-mix(in srgb, var(--primary) 12%, transparent)' }}>
              <MessageCircle className="h-7 w-7" style={{ color: 'var(--primary)' }} />
            </div>
            <h3 className="text-base font-bold mb-1" style={{ color: 'var(--foreground)' }}>
              Start the conversation
            </h3>
            <p className="text-sm mb-5" style={{ color: 'var(--muted-foreground)' }}>
              Be the first to share your thoughts on this article.
            </p>
            <a href={loginUrl}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: 'var(--gradient-primary)' }}>
              Sign In to Comment
            </a>
          </div>
        </div>
      )}

      {/* ── Case 2: not logged in + has comments → list first, then slim sign-in bar ── */}
      {!currentUser && hasComments && (
        <>
          <div className="space-y-6 mb-8">
            {comments.map((comment) => (
              <CommentNode key={comment.id} comment={comment} currentUser={null}
                onReply={handleReply} onLike={handleLike} onDelete={handleDelete} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border"
            style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'color-mix(in srgb, var(--primary) 10%, transparent)' }}>
                <MessageCircle className="h-4 w-4" style={{ color: 'var(--primary)' }} />
              </div>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                Want to join the discussion?
              </p>
            </div>
            <a href={loginUrl}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: 'var(--gradient-primary)' }}>
              Sign In
            </a>
          </div>
        </>
      )}

      {/* ── Case 3: logged in ── */}
      {currentUser && (
        <>
          {/* Compose form */}
          <div className="flex gap-3 mb-8">
            <AuthorAvatar name={currentUser.name || currentUser.email} size="md" />
            <div className="flex-1 min-w-0">
              <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
                {currentUser.name || currentUser.email}
              </div>
              {error && (
                <p className="text-xs text-red-500 mb-2 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />{error}
                </p>
              )}
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Share your thoughts…"
                rows={3}
                className="w-full text-sm rounded-xl px-4 py-3 border resize-none outline-none focus:ring-2 transition-shadow"
                style={{ background: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handlePost(); }}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Ctrl+Enter to submit</span>
                <button
                  onClick={handlePost}
                  disabled={!newText.trim() || submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-40"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? 'Posting…' : 'Post'}
                </button>
              </div>
            </div>
          </div>

          {/* Comment list or inline empty nudge */}
          {hasComments ? (
            <div className="space-y-6">
              {comments.map((comment) => (
                <CommentNode key={comment.id} comment={comment} currentUser={currentUser}
                  onReply={handleReply} onLike={handleLike} onDelete={handleDelete} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-center py-6" style={{ color: 'var(--muted-foreground)' }}>
              No comments yet — yours could be the first!
            </p>
          )}
        </>
      )}
    </section>
  );
}
