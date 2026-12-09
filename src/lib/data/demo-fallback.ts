import 'server-only'

import type { HomeData } from './home'

export function isDbUnreachableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const code = (error as { code?: string }).code
  if (code === 'P1001' || code === 'P1002' || code === 'P1003') return true
  const message = error instanceof Error ? error.message : String(error)
  return (
    message.includes("Can't reach database server") ||
    message.includes('ECONNREFUSED') ||
    message.includes('Connection refused')
  )
}

export function allowDemoFallback(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEMO_FALLBACK === '1'
}

export const DEMO_HOME_DATA: HomeData = {
  counts: { music: 8, anime: 6, movie: 6 },
  featured: [
    {
      id: 1,
      category: 'MUSIC',
      title: 'choke enough',
      meta: 'Oklou',
      imageUrl: '/mock-covers/choke-enough.jpg',
      path: '/music/oklou-choke-enough',
      score: 9.3,
      genres: ['电子', '流行'],
      timestamp: 1740000000000,
    },
    {
      id: 2,
      category: 'ANIME',
      title: '葬送的芙莉莲',
      meta: 'MADHOUSE',
      imageUrl: '/mock-covers/frieren.jpg',
      path: '/anime/frieren',
      score: 9.2,
      genres: ['奇幻', '治愈'],
      timestamp: 1739900000000,
    },
    {
      id: 3,
      category: 'MOVIE',
      title: '可怜的东西',
      meta: '欧格斯·兰斯莫斯',
      imageUrl: '/mock-covers/poor-things.jpg',
      path: '/movie/poor-things',
      score: 9.0,
      genres: ['剧情', '奇幻'],
      timestamp: 1739800000000,
    },
    {
      id: 4,
      category: 'MUSIC',
      title: 'In Rainbows',
      meta: 'Radiohead',
      imageUrl: '/mock-covers/in-rainbows.jpg',
      path: '/music/radiohead-in-rainbows',
      score: 9.5,
      genres: ['摇滚', '电子'],
      timestamp: 1739700000000,
    },
    {
      id: 5,
      category: 'ANIME',
      title: '孤独摇滚！',
      meta: 'CloverWorks',
      imageUrl: '/mock-covers/bocchi.jpg',
      path: '/anime/bocchi-the-rock',
      score: 9.0,
      genres: ['音乐', '日常'],
      timestamp: 1739600000000,
    },
    {
      id: 6,
      category: 'MOVIE',
      title: '坠落的审判',
      meta: '茹斯汀·特里耶',
      imageUrl: '/mock-covers/anatomy-fall.jpg',
      path: '/movie/anatomy-of-a-fall',
      score: 9.1,
      genres: ['剧情', '悬疑'],
      timestamp: 1739500000000,
    },
    {
      id: 7,
      category: 'MUSIC',
      title: 'Desire, I Want to Turn Into You',
      meta: 'Caroline Polachek',
      imageUrl: '/mock-covers/desire.jpg',
      path: '/music/caroline-polachek-desire',
      score: 9.1,
      genres: ['流行', '电子'],
      timestamp: 1739400000000,
    },
    {
      id: 8,
      category: 'ANIME',
      title: '新世纪福音战士',
      meta: 'GAINAX',
      imageUrl: '/mock-covers/eva.jpg',
      path: '/anime/evangelion',
      score: 9.6,
      genres: ['科幻', '心理'],
      timestamp: 1739300000000,
    },
    {
      id: 9,
      category: 'MOVIE',
      title: '瞬息全宇宙',
      meta: '关家永 / 丹尼尔·施因内特',
      imageUrl: '/mock-covers/everything-everywhere.jpg',
      path: '/movie/everything-everywhere',
      score: 8.9,
      genres: ['科幻', '剧情'],
      timestamp: 1739200000000,
    },
    {
      id: 10,
      category: 'MUSIC',
      title: 'Cupid Deluxe',
      meta: 'Blood Orange',
      imageUrl: '/mock-covers/cupid-deluxe.jpg',
      path: '/music/blood-orange-cupid-deluxe',
      score: 9.0,
      genres: ['R&B', '流行'],
      timestamp: 1739100000000,
    },
    {
      id: 11,
      category: 'MUSIC',
      title: 'For Long Tomorrow',
      meta: 'toe',
      imageUrl: '/mock-covers/for-long-tomorrow.jpg',
      path: '/music/toe-for-long-tomorrow',
      score: 9.2,
      genres: ['后摇', '器乐'],
      timestamp: 1739000000000,
    },
    {
      id: 12,
      category: 'MOVIE',
      title: '寄生虫',
      meta: '奉俊昊',
      imageUrl: '/mock-covers/parasite.jpg',
      path: '/movie/parasite',
      score: 9.2,
      genres: ['剧情', '惊悚'],
      timestamp: 1738900000000,
    },
  ],
  latestByCategory: {
    music: {
      id: 1,
      category: 'MUSIC',
      title: 'choke enough',
      meta: 'Oklou',
      imageUrl: '/mock-covers/choke-enough.jpg',
      path: '/music/oklou-choke-enough',
      score: 9.3,
      genres: ['电子', '流行'],
      timestamp: 1740000000000,
    },
    anime: {
      id: 2,
      category: 'ANIME',
      title: '葬送的芙莉莲',
      meta: 'MADHOUSE',
      imageUrl: '/mock-covers/frieren.jpg',
      path: '/anime/frieren',
      score: 9.2,
      genres: ['奇幻', '治愈'],
      timestamp: 1739900000000,
    },
    movie: {
      id: 3,
      category: 'MOVIE',
      title: '可怜的东西',
      meta: '欧格斯·兰斯莫斯',
      imageUrl: '/mock-covers/poor-things.jpg',
      path: '/movie/poor-things',
      score: 9.0,
      genres: ['剧情', '奇幻'],
      timestamp: 1739800000000,
    },
  },
}
