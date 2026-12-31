'use client'

import { useState } from 'react'

import { FieldError } from '@/components/ui/input'
import type { ApiErrorResponse, AuthResponse } from '@/types/content'

const INPUT_CLASS =
  'chrome-control h-11 w-full rounded-xl px-4 text-[0.9375rem] text-[#eef1f6] placeholder:text-[#767c88] transition-[border-color] duration-200 focus:border-white/45 focus:outline-none'

interface AuthState {
  error?: string
  fieldErrors?: Record<string, string>
}

function readError(data: unknown): AuthState {
  if (!data || typeof data !== 'object') return { error: '请求失败，请稍后重试' }
  const payload = data as Partial<ApiErrorResponse>
  const fields = payload.error?.fields
  const fieldErrors: Record<string, string> = {}
  if (fields) {
    for (const [key, messages] of Object.entries(fields)) {
      const first = Array.isArray(messages) ? messages[0] : messages
      if (first) fieldErrors[key] = String(first)
    }
  }
  const hasFields = Object.keys(fieldErrors).length > 0
  return {
    error: hasFields ? undefined : (payload.error?.message ?? '请求失败，请稍后重试'),
    fieldErrors,
  }
}

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [state, setState] = useState<AuthState>({})
  const [pending, setPending] = useState(false)

  const isLogin = mode === 'login'

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const data = new FormData(form)
    // `/api/auth/login` reads credentials from a JSON body only (register
    // accepts either); `next` is only meaningful for login.
    const body: Record<string, string> = {
      username: String(data.get('username') ?? ''),
      password: String(data.get('password') ?? ''),
    }
    if (isLogin) {
      const nextPath = data.get('next')
      if (typeof nextPath === 'string' && nextPath) body.next = nextPath
    } else {
      body.email = String(data.get('email') ?? '')
    }

    setPending(true)
    setState({})
    try {
      const response = await fetch(isLogin ? '/api/auth/login' : '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = (await response.json().catch(() => null)) as
        | AuthResponse
        | ApiErrorResponse
        | null

      if (!response.ok || !data || !('ok' in data)) {
        setState(readError(data))
        return
      }

      window.location.assign(data.redirectTo || '/')
    } catch {
      setState({ error: '网络异常，请稍后重试' })
    } finally {
      setPending(false)
    }
  }

  function switchMode() {
    setMode(isLogin ? 'register' : 'login')
    setState({})
  }

  return (
    <div>
      <form key={mode} onSubmit={handleSubmit} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}

        <div>
          <label htmlFor="username" className="mb-1.5 block text-[0.875rem] text-[#9ca2ae]">
            用户名
          </label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
            autoFocus
            placeholder={isLogin ? 'admin' : '至少 3 个字符'}
            className={INPUT_CLASS}
          />
          <FieldError>{state.fieldErrors?.username}</FieldError>
        </div>

        {!isLogin && (
          <div>
            <label htmlFor="email" className="mb-1.5 block text-[0.875rem] text-[#9ca2ae]">
              邮箱
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className={INPUT_CLASS}
            />
            <FieldError>{state.fieldErrors?.email}</FieldError>
          </div>
        )}

        <div>
          <label htmlFor="password" className="mb-1.5 block text-[0.875rem] text-[#9ca2ae]">
            密码
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            placeholder={isLogin ? '输入密码' : '至少 8 位'}
            className={INPUT_CLASS}
          />
          <FieldError>{state.fieldErrors?.password}</FieldError>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-[0.875rem] text-red-200"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="chrome-button-solid mt-2 h-11 w-full cursor-pointer rounded-full text-[0.9375rem] font-medium transition-[transform,filter] duration-200 hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-50"
        >
          {pending ? '处理中…' : isLogin ? '登录' : '注册'}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between text-[0.875rem] text-[#9ca2ae]">
        <span>{isLogin ? '还没有账号？' : '已有账号？'}</span>
        <button
          type="button"
          onClick={switchMode}
          className="cursor-pointer font-medium text-[#eef1f6] underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white"
        >
          {isLogin ? '注册账号' : '去登录'}
        </button>
      </div>

      <p className="mt-7 text-center text-[0.875rem] text-[#7c828f]">
        <a href="/" className="transition-colors duration-200 hover:text-white">
          返回首屏
        </a>
      </p>
    </div>
  )
}
