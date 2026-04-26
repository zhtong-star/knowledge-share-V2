
// src/routes/comments.js
const express = require('express')
const router  = express.Router()
const { getComments, createComment, deleteComment } = require('../controllers/commentController')
const { authenticate } = require('../middleware/auth')

// 注意：评论路由有两种挂载方式
// 文章评论：/api/articles/:id/comments（在 articles.js 里引用）
// 删除单条：/api/comments/:id（直接在这里定义）
router.get('/articles/:id/comments',    getComments)
router.post('/articles/:id/comments',   authenticate, createComment)
router.delete('/:id',                   authenticate, deleteComment)

module.exports = router


