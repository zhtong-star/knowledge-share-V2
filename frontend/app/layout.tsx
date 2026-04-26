import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: '知识共享 · 发现好内容',
  description: '一个开放的知识分享平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='zh-CN'>
      <body className='bg-gray-50 min-h-screen'>
        {/* 顶部导航栏，每个页面都有 */}
        <Navbar />

        {/* 页面主内容区 */}
        <main className='max-w-6xl mx-auto px-4 py-8'>
          {children}
        </main>
      </body>
    </html>
  )
}
