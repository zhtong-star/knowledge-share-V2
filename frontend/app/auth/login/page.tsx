'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authAPI } from '@/lib/api'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async () => {
    setError('')

    // 基本验证
    if (!email || !password) {
      setError('请填写邮箱和密码')
      return
    }

    setLoading(true)
    try {
      const res = await authAPI.login({ email, password })
      const { token, user } = res.data

      // 把 token 和用户信息存到 localStorage
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))

      // 跳转到首页
      router.push('/')
      router.refresh()  // 刷新，让 Navbar 更新登录状态
    } catch (err: any) {
      setError(err.response?.data?.error || '登录失败，请检查邮箱和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='max-w-md mx-auto mt-16'>
      <div className='card p-8'>
        <h1 className='text-2xl font-bold text-[var(--text-primary)] mb-6 text-center'>登录</h1>

        {/* 错误提示 */}
        {error && (
          <div className='bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-100'>
            {error}
          </div>
        )}

        <div className='space-y-4'>
          <div>
            <label className='text-sm font-medium text-[var(--text-secondary)] block mb-1'>邮箱</label>
            <input
              type='email'
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder='your@email.com'
              className='input-field'
            />
          </div>
          <div>
            <label className='text-sm font-medium text-[var(--text-secondary)] block mb-1'>密码</label>
            <input
              type='password'
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder='至少 6 位'
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              className='input-field'
            />
          </div>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className='btn-primary w-full py-2.5 rounded-lg mt-6 font-medium disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {loading ? '登录中...' : '登录'}
        </button>

        <p className='text-center text-sm text-[var(--text-tertiary)] mt-4'>
          还没有账号？
          <Link href='/auth/register' className='text-[var(--claude-blue)] hover:underline ml-1'>
            立即注册
          </Link>
        </p>
      </div>
    </div>
  )
}
