// src/middleware/auth.js
const jwt = require('jsonwebtoken')

function authenticate(req, res, next) {
  // 从请求头里取出 Token
  // 前端发送格式：Authorization: Bearer eyJhbGci...
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: '未登录，请先登录' })
  }

  try {
    // 验证 Token，解出里面的用户信息
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded  // 把用户信息挂到 req 上，后面的函数可以用
    next()              // 验证通过，放行
  } catch (err) {
    return res.status(401).json({ error: 'Token 无效或已过期，请重新登录' })
  }
}

module.exports = { authenticate }
