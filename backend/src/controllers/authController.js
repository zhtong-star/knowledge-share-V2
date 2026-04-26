
// src/controllers/authController.js
const bcrypt     = require('bcryptjs')
const jwt        = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

// ─── 注册 ──────────────────────────────────────────
async function register(req, res) {
  const { email, username, password } = req.body

  // 基本验证
  if (!email || !username || !password) {
    return res.status(400).json({ error: '邮箱、用户名、密码都不能为空' })
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密码至少6位' })
  }

  try {
    // 检查邮箱/用户名是否已被注册
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    })
    if (existing) {
      return res.status(400).json({ error: '邮箱或用户名已被注册' })
    }

    // 加密密码（10 = 加密强度，越大越安全但越慢）
    const hashedPwd = await bcrypt.hash(password, 10)

    // 创建用户
    const user = await prisma.user.create({
      data: { email, username, password: hashedPwd },
      select: { id: true, email: true, username: true, createdAt: true },
    })

    res.status(201).json({ message: '注册成功', user })
  } catch (err) {
    res.status(500).json({ error: '注册失败', detail: err.message })
  }
}

// ─── 登录 ──────────────────────────────────────────
async function login(req, res) {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: '邮箱和密码不能为空' })
  }

  try {
    // 查找用户
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ error: '邮箱或密码错误' })
    }

    // 验证密码
    const match = await bcrypt.compare(password, user.password)
    if (!match) {
      return res.status(401).json({ error: '邮箱或密码错误' })
    }

    // 生成 JWT Token（7天后过期）
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      message: '登录成功',
      token,
      user: { id: user.id, email: user.email, username: user.username }
    }, { charset: 'utf-8' })
  } catch (err) {
    res.status(500).json({ error: '登录失败', detail: err.message })
  }
}

// ─── 获取当前用户信息 ──────────────────────────────
async function getMe(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, username: true, avatar: true, bio: true, createdAt: true }
    })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: '获取用户信息失败' })
  }
}

module.exports = { register, login, getMe }

