'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { articleAPI } from '@/lib/api'
import ArticleCard from '@/components/ArticleCard'

interface Article {
  id: number
  title: string
  summary: string | null
  cover: string | null
  views: number
  createdAt: string
  author: { id: number; username: string; avatar: string | null }
  tags: { tag: { id: number; name: string } }[]
  _count: { comments: number }
}

export default function HomePage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchArticles(page)
  }, [page])

  const fetchArticles = async (p: number) => {
    setLoading(true)
    setError('')
    try {
      const res = await articleAPI.getList(p, 10)
      setArticles(res.data.articles)
      setTotalPages(res.data.pagination.totalPages)
    } catch (err) {
      setError('加载失败，请刷新重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex gap-8'>
      {/* 主内容区 */}
      <div className='flex-1'>
        <h1 className='page-title'>最新文章</h1>

        {loading && (
          <div className='empty-state'>
            <div className='empty-state-icon'>⏳</div>
            <div className='empty-state-text'>加载中...</div>
          </div>
        )}
        {error && (
          <div className='empty-state'>
            <div className='empty-state-icon'>❌</div>
            <div className='empty-state-text' style={{ color: 'var(--error)' }}>{error}</div>
          </div>
        )}
        {!loading && !error && articles.length === 0 && (
          <div className='empty-state'>
            <div className='empty-state-icon'>📝</div>
            <div className='empty-state-text'>
              还没有文章，<Link href='/auth/register' className='text-[var(--claude-blue)] hover:underline'>注册</Link>后发布第一篇！
            </div>
          </div>
        )}

        {/* 文章列表 */}
        <div className='space-y-4'>
          {articles.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>

        {/* 分页 */}
        {totalPages > 1 && (
          <div className='flex justify-center items-center gap-3 mt-8'>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className='btn-secondary disabled:opacity-40 disabled:cursor-not-allowed'
            >
              上一页
            </button>
            <span className='text-[var(--text-secondary)] text-sm font-medium'>
              第 {page} 页 / 共 {totalPages} 页
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className='btn-secondary disabled:opacity-40 disabled:cursor-not-allowed'
            >
              下一页
            </button>
          </div>
        )}
      </div>

      {/* 右侧边栏 */}
      <aside className='w-64 hidden lg:block'>
        <div className='card p-5'>
          <h3 className='section-title flex items-center gap-2'>
            <span>🚀</span> 快速开始
          </h3>
          <p className='text-sm text-[var(--text-secondary)] mb-4 leading-relaxed'>
            注册账号，开始分享你的知识和经验
          </p>
          <Link
            href='/auth/register'
            className='btn-primary block text-center text-sm'
          >
            免费注册
          </Link>
        </div>
      </aside>
    </div>
  )
}
