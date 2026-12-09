'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { loginAction, registerAction, type AuthActionState } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { FieldError, Input, Label } from '@/components/ui/input'

const initialState: AuthActionState = {}

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loginState, login, loginPending] = useActionState(loginAction, initialState)
  const [registerState, register, registerPending] = useActionState(registerAction, initialState)

  const isLogin = mode === 'login'
  const state = isLogin ? loginState : registerState
  const pending = isLogin ? loginPending : registerPending

  return (
    <div>
      <form action={isLogin ? login : register} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}

        <div>
          <Label htmlFor="username">用户名</Label>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            required
            autoFocus
            placeholder={isLogin ? 'admin' : '至少 3 个字符'}
          />
          <FieldError>{state.fieldErrors?.username}</FieldError>
        </div>

        {!isLogin && (
          <div>
            <Label htmlFor="email">邮箱</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
            />
            <FieldError>{state.fieldErrors?.email}</FieldError>
          </div>
        )}

        <div>
          <Label htmlFor="password">密码</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            placeholder={isLogin ? '' : '至少 8 位'}
          />
          <FieldError>{state.fieldErrors?.password}</FieldError>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            {state.error}
          </p>
        )}

        <Button type="submit" size="lg" shape="pill" className="mt-2 w-full" disabled={pending}>
          {pending ? '处理中…' : isLogin ? '登录' : '注册'}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-signal-muted">
        <span>{isLogin ? '还没有账号？' : '已有账号？'}</span>
        <button
          type="button"
          onClick={() => setMode(isLogin ? 'register' : 'login')}
          className="cursor-pointer font-medium uppercase tracking-[0.16em] text-accent-terracotta hover:underline"
        >
          {isLogin ? '注册账号' : '去登录'}
        </button>
      </div>

      <p className="mt-7 text-center text-xs text-signal-dim">
        <Link href="/" className="transition-colors hover:text-signal-ink">
          ← 返回首页
        </Link>
      </p>
    </div>
  )
}
