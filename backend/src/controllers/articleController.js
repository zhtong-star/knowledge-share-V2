
// src/controllers/articleController.js
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

// ─── 获取文章列表（分页）──────────────────────────
async function getArticles(req, res) {
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  try {
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where: { published: true },
        skip, take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, username: true, avatar: true } },
          tags:   { include: { tag: true } },
          _count: { select: { comments: true } },
        }
      }),
      prisma.article.count({ where: { published: true } })
    ])

    res.set('Content-Type', 'application/json; charset=utf-8')
    res.json({
      articles,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    })
  } catch (err) {
    res.status(500).json({ error: '获取文章列表失败', detail: err.message })
  }
}

// ─── 获取文章详情 ──────────────────────────────────
async function getArticle(req, res) {
  const id = parseInt(req.params.id)
  try {
    // 先增加浏览量
    await prisma.article.update({ where: { id }, data: { views: { increment: 1 } } })

    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        author:   { select: { id: true, username: true, avatar: true, bio: true } },
        tags:     { include: { tag: true } },
        comments: { include: { author: { select: { id: true, username: true, avatar: true } } },
                    orderBy: { createdAt: 'desc' } },
      }
    })
    if (!article) return res.status(404).json({ error: '文章不存在' })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.json(article)
  } catch (err) {
    res.status(500).json({ error: '获取文章失败', detail: err.message })
  }
}

// ─── 发布文章 ──────────────────────────────────────
async function createArticle(req, res) {
  const { title, content, summary, cover, published = false, tags = [] } = req.body
  if (!title || !content) {
    return res.status(400).json({ error: '标题和内容不能为空' })
  }
  try {
    const article = await prisma.article.create({
      data: {
        title, content, summary, cover, published,
        authorId: req.user.userId,
        tags: {
          create: tags.map(name => ({
            tag: { connectOrCreate: { where: { name }, create: { name } } }
          }))
        }
      },
      include: { author: { select: { id: true, username: true } }, tags: { include: { tag: true } } }
    })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.status(201).json({ message: '发布成功', article })
  } catch (err) {
    res.status(500).json({ error: '发布文章失败', detail: err.message })
  }
}

// ─── 删除文章 ──────────────────────────────────────
async function deleteArticle(req, res) {
  const id = parseInt(req.params.id)
  try {
    const article = await prisma.article.findUnique({ where: { id } })
    if (!article) return res.status(404).json({ error: '文章不存在' })
    if (article.authorId !== req.user.userId) {
      return res.status(403).json({ error: '无权删除他人文章' })
    }
    await prisma.article.delete({ where: { id } })
    res.json({ message: '删除成功' })
  } catch (err) {
    res.status(500).json({ error: '删除失败', detail: err.message })
  }
}

module.exports = { getArticles, getArticle, createArticle, deleteArticle }

