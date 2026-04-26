'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authAPI } from '@/lib/api'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleRegister = async () => {
    setError('')
    const { username, email, password, confirmPassword } = form

    // 前端验证
    if (!username || !email || !password) {
      setError('请填写所有字段'); return
    }
    if (password.length < 6) {
      setError('密码至少 6 位'); return
    }
    if (password !== confirmPassword) {
      setError('两次密码不一致'); return
    }

    setLoading(true)
    try {
      await authAPI.register({ username, email, password })
      // 注册成功，跳转到登录页
      router.push('/auth/login?registered=1')
    } catch (err: any) {
      setError(err.response?.data?.error || '注册失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='max-w-md mx-auto mt-16'>
      <div className='card p-8'>
        <h1 className='text-2xl font-bold text-[var(--text-primary)] mb-6 text-center'>注册账号</h1>

        {error && (
          <div className='bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-100'>
            {error}
          </div>
        )}

        <div className='space-y-4'>
          {[
            { label: '用户名', key: 'username', type: 'text', placeholder: '2-20 个字符' },
            { label: '邮箱', key: 'email', type: 'email', placeholder: 'your@email.com' },
            { label: '密码', key: 'password', type: 'password', placeholder: '至少 6 位' },
            { label: '确认密码', key: 'confirmPassword', type: 'password', placeholder: '再次输入密码' },
          ].map(field => (
            <div key={field.key}>
              <label className='text-sm font-medium text-[var(--text-secondary)] block mb-1'>{field.label}</label>
              <input
                type={field.type}
                value={form[field.key as keyof typeof form]}
                onChange={e => setForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                placeholder={field.placeholder}
                className='input-field'
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleRegister}
          disabled={loading}
          className='btn-primary w-full py-2.5 rounded-lg mt-6 font-medium disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {loading ? '注册中...' : '创建账号'}
        </button>

        <p className='text-center text-sm text-[var(--text-tertiary)] mt-4'>
          已有账号？<Link href='/auth/login' className='text-[var(--claude-blue)] hover:underline ml-1'>去登录</Link>
        </p>
      </div>
    </div>
  )
}
