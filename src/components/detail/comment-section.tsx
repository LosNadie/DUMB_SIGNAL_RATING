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
      className="mt-14 border-t border-white/10 pt-10"
    >
      <div className="flex items-baseline justify-between">
        <h2 id="comments-heading" className="font-display text-2xl font-medium text-[#f5f3ee]">
          评论
        </h2>
        <span className="text-[0.875rem] tabular-nums text-[#8a867f]">{total} 条</span>
      </div>

      {user ? (
        <CommentForm
          targetType={targetType}
          targetId={targetId}
          path={path}
          existingContent={ownTopLevel?.content}
        />
      ) : (
        <p className="mt-6 rounded-xl border border-white/10 bg-[#131418] px-4 py-3.5 text-[0.875rem] text-[#9f9b94]">
          <Link
            href={`/login?next=${encodeURIComponent(path)}`}
            className="font-medium text-[#f5f3ee] underline decoration-white/35 underline-offset-4 transition-colors duration-200 hover:decoration-white"
          >
            登录
          </Link>{' '}
          后参与讨论。
        </p>
      )}

      {comments.length === 0 ? (
        <p className="mt-8 text-[0.875rem] text-[#78746d]">还没有评论，欢迎写下你的听感或观影记录。</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-xl border border-white/10 bg-[#131418] p-5"
            >
              <CommentItem
                comment={comment}
                canDelete={Boolean(user && (user.userId === comment.user.id || canModerate))}
                path={path}
              />
              {comment.replies.length > 0 && (
                <ul className="mt-4 space-y-4 border-l border-white/10 pl-4">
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
        <span className="text-[0.875rem] font-medium text-[#f5f3ee]">{comment.user.username}</span>
        <time dateTime={comment.createdAt.toISOString()} className="text-[0.8125rem] text-[#78746d]">
          {formatDateTime(comment.createdAt)}
        </time>
        {canDelete && (
          <form action={deleteCommentAction} className="ml-auto">
            <input type="hidden" name="id" value={comment.id} />
            <input type="hidden" name="path" value={path} />
            <button
              type="submit"
              className="cursor-pointer text-[0.8125rem] text-[#8a867f] transition-colors duration-200 hover:text-[#e89174]"
            >
              删除
            </button>
          </form>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-[0.9375rem] leading-relaxed text-[#d7d2c9]">
        {comment.content}
      </p>
    </article>
  )
}
