// lib/api.ts
'use client'

import axios from 'axios'

// ─── 创建 axios 实例 ──────────────────────────────────────
// baseURL 从环境变量读取，本地是 http://localhost:3001
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,   // 10 秒超时
  headers: {
    'Content-Type': 'application/json',
  },
})

// ─── 请求拦截器：自动带上 Token ──────────────────────────
// 每次发请求前，先从 localStorage 取 Token，加到请求头里
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ─── 响应拦截器：统一处理错误 ────────────────────────────
api.interceptors.response.use(
  (response) => response,   // 成功直接返回
  (error) => {
    // 401 = Token 失效，清除并跳转登录
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/auth/login'
    }
    return Promise.reject(error)
  }
)

export default api

// ─── 具体 API 方法（按模块分类） ─────────────────────────

// 用户认证
export const authAPI = {
  register: (data: { email: string; username: string; password: string }) =>
    api.post('/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),

  getMe: () =>
    api.get('/api/auth/me'),
}

// 文章
export const articleAPI = {
  getList: (page = 1, limit = 10) =>
    api.get(`/api/articles?page=${page}&limit=${limit}`),

  getById: (id: number) =>
    api.get(`/api/articles/${id}`),

  create: (data: { title: string; content: string; summary?: string; published?: boolean; tags?: string[] }) =>
    api.post('/api/articles', data),

  delete: (id: number) =>
    api.delete(`/api/articles/${id}`),
}

// 评论
export const commentAPI = {
  getByArticle: (articleId: number) =>
    api.get(`/api/comments/articles/${articleId}/comments`),

  create: (articleId: number, content: string) =>
    api.post(`/api/comments/articles/${articleId}/comments`, { content }),

  delete: (commentId: number) =>
    api.delete(`/api/comments/${commentId}`),
}
