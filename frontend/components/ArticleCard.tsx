import Link from 'next/link'

interface Props {
  article: {
    id: number
    title: string
    summary: string | null
    views: number
    createdAt: string
    author: { username: string }
    tags: { tag: { name: string } }[]
    _count: { comments: number }
  }
}

export default function ArticleCard({ article }: Props) {
  // 格式化日期，例如 2024-01-15
  const date = new Date(article.createdAt).toLocaleDateString('zh-CN')

  return (
    <Link href={`/articles/${article.id}`} className='block'>
      <div className='card p-5'>
        {/* 标题 */}
        <h2 className='text-lg font-semibold text-[var(--text-primary)] mb-2 hover:text-[var(--claude-blue)] transition-colors'>
          {article.title}
        </h2>

        {/* 摘要 */}
        {article.summary && (
          <p className='text-[var(--text-secondary)] text-sm mb-4 line-clamp-2 leading-relaxed'>
            {article.summary}
          </p>
        )}

        {/* 标签 */}
        {article.tags.length > 0 && (
          <div className='flex gap-2 mb-4 flex-wrap'>
            {article.tags.map(({ tag }) => (
              <span key={tag.name} className='tag'>
                {tag.name}
              </span>
            ))}
          </div>
        )}

        {/* 底部元数据 */}
        <div className='flex items-center gap-4 text-xs text-[var(--text-tertiary)]'>
          <span>{article.author.username}</span>
          <span>{date}</span>
          <span>👁 {article.views}</span>
          <span>💬 {article._count.comments}</span>
        </div>
      </div>
    </Link>
  )
}
