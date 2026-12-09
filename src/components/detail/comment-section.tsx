import Link from 'next/link'

import { deleteCommentAction } from '@/actions/comments'
import type { CommentTarget, CommentView } from '@/lib/data/comments'
import { formatDateTime } from '@/lib/format'
import type { CurrentUser } from '@/types/auth'

import { CommentForm } from './comment-form'

export function CommentSection({
  targetType,
  targetId,
  path,
  comments,
  user,
}: {
  targetType: CommentTarget
  targetId: number
  path: string
  comments: CommentView[]
  user: CurrentUser | null
}) {
  const total = comments.reduce((sum, comment) => sum + 1 + comment.replies.length, 0)
  const canModerate = user?.role === 'ADMIN' || user?.role === 'EDITOR'
  const ownTopLevel = user
    ? comments.find((comment) => comment.user.id === user.userId) ?? null
    : null

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="mt-14 border-t border-signal-border pt-10"
    >
      <div className="flex items-center justify-between">
        <h2
          id="comments-heading"
          className="text-xs font-medium uppercase tracking-[0.22em] text-signal-muted"
        >
          Comments · 评论
        </h2>
        <span className="rounded-full border border-signal-border bg-signal-panel-soft px-2.5 py-0.5 text-xs tabular-nums text-signal-ink">
          {total}
        </span>
      </div>

      {user ? (
        <CommentForm
          targetType={targetType}
          targetId={targetId}
          path={path}
          existingContent={ownTopLevel?.content}
        />
      ) : (
        <p className="mt-6 rounded-xl border border-signal-border bg-signal-panel-soft px-4 py-3.5 text-sm text-signal-muted">
          <Link
            href={`/login?next=${encodeURIComponent(path)}`}
            className="font-medium text-accent-terracotta underline underline-offset-4"
          >
            登录
          </Link>{' '}
          后参与讨论。
        </p>
      )}

      {comments.length === 0 ? (
        <p className="mt-8 text-sm text-signal-dim">还没有评论，成为第一个发声的人。</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-xl border border-signal-border bg-signal-panel-soft p-5"
            >
              <CommentItem
                comment={comment}
                canDelete={Boolean(user && (user.userId === comment.user.id || canModerate))}
                path={path}
              />
              {comment.replies.length > 0 && (
                <ul className="mt-4 space-y-4 border-l border-signal-border pl-4">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentItem
                        comment={reply}
                        canDelete={Boolean(user && (user.userId === reply.user.id || canModerate))}
                        path={path}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function CommentItem({
  comment,
  canDelete,
  path,
}: {
  comment: CommentView
  canDelete: boolean
  path: string
}) {
  return (
    <article>
      <div className="flex items-baseline gap-3">
        <span className="text-sm font-medium text-signal-ink">{comment.user.username}</span>
        <time dateTime={comment.createdAt.toISOString()} className="text-xs text-signal-dim">
          {formatDateTime(comment.createdAt)}
        </time>
        {canDelete && (
          <form action={deleteCommentAction} className="ml-auto">
            <input type="hidden" name="id" value={comment.id} />
            <input type="hidden" name="path" value={path} />
            <button
              type="submit"
              className="cursor-pointer text-xs text-signal-dim transition-colors hover:text-accent-terracotta"
            >
              删除
            </button>
          </form>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-signal-ink/85">
        {comment.content}
      </p>
    </article>
  )
}
