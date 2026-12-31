'use client'

import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/toaster'
import type { ApiErrorResponse, CommentResponse, CommentTarget } from '@/types/content'

export function CommentForm({
  targetType,
  targetId,
  path: _path,
  existingContent,
}: {
  targetType: CommentTarget
  targetId: number
  path: string
  existingContent?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const content = String(new FormData(form).get('content') ?? '').trim()
    if (!content) {
      toast.error('评论内容不能为空')
      return
    }

    setPending(true)
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId, content, parentId: null }),
      })
      const data = (await response.json().catch(() => null)) as
        | CommentResponse
        | ApiErrorResponse
        | null

      if (!response.ok || !data || !('ok' in data)) {
        const message =
          data && 'error' in data && data.error?.message ? data.error.message : '评论提交失败'
        toast.error(message)
        return
      }

      toast.success(data.updated ? '评论已更新' : '评论已发布')
      if (!data.updated) formRef.current?.reset()
      // Give the toast a beat to paint, then reload to show the persisted thread.
      window.setTimeout(() => window.location.reload(), 500)
    } catch {
      toast.error('网络异常，请稍后重试')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Toaster />
      <form ref={formRef} onSubmit={handleSubmit} className="mt-6">
        <label htmlFor="comment-content" className="sr-only">
          评论内容
        </label>
        <textarea
          id="comment-content"
          name="content"
          defaultValue={existingContent}
          rows={3}
          maxLength={2000}
          placeholder={existingContent ? '你已发表过评论，修改后会覆盖原内容。' : '写下你的听感或想法…'}
          className="w-full resize-y rounded-xl border border-white/14 bg-[#131418] px-4 py-3 text-[0.9375rem] leading-relaxed text-[#f5f3ee] placeholder:text-[#78746d] transition-colors duration-200 focus:border-white/40 focus:outline-none"
        />

        <div className="mt-3 flex items-center justify-between">
          <span className="text-[0.8125rem] text-[#78746d]">
            {existingContent ? '同一内容下你只有一条顶层评论' : '最多 2000 字'}
          </span>
          <Button
            type="submit"
            size="sm"
            disabled={pending}
            className="rounded-lg bg-[#f5f3ee] px-5 text-[#0b0b0d] hover:bg-white"
          >
            {pending ? '提交中…' : existingContent ? '更新评论' : '发表评论'}
          </Button>
        </div>
      </form>
    </>
  )
}
