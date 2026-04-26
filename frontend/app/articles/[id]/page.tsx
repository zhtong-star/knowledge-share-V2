'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { articleAPI } from '@/lib/api'
import CommentSection from '@/components/CommentSection'

export default function ArticleDetailPage() {
  const params = useParams()
  const id = Number(params.id)

  const [article, setArticle] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    articleAPI.getById(id)
      .then(res => setArticle(res.data))
      .catch(() => setError('文章不存在或已被删除'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className='empty-state'><div className='empty-state-icon'>⏳</div><div className='empty-state-text'>加载中...</div></div>
  if (error) return <div className='empty-state'><div className='empty-state-icon'>❌</div><div className='empty-state-text' style={{ color: 'var(--error)' }}>{error}</div></div>
  if (!article) return null

  const date = new Date(article.createdAt).toLocaleDateString('zh-CN')

  return (
    <div className='max-w-3xl mx-auto'>
      {/* 文章头部 */}
      <h1 className='text-3xl font-bold text-[var(--text-primary)] mb-4'>{article.title}</h1>

      {/* 作者信息 */}
      <div className='flex items-center gap-3 mb-6 pb-6 border-b border-[var(--border-light)]'>
        <div className='w-9 h-9 bg-[var(--claude-blue-light)] rounded-full flex items-center justify-center text-[var(--claude-blue)] font-medium text-sm'>
          {article.author.username[0].toUpperCase()}
        </div>
        <div>
          <p className='font-medium text-[var(--text-primary)]'>{article.author.username}</p>
          <p className='text-xs text-[var(--text-tertiary)]'>{date} · {article.views} 次浏览</p>
        </div>
      </div>

      {/* 标签 */}
      {article.tags?.length > 0 && (
        <div className='flex gap-2 mb-6 flex-wrap'>
          {article.tags.map(({ tag }: any) => (
            <span key={tag.name} className='tag'>
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Markdown 渲染的文章内容 */}
      <article className='prose prose-slate max-w-none mb-12 text-[var(--text-secondary)] leading-relaxed'>
        <ReactMarkdown>{article.content}</ReactMarkdown>
      </article>

      {/* 评论区 */}
      <CommentSection articleId={id} initialComments={article.comments} />
    </div>
  )
}
