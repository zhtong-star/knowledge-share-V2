
// src/controllers/commentController.js
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function getComments(req, res) {
  const articleId = parseInt(req.params.id)
  try {
    const comments = await prisma.comment.findMany({
      where: { articleId },
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { id: true, username: true, avatar: true } } }
    })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.json(comments)
  } catch (err) {
    res.status(500).json({ error: '获取评论失败' })
  }
}

async function createComment(req, res) {
  const articleId = parseInt(req.params.id)
  const { content } = req.body
  if (!content) return res.status(400).json({ error: '评论内容不能为空' })
  try {
    const comment = await prisma.comment.create({
      data: { content, articleId, authorId: req.user.userId },
      include: { author: { select: { id: true, username: true, avatar: true } } }
    })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.status(201).json(comment)
  } catch (err) {
    res.status(500).json({ error: '发表评论失败' })
  }
}

async function deleteComment(req, res) {
  const id = parseInt(req.params.id)
  try {
    const comment = await prisma.comment.findUnique({ where: { id } })
    if (!comment) return res.status(404).json({ error: '评论不存在' })
    if (comment.authorId !== req.user.userId) {
      return res.status(403).json({ error: '无权删除他人评论' })
    }
    await prisma.comment.delete({ where: { id } })
    res.set('Content-Type', 'application/json; charset=utf-8')
    res.json({ message: '删除成功' })
  } catch (err) {
    res.status(500).json({ error: '删除评论失败' })
  }
}

module.exports = { getComments, createComment, deleteComment }

