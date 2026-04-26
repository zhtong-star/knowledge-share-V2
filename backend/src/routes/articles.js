
// src/routes/articles.js
const express = require('express')
const router  = express.Router()
const { getArticles, getArticle, createArticle, deleteArticle } = require('../controllers/articleController')
const { authenticate } = require('../middleware/auth')

router.get('/',          getArticles)                    // 文章列表（公开）
router.get('/:id',       getArticle)                     // 文章详情（公开）
router.post('/',         authenticate, createArticle)    // 发布文章（需登录）
router.delete('/:id',    authenticate, deleteArticle)    // 删除文章（需登录）

module.exports = router

