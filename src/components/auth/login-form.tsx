'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'

import { loginAction, registerAction, type AuthActionState } from '@/actions/auth'
import { FieldError } from '@/components/ui/input'

const initialState: AuthActionState = {}

const INPUT_CLASS =
  'chrome-control h-11 w-full rounded-xl px-4 text-[0.9375rem] text-[#eef1f6] placeholder:text-[#767c88] transition-[border-color] duration-200 focus:border-white/45 focus:outline-none'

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
          onClick={() => setMode(isLogin ? 'register' : 'login')}
          className="cursor-pointer font-medium text-[#eef1f6] underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white"
        >
          {isLogin ? '注册账号' : '去登录'}
        </button>
      </div>

      <p className="mt-7 text-center text-[0.875rem] text-[#7c828f]">
        <Link href="/" className="transition-colors duration-200 hover:text-white">
          返回首屏
        </Link>
      </p>
    </div>
  )
}
