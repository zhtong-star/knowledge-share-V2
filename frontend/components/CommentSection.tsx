'use client'

import { useState } from 'react'
import { commentAPI } from '@/lib/api'

interface Comment {
  id: number
  content: string
  createdAt: string
  author: { id: number; username: string }
}

interface Props {
  articleId: number
  initialComments: Comment[]
}

export default function CommentSection({ articleId, initialComments }: Props) {
  const [comments, setComments] = useState<Comment[]>(initialComments || [])
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // 检查是否已登录
  const isLoggedIn = typeof window !== 'undefined' && !!localStorage.getItem('token')
  const currentUser = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('user') || 'null') : null

  const submitComment = async () => {
    if (!content.trim()) { setError('评论内容不能为空'); return }
    setSubmitting(true)
    setError('')
    try {
      const res = await commentAPI.create(articleId, content.trim())
      setComments(prev => [res.data, ...prev])
      setContent('')
    } catch (err: any) {
      setError(err.response?.data?.error || '发表失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteComment = async (commentId: number) => {
    if (!confirm('确定删除这条评论？')) return
    try {
      await commentAPI.delete(commentId)
      setComments(prev => prev.filter(c => c.id !== commentId))
    } catch {
      alert('删除失败')
    }
  }

  return (
    <div>
      <h3 className='text-xl font-semibold text-[var(--text-primary)] mb-6'>
        评论 ({comments.length})
      </h3>

      {/* 发表评论框 */}
      {isLoggedIn ? (
        <div className='mb-8'>
          {error && <p className='text-[var(--error)] text-sm mb-2'>{error}</p>}
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder='写下你的想法...'
            rows={4}
            className='input-field resize-none'
          />
          <button
            onClick={submitComment}
            disabled={submitting}
            className='btn-primary mt-2 py-2 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {submitting ? '发表中...' : '发表评论'}
          </button>
        </div>
      ) : (
        <p className='text-[var(--text-tertiary)] text-sm mb-8'>
          <a href='/auth/login' className='text-[var(--claude-blue)] hover:underline'>登录</a> 后发表评论
        </p>
      )}

      {/* 评论列表 */}
      <div className='space-y-4'>
        {comments.map(comment => (
          <div key={comment.id} className='card p-4'>
            <div className='flex items-center justify-between mb-2'>
              <span className='font-medium text-[var(--text-primary)] text-sm'>
                {comment.author.username}
              </span>
              <div className='flex items-center gap-3'>
                <span className='text-xs text-[var(--text-tertiary)]'>
                  {new Date(comment.createdAt).toLocaleDateString('zh-CN')}
                </span>
                {currentUser?.id === comment.author.id && (
                  <button
                    onClick={() => deleteComment(comment.id)}
                    className='text-xs text-[var(--error)] hover:opacity-80'
                  >
                    删除
                  </button>
                )}
              </div>
            </div>
            <p className='text-[var(--text-secondary)] text-sm'>{comment.content}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <div className='empty-state py-8'>
            <div className='empty-state-text'>还没有评论，来说第一句话吧！</div>
          </div>
        )}
      </div>
    </div>
  )
}
