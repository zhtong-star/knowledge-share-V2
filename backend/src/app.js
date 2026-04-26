// src/app.js
require('dotenv').config()  // 必须第一行！读取 .env 文件

const express = require('express')
const cors    = require('cors')

const authRoutes    = require('./routes/auth')
const articleRoutes = require('./routes/articles')
const commentRoutes = require('./routes/comments')

const app = express()

// ─── 中间件 ───────────────────────────────────────
// 设置 UTF-8 编码，防止中文乱码
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  next()
})
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))  // 解析请求体里的 JSON 数据
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// ─── 路由 ─────────────────────────────────────────
app.use('/api/auth',     authRoutes)
app.use('/api/articles', articleRoutes)
app.use('/api/comments', commentRoutes)

// ─── 健康检查接口（部署后可用来验证服务是否正常）───
app.get('/health', (req, res) => res.json({ status: 'ok' }))

// ─── 全局错误处理 ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: '服务器内部错误', message: err.message })
})

// ─── 启动服务器 ────────────────────────────────────
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`✅ 后端服务已启动：http://localhost:${PORT}`)
})
