'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface User {
  id: number
  username: string
  email: string
}

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()

  // 页面加载时，从 localStorage 读取登录状态
  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        // 数据损坏时清除
        localStorage.removeItem('user')
        localStorage.removeItem('token')
      }
    }
  }, [])

  // 退出登录
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    router.push('/')
    router.refresh()
  }

  return (
    <nav className='bg-[var(--bg-primary)] border-b border-[var(--border-light)] sticky top-0 z-50 backdrop-blur-sm'>
      <div className='max-w-6xl mx-auto px-4 h-14 flex items-center justify-between'>
        {/* 左侧：Logo */}
        <Link href='/' className='font-bold text-xl gradient-text hover:opacity-80 transition-opacity'>
          📚 知识共享
        </Link>

        {/* 右侧：按登录状态显示不同内容 */}
        <div className='flex items-center gap-3'>
          {user ? (
            // 已登录：显示用户名 + 写文章 + 退出
            <>
              <span className='text-[var(--text-secondary)] text-sm'>
                你好，{user.username}
              </span>
              <Link
                href='/write'
                className='btn-primary text-sm py-1.5 rounded-full'
              >
                ✏️ 写文章
              </Link>
              <button
                onClick={logout}
                className='text-[var(--text-tertiary)] text-sm hover:text-[var(--text-primary)] transition-colors'
              >
                退出
              </button>
            </>
          ) : (
            // 未登录：显示登录 + 注册
            <>
              <Link
                href='/auth/login'
                className='text-[var(--text-secondary)] text-sm hover:text-[var(--text-primary)] transition-colors'
              >
                登录
              </Link>
              <Link
                href='/auth/register'
                className='btn-primary text-sm py-1.5 rounded-full'
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
