'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { articleAPI } from '@/lib/api'

// 动态导入编辑器（禁用 SSR），因为它只能在浏览器运行
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor'),
  { ssr: false }
)

export default function WritePage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('## 开始写作\n\n在这里写你的内容...')
  const [summary, setSummary] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [published, setPublished] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  // 未登录则跳转
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      router.push('/auth/login')
    }
  }, [])

  // 添加标签
  const addTag = () => {
    const t = tagInput.trim()
    if (t && !tags.includes(t) && tags.length < 5) {
      setTags(prev => [...prev, t])
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

  // 提交文章
  const handleSubmit = async () => {
    if (!title.trim()) { setError('请填写文章标题'); return }
    if (!content.trim()) { setError('请填写文章内容'); return }

    setSubmitting(true)
    setError('')
    try {
      const res = await articleAPI.create({
        title: title.trim(),
        content: content.trim(),
        summary: summary.trim() || undefined,
        published,
        tags,
      })
      // 发布成功，跳转到文章详情页
      router.push(`/articles/${res.data.article.id}`)
    } catch (err: any) {
      setError(err.response?.data?.error || '发布失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='max-w-4xl mx-auto'>
      <h1 className='text-2xl font-bold text-[var(--text-primary)] mb-6'>写文章</h1>

      {error && (
        <div className='bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 border border-red-100'>
          {error}
        </div>
      )}

      {/* 标题输入 */}
      <input
        type='text'
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder='文章标题...'
        className='w-full text-2xl font-bold border-0 border-b-2 border-[var(--border-light)] pb-3 mb-6
          focus:outline-none focus:border-[var(--claude-blue)] placeholder-gray-300 bg-transparent text-[var(--text-primary)]'
      />

      {/* Markdown 编辑器 */}
      <div data-color-mode='light' className='mb-6'>
        <MDEditor
          value={content}
          onChange={(val) => setContent(val || '')}
          height={450}
          preview='live'
        />
      </div>

      {/* 摘要 */}
      <div className='mb-4'>
        <label className='text-sm font-medium text-[var(--text-secondary)] block mb-1'>
          摘要（可选，不填则自动截取正文前 100 字）
        </label>
        <textarea
          value={summary}
          onChange={e => setSummary(e.target.value)}
          rows={2}
          placeholder='简短介绍这篇文章的内容...'
          className='input-field resize-none'
        />
      </div>

      {/* 标签 */}
      <div className='mb-6'>
        <label className='text-sm font-medium text-[var(--text-secondary)] block mb-2'>标签（最多 5 个）</label>
        <div className='flex gap-2 flex-wrap mb-2'>
          {tags.map(tag => (
            <span key={tag} className='tag flex items-center gap-1'>
              {tag}
              <button onClick={() => removeTag(tag)} className='hover:text-[var(--error)] font-bold'>×</button>
            </span>
          ))}
        </div>
        <div className='flex gap-2'>
          <input
            type='text'
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTag()}
            placeholder='输入标签后按回车'
            className='input-field flex-1'
          />
          <button onClick={addTag} className='btn-secondary text-sm'>添加</button>
        </div>
      </div>

      {/* 发布设置 + 提交 */}
      <div className='flex items-center justify-between border-t border-[var(--border-light)] pt-6'>
        <label className='flex items-center gap-2 cursor-pointer'>
          <input
            type='checkbox'
            checked={published}
            onChange={e => setPublished(e.target.checked)}
            className='w-4 h-4 accent-[var(--claude-blue)]'
          />
          <span className='text-sm text-[var(--text-secondary)]'>立即公开发布</span>
        </label>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className='btn-primary px-8 py-2.5 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed'
        >
          {submitting ? '发布中...' : (published ? '发布文章' : '保存草稿')}
        </button>
      </div>
    </div>
  )
}
