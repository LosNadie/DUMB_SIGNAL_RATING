import 'server-only'

import { Prisma } from '@prisma/client'

import type { ListFilters } from '@/lib/search-params'
import type { AnimeDetail } from './anime'
import type { HomeData } from './home'
import type { MovieDetail } from './movies'
import type { ReviewDetail } from './reviews'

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

const dec = (n: number) => new Prisma.Decimal(n.toFixed(1))

export const DEMO_REVIEWS: ReviewDetail[] = [
  {
    id: 1,
    slug: 'oklou-choke-enough',
    title: 'Oklou - choke enough',
    excerpt:
      '法国电子音乐人 Oklou 在低饱和度的合成器雾气与人声呼吸之间搭起一座亲密而克制的深夜房间，每一拍都轻得像隔着玻璃的回声。',
    contentHtml: `
      <p>如果说当代电子流行总在追逐更亮的瞬态与更密的节拍，Oklou 的首张正式专辑《choke enough》则反其道而行之：她把鼓组退到阴影里，让合成器音色像清晨未散的水汽一样缓缓渗进人声周围。</p>
      <h2>克制的声场与亲密的呼吸感</h2>
      <p>从开篇的《endless》到同名曲《choke enough》，Oklou 对中高频的雕琢极为克制。她的声音几乎没有戏剧化的宣泄，却在细微的混响尾音与自动调音的玻璃光泽里藏着令人反复回味的脆弱感。</p>
      <blockquote>它不是为了在派对中心被喊出来的唱片，而是戴上耳机走在凌晨回程路上时，刚好贴合心跳速度的私密坐标。</blockquote>
      <p>整张专辑不到四十分钟，结构紧凑得像一本被反复翻折的口袋诗集。每一次重听，都会在低音铺底和弦乐采样之间听见新的细节。</p>
    `,
    coverImage: '/mock-covers/choke-enough.jpg',
    backgroundImage: '/mock-covers/choke-enough.jpg',
    score: dec(9.3),
    publishedAt: new Date('2025-02-14T12:00:00Z'),
    updatedAt: new Date('2025-02-14T12:00:00Z'),
    views: 1284,
    tracks: [
      'endless',
      '*family and friends',
      'obvious',
      '*harvest sky',
      '*choke enough',
      'ict',
      'blade bird',
      'take me by the hand',
      'plague dogs',
      'thank you for recording',
    ],
    mvUrl: null,
    album: {
      id: 1,
      title: 'choke enough',
      artist: 'Oklou',
      coverImage: '/mock-covers/choke-enough.jpg',
      releaseDate: new Date('2025-02-07T00:00:00Z'),
      label: 'True Panther',
      description: 'Oklou 首张个人正式录音室专辑。',
      genres: [
        { name: '电子', slug: 'electronic' },
        { name: '艺术流行', slug: 'art-pop' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 2,
    slug: 'radiohead-in-rainbows',
    title: 'Radiohead - In Rainbows',
    excerpt:
      'Radiohead 最温暖也最具人体温度的一张杰作：吉他琶音、松弛而精确的鼓点与弦乐交织，把末日焦虑熔炼成近乎温柔的共振。',
    contentHtml: `
      <p>在经历《Kid A》的冰冷重构与《Hail to the Thief》的焦躁之后，《In Rainbows》像一道突然穿透云层的斜射光。它没有放弃实验性，只是将所有锋利的技术藏进了触手可及的旋律律动里。</p>
      <h2>在深海里沉浮的编曲美学</h2>
      <p>《15 Step》用五拍子切分与电子拍手瞬间建立起奇异的轻盈感；而专辑中段的《Nude》与《Weird Fishes/Arpeggi》堪称二十一世纪摇滚编曲的教科书：三把电吉他层层叠出的琶音织体，配合 Phil Selway 毫厘不差的鼓点，让听者仿佛缓缓沉入幽蓝海底。</p>
      <p>当《Reckoner》的沙锤与假声铺满声场，再到《Videotape》在近乎停滞的钢琴和弦中收束，整张唱片完成了从狂热到释怀的完整呼吸。</p>
    `,
    coverImage: '/mock-covers/in-rainbows.jpg',
    backgroundImage: '/mock-covers/in-rainbows.jpg',
    score: dec(9.5),
    publishedAt: new Date('2025-01-22T12:00:00Z'),
    updatedAt: new Date('2025-01-22T12:00:00Z'),
    views: 2410,
    tracks: [
      '15 Step',
      'Bodysnatchers',
      '*Nude',
      '*Weird Fishes/Arpeggi',
      'All I Need',
      'Faust Arp',
      '*Reckoner',
      'House of Cards',
      'Jigsaw Falling into Place',
      'Videotape',
    ],
    mvUrl: null,
    album: {
      id: 2,
      title: 'In Rainbows',
      artist: 'Radiohead',
      coverImage: '/mock-covers/in-rainbows.jpg',
      releaseDate: new Date('2007-10-10T00:00:00Z'),
      label: 'XL Recordings',
      description: 'Radiohead 第七张录音室专辑。',
      genres: [
        { name: '另类摇滚', slug: 'alternative-rock' },
        { name: '电子', slug: 'electronic' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 3,
    slug: 'toe-for-long-tomorrow',
    title: 'toe - For Long Tomorrow',
    excerpt:
      '东京数摇与后摇的巅峰现场能量被封存在录音室里：柏仓隆史充满呼吸感的鼓点与双吉他对话，让器乐比人声更直接地刺中情绪。',
    contentHtml: `
      <p>听 toe 的《For Long Tomorrow》总让人忘记「器乐摇滚」常常背负的冷峻标签。相反，这张唱片炽热、坦诚，甚至带着一点现场汗水的湿度。</p>
      <h2>像谈话一样的双吉他与鼓组</h2>
      <p>柏仓隆史的鼓组从来不是节拍器，而是整支乐队真正的主唱。他在《Two Moons》和《Goodbye》里不断打破常规重拍，与两把清音电吉他形成彼此试探又瞬间合拍的律动。</p>
      <p>当《Goodbye》中段土岐麻子的人声与全员失真轰鸣同时炸开，那种克制许久后的情绪倾泻，是任何精致制作都无法替代的真实瞬间。</p>
    `,
    coverImage: '/mock-covers/for-long-tomorrow.jpg',
    backgroundImage: '/mock-covers/for-long-tomorrow.jpg',
    score: dec(9.2),
    publishedAt: new Date('2024-12-18T12:00:00Z'),
    updatedAt: new Date('2024-12-18T12:00:00Z'),
    views: 982,
    tracks: [
      'ここには何もない',
      'ショウシツテンヨリ',
      '*After Image',
      'エソテリック',
      'Say It Ain’t So',
      '*Two Moons',
      'モスキートンはもう聞こえない #1',
      '*グッドバイ',
      'Long Tomorrow',
    ],
    mvUrl: null,
    album: {
      id: 3,
      title: 'For Long Tomorrow',
      artist: 'toe',
      coverImage: '/mock-covers/for-long-tomorrow.jpg',
      releaseDate: new Date('2009-12-09T00:00:00Z'),
      label: 'Machu Picchu Industrias',
      description: '日本后摇/数摇乐队 toe 第二张全长专辑。',
      genres: [
        { name: '后摇', slug: 'post-rock' },
        { name: '数摇', slug: 'math-rock' },
        { name: '器乐', slug: 'instrumental' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 4,
    slug: 'caroline-polachek-desire',
    title: 'Caroline Polachek - Desire, I Want to Turn Into You',
    excerpt:
      '把地中海木吉他、风笛、2000 年代电子舞曲与学院派声乐杂糅成一片炙热眩晕的流行乌托邦，每一首都在挑战流行歌的形态边界。',
    contentHtml: `
      <p>Caroline Polachek 用《Desire, I Want to Turn Into You》证明了流行乐依然可以既高亢华丽又奇思妙想。开篇《Welcome to My Island》那一声横跨数个音阶的声乐呐喊，直接拉开了这座超现实岛屿的帷幕。</p>
      <p>专辑最迷人的地方在于对声响材质的贪婪与精准：弗拉门戈吉他扫弦无缝衔接到碎拍电子里，风笛在低频贝斯之上盘旋，《Bunny Is a Rider》的口哨与《Billions》的童声合唱同样毫无违和。</p>
    `,
    coverImage: '/mock-covers/desire.jpg',
    backgroundImage: '/mock-covers/desire.jpg',
    score: dec(9.1),
    publishedAt: new Date('2024-11-29T12:00:00Z'),
    updatedAt: new Date('2024-11-29T12:00:00Z'),
    views: 1120,
    tracks: [
      '*Welcome to My Island',
      'Pretty in Possible',
      '*Bunny Is a Rider',
      'Sunset',
      'Crude Drawing of an Angel',
      'I Believe',
      'Fly to You',
      'Blood and Butter',
      '*Billions',
    ],
    mvUrl: null,
    album: {
      id: 4,
      title: 'Desire, I Want to Turn Into You',
      artist: 'Caroline Polachek',
      coverImage: '/mock-covers/desire.jpg',
      releaseDate: new Date('2023-02-14T00:00:00Z'),
      label: 'Perpetual Novice',
      description: 'Caroline Polachek 第四张录音室专辑。',
      genres: [
        { name: '艺术流行', slug: 'art-pop' },
        { name: '电子流行', slug: 'electropop' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 5,
    slug: 'zhangxuan-games-we-play',
    title: '张悬 - 神的游戏',
    excerpt:
      '华语独立音乐里罕见的沉静重量：克制的木吉他与室内乐编配托起锋利而温柔的词作，既极其私人，又照见一代人的体温。',
    contentHtml: `
      <p>《神的游戏》是张悬（安溥）在创作成熟期交出的一张近乎雕塑般完整的作品。它不急于讨好耳朵，而是用慢速铺陈的编曲把听众留在句读之间。</p>
      <p>《玫瑰色的你》在朴素的吉他扫弦里撑起辽阔的悲悯，而《艳火》与《如何》则把离别、等待与自我和解写进了极其平实的日常语言里。十余年后再回听，依然毫无过时感。</p>
    `,
    coverImage: '/mock-covers/zhangxuan.jpg',
    backgroundImage: '/mock-covers/zhangxuan.jpg',
    score: dec(9.1),
    publishedAt: new Date('2024-10-15T12:00:00Z'),
    updatedAt: new Date('2024-10-15T12:00:00Z'),
    views: 1640,
    tracks: [
      '*玫瑰色的你',
      '疯狂的阳光',
      '蓝天白云',
      '两者',
      '*艳火',
      '如何',
      '危险的，是',
      '我想你要走了',
      '日子',
    ],
    mvUrl: null,
    album: {
      id: 5,
      title: '神的游戏',
      artist: '张悬',
      coverImage: '/mock-covers/zhangxuan.jpg',
      releaseDate: new Date('2012-08-10T00:00:00Z'),
      label: 'Sony Music',
      description: '张悬第四张个人全创作专辑。',
      genres: [
        { name: '民谣', slug: 'folk' },
        { name: '独立摇滚', slug: 'indie-rock' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 6,
    slug: 'blood-orange-cupid-deluxe',
    title: 'Blood Orange - Cupid Deluxe',
    excerpt:
      '纽约深夜地铁与八十年代合成器放克的潮湿剪影：Dev Hynes 把 R&B、后朋克贝斯线与萨克斯揉进失焦的城市漫游里。',
    contentHtml: `
      <p>《Cupid Deluxe》是一张带着纽约曼哈顿下城夜色气味的唱片。Dev Hynes 在这里几乎抛弃了主流 R&B 的工整抛光，任由略显粗糙的鼓机、迷人的合成器贝斯与漫不经心的合唱交错生长。</p>
      <p>《Chamakay》和《You’re Not Good Enough》证明了他对八十年代舞曲基因的绝妙掌控，而整张专辑始终流淌着一种孤独却拒绝廉价伤感的优雅。</p>
    `,
    coverImage: '/mock-covers/cupid-deluxe.jpg',
    backgroundImage: '/mock-covers/cupid-deluxe.jpg',
    score: dec(9.0),
    publishedAt: new Date('2024-09-08T12:00:00Z'),
    updatedAt: new Date('2024-09-08T12:00:00Z'),
    views: 874,
    tracks: [
      '*Chamakay',
      '*You’re Not Good Enough',
      'Uncle ACE',
      'No Right Thing',
      'It Is What It Is',
      'Chosen',
      'Clipped On',
      'Always Let U Down',
      'Time Will Tell',
    ],
    mvUrl: null,
    album: {
      id: 6,
      title: 'Cupid Deluxe',
      artist: 'Blood Orange',
      coverImage: '/mock-covers/cupid-deluxe.jpg',
      releaseDate: new Date('2013-11-18T00:00:00Z'),
      label: 'Domino',
      description: 'Blood Orange 第二张录音室专辑。',
      genres: [
        { name: '另类R&B', slug: 'alternative-r-and-b' },
        { name: '合成器流行', slug: 'synth-pop' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 7,
    slug: 'wolf-alice-blue-weekend',
    title: 'Wolf Alice - Blue Weekend',
    excerpt:
      '从鞋钉噪音、梦幻流行到史诗般的合唱摇滚，Ellie Rowsell 与乐队把青春尾声的迷茫与倔强放大成宽银幕声景。',
    contentHtml: `
      <p>《Blue Weekend》是 Wolf Alice 从英伦独立新秀蜕变为成熟大团的决定性时刻。开篇《The Beach》像潮水一样由远及近，从呢喃逐渐堆积成令人屏息的音墙。</p>
      <p>无论是《Smile》的嚣张贝斯失真，还是《Delicious Things》与《The Last Man on Earth》的克制抒情，整张专辑在剧烈的动态起伏里保持着惊人的情感连贯性。</p>
    `,
    coverImage: '/mock-covers/blue-weekend.jpg',
    backgroundImage: '/mock-covers/blue-weekend.jpg',
    score: dec(8.9),
    publishedAt: new Date('2024-08-19T12:00:00Z'),
    updatedAt: new Date('2024-08-19T12:00:00Z'),
    views: 760,
    tracks: [
      'The Beach',
      '*Delicious Things',
      'Lipstick on the Glass',
      '*Smile',
      'Safe From Heartbreak',
      'How Can I Make It OK?',
      'Play the Greatest Hits',
      '*The Last Man on Earth',
      'The Beach II',
    ],
    mvUrl: null,
    album: {
      id: 7,
      title: 'Blue Weekend',
      artist: 'Wolf Alice',
      coverImage: '/mock-covers/blue-weekend.jpg',
      releaseDate: new Date('2021-06-04T00:00:00Z'),
      label: 'Dirty Hit',
      description: 'Wolf Alice 第三张录音室专辑，获 2021 年水星音乐奖。',
      genres: [
        { name: '独立摇滚', slug: 'indie-rock' },
        { name: '梦幻流行', slug: 'dream-pop' },
      ],
    },
    author: { username: 'DUMB' },
  },
  {
    id: 8,
    slug: 'olivia-rodrigo-sour',
    title: 'Olivia Rodrigo - SOUR',
    excerpt:
      '毫不掩饰的青涩、嫉妒与心碎宣言：在钢琴民谣与流行朋克吉他的急转之间，捕捉了十八岁最真实也最刺痛的频率。',
    contentHtml: `
      <p>《SOUR》之所以能在全球范围内引起如此剧烈的共鸣，恰恰在于它拒绝成熟。Olivia Rodrigo 把成长里那些不体面的嫉妒、委屈与愤怒原封不动地摊开在聚光灯下。</p>
      <p>从《brutal》的粗糙失真开场，到《drivers license》的电影感钢琴桥段，再到《good 4 u》近乎宣泄的副歌，Dan Nigro 的制作让每一种情绪都落在了最锋利的位置。</p>
    `,
    coverImage: '/mock-covers/sour.jpg',
    backgroundImage: '/mock-covers/sour.jpg',
    score: dec(8.8),
    publishedAt: new Date('2024-07-11T12:00:00Z'),
    updatedAt: new Date('2024-07-11T12:00:00Z'),
    views: 930,
    tracks: [
      'brutal',
      'traitor',
      '*drivers license',
      '1 step forward, 3 steps back',
      'deja vu',
      '*good 4 u',
      'enough for you',
      'happier',
      'jealousy, jealousy',
      'favorite crime',
    ],
    mvUrl: null,
    album: {
      id: 8,
      title: 'SOUR',
      artist: 'Olivia Rodrigo',
      coverImage: '/mock-covers/sour.jpg',
      releaseDate: new Date('2021-05-21T00:00:00Z'),
      label: 'Geffen Records',
      description: 'Olivia Rodrigo 首张录音室专辑。',
      genres: [
        { name: '流行', slug: 'pop' },
        { name: '另类摇滚', slug: 'alternative-rock' },
      ],
    },
    author: { username: 'DUMB' },
  },
]

export const DEMO_ANIME: AnimeDetail[] = [
  {
    id: 1,
    slug: 'evangelion',
    title: '新世纪福音战士',
    excerpt:
      '以机甲外壳切开世纪末人类的孤独与自我认同困境，庵野秀明用凌厉的静止帧、古典乐与意识流剪辑改写了日本动画的语言边界。',
    contentHtml: `
      <p>三十年后再重看《新世纪福音战士》，它依然带着令人坐立不安的先锋锋芒。所谓的使徒、机甲与神秘组织，最终都只是把少年与成人共同的孤独推向极端的容器。</p>
      <h2>剪辑、静默与「豪猪困境」</h2>
      <p>庵野秀明在有限工期里创造出了动画史上最具辨识度的镜头语法：长达数十秒的电梯静默、反复切回的电线杆与蝉鸣、在残酷战斗中响起的巴赫与贝多芬。它迫使观众直视人与人之间既渴望靠近又彼此刺伤的真相。</p>
    `,
    coverImage: '/mock-covers/eva.jpg',
    backgroundImage: '/mock-covers/eva.jpg',
    score: dec(9.6),
    studio: 'GAINAX',
    releaseDate: new Date('1995-10-04T00:00:00Z'),
    publishedAt: new Date('2025-01-18T12:00:00Z'),
    updatedAt: new Date('2025-01-18T12:00:00Z'),
    views: 3120,
    genres: [
      { name: '科幻', slug: 'sci-fi' },
      { name: '机甲', slug: 'mecha' },
      { name: '心理', slug: 'psychological' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 2,
    slug: 'frieren',
    title: '葬送的芙莉莲',
    excerpt:
      '当大多数奇幻故事在打倒魔王处画上句号，芙莉莲的旅程才刚刚开始：一段关于记忆延时、漫长寿命与重新认识人类的温柔跋涉。',
    contentHtml: `
      <p>《葬送的芙莉莲》最动人的地方，是它极度克制的叙事呼吸。第一集勇者辛美尔的葬礼上，活过千年的精灵魔法师才第一次意识到「仅仅十年的同行」会在余生留下多么漫长的回响。</p>
      <h2>克制分镜下的时间质感</h2>
      <p>斋藤圭一郎执导与 MADHOUSE 的高水准作画赋予了这部作品罕见的电影感：风吹过草坡的留白、Evan Call 温暖而略带凯尔特哀愁的配乐，让每一次对往事的回望都沉静而不煽情。</p>
    `,
    coverImage: '/mock-covers/frieren.jpg',
    backgroundImage: '/mock-covers/frieren.jpg',
    score: dec(9.2),
    studio: 'MADHOUSE',
    releaseDate: new Date('2023-09-29T00:00:00Z'),
    publishedAt: new Date('2025-02-02T12:00:00Z'),
    updatedAt: new Date('2025-02-02T12:00:00Z'),
    views: 2290,
    genres: [
      { name: '奇幻', slug: 'fantasy' },
      { name: '治愈', slug: 'healing' },
      { name: '冒险', slug: 'adventure' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 3,
    slug: 'attack-on-titan',
    title: '进击的巨人',
    excerpt:
      '从高墙内外的生存寓言一路演变为关于自由、仇恨循环与历史重负的宏大悲剧，以罕见的叙事野心与视听爆发力贯穿十年。',
    contentHtml: `
      <p>很少有长篇商业动画敢于在故事中段彻底掀翻自己建立起来的世界观。《进击的巨人》从热血生存番起笔，却一步步走向对民族记忆、战争机器与「自由」代价的冷峻拷问。</p>
      <p>泽野弘之极具压迫感的配乐与立体机动装置的凌厉镜头调度，使它在商业观赏性与主题深度之间达成了极其稀缺的平衡。</p>
    `,
    coverImage: '/mock-covers/aot.jpg',
    backgroundImage: '/mock-covers/aot.jpg',
    score: dec(9.3),
    studio: 'WIT STUDIO / MAPPA',
    releaseDate: new Date('2013-04-07T00:00:00Z'),
    publishedAt: new Date('2024-12-05T12:00:00Z'),
    updatedAt: new Date('2024-12-05T12:00:00Z'),
    views: 2650,
    genres: [
      { name: '奇幻', slug: 'fantasy' },
      { name: '战争', slug: 'war' },
      { name: '黑暗', slug: 'dark' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 4,
    slug: 'bocchi-the-rock',
    title: '孤独摇滚！',
    excerpt:
      '把社恐青少年的内心崩塌化成疯狂的实拍拼贴与实验动画，又在下北泽潮湿的 Livehouse 音浪里献出最真诚的青春共鸣。',
    contentHtml: `
      <p>《孤独摇滚！》是一场对动画表现力的盛大狂欢。制作组用黏土、3D 故障、水彩与实拍素材把后藤独每一次社恐发作具象化得既爆笑又扎心。</p>
      <p>而当结束乐队真正站上舞台、扫下《吉他与孤独与蓝色星球》的第一个和弦时，前面所有的荒诞铺垫都瞬间凝结成了纯粹而炽热的摇滚浪漫。</p>
    `,
    coverImage: '/mock-covers/bocchi.jpg',
    backgroundImage: '/mock-covers/bocchi.jpg',
    score: dec(9.0),
    studio: 'CloverWorks',
    releaseDate: new Date('2022-10-09T00:00:00Z'),
    publishedAt: new Date('2024-11-12T12:00:00Z'),
    updatedAt: new Date('2024-11-12T12:00:00Z'),
    views: 1940,
    genres: [
      { name: '音乐', slug: 'music' },
      { name: '日常', slug: 'slice-of-life' },
      { name: '青春', slug: 'youth' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 5,
    slug: 'jujutsu-kaisen',
    title: '咒术回战',
    excerpt:
      '现代都市暗影与凌厉近身打斗的极致碰撞：涉谷事变篇以近乎失控的作画密度，将少年漫的残酷美学推向高潮。',
    contentHtml: `
      <p>在传统少年热血番的框架下，《咒术回战》凭借干脆利落的节奏、冷冽的都市视觉质感与极具张力的动作作画脱颖而出。</p>
      <p>尤其是第二季怀玉·玉折篇的夏日光影与涉谷事变篇的压抑霓虹，在演出与摄影层面都达到了电视动画的顶级工业水准。</p>
    `,
    coverImage: '/mock-covers/jjk.jpg',
    backgroundImage: '/mock-covers/jjk.jpg',
    score: dec(8.6),
    studio: 'MAPPA',
    releaseDate: new Date('2020-10-03T00:00:00Z'),
    publishedAt: new Date('2024-09-26T12:00:00Z'),
    updatedAt: new Date('2024-09-26T12:00:00Z'),
    views: 1510,
    genres: [
      { name: '战斗', slug: 'battle' },
      { name: '奇幻', slug: 'fantasy' },
      { name: '热血', slug: 'shonen' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 6,
    slug: 'suzume',
    title: '铃芽之旅',
    excerpt:
      '沿着日本列岛废墟一路向北的公路诗：新海诚用瑰丽的云海与门扉意象，温柔地触碰灾后记忆与活下去的勇气。',
    contentHtml: `
      <p>比起单纯的少年少女奇遇，《铃芽之旅》更像一封写给所有被遗忘废墟的告别信。每推开一扇立在无人温泉街或荒废游乐园里的门，都是对曾经喧嚣日常的一次轻声回望。</p>
      <p>RADWIMPS 与阵内一真的配乐将公路旅途的疾驰感与终幕的释怀托举得清澈而动人。</p>
    `,
    coverImage: '/mock-covers/suzume.jpg',
    backgroundImage: '/mock-covers/suzume.jpg',
    score: dec(8.4),
    studio: 'CoMix Wave Films',
    releaseDate: new Date('2022-11-11T00:00:00Z'),
    publishedAt: new Date('2024-08-03T12:00:00Z'),
    updatedAt: new Date('2024-08-03T12:00:00Z'),
    views: 1180,
    genres: [
      { name: '奇幻', slug: 'fantasy' },
      { name: '冒险', slug: 'adventure' },
      { name: '治愈', slug: 'healing' },
    ],
    author: { username: 'DUMB' },
  },
]

export const DEMO_MOVIES: MovieDetail[] = [
  {
    id: 1,
    slug: 'parasite',
    title: '寄生虫',
    excerpt:
      '奉俊昊以精密如钟表的建筑空间调度切开现代阶级裂痕：从荒诞黑色喜剧陡然滑入冰冷惊悚，每一级楼梯都是不可逾越的命运隐喻。',
    contentHtml: `
      <p>《寄生虫》几乎找不到一秒多余的镜头。奉俊昊把半地下室、豪宅客厅与秘密地下通道化作一座垂直的社会解剖台，连暴雨夜沿着台阶向下奔逃的长镜头都在用地理海拔诉说阶层落差。</p>
      <h2>喜剧与惊悚的无缝转轨</h2>
      <p>前半段行云流水的「渗透」喜剧让人忍不住拍案叫绝，直到门铃在雨夜响起，整部电影的色调与重力瞬间翻转。最终留在观众心里的并不是廉价的善恶审判，而是对结构性困局的无力寒意。</p>
    `,
    coverImage: '/mock-covers/parasite.jpg',
    backgroundImage: '/mock-covers/parasite.jpg',
    score: dec(9.2),
    director: '奉俊昊',
    actors: ['宋康昊', '李善均', '赵汝贞', '崔宇植'],
    region: '亚洲',
    releaseDate: new Date('2019-05-30T00:00:00Z'),
    publishedAt: new Date('2025-01-29T12:00:00Z'),
    updatedAt: new Date('2025-01-29T12:00:00Z'),
    views: 2740,
    genres: [
      { name: '剧情', slug: 'drama' },
      { name: '惊悚', slug: 'thriller' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 2,
    slug: 'anatomy-of-a-fall',
    title: '坠落的审判',
    excerpt:
      '一桩雪山木屋的坠楼疑案，最终演变成对亲密关系最残酷的显微镜解剖：当真相不可抵达，我们只能选择相信哪一种叙述。',
    contentHtml: `
      <p>茹斯汀·特里耶用近乎冷酷的法语庭审对白，撕开了当代婚姻里所有隐秘的权力拉锯与怨怼。开场震耳欲聋的音乐成为贯穿全片的情绪暗流。</p>
      <h2>语言的暴力与盲目的选择</h2>
      <p>桑德拉·惠勒的表演极具说服力：她拒绝扮演一个完美受害者，而是在法语和英语的切换之间展露出知识分子的锋利、疲惫与脆弱。法庭并不真正还原事实，它只是逼迫每个人做出一次带有风险的信念跃迁。</p>
    `,
    coverImage: '/mock-covers/anatomy-fall.jpg',
    backgroundImage: '/mock-covers/anatomy-fall.jpg',
    score: dec(9.1),
    director: '茹斯汀·特里耶',
    actors: ['桑德拉·惠勒', '斯万·阿劳德', '米洛·马查多·格拉纳'],
    region: '欧洲',
    releaseDate: new Date('2023-08-23T00:00:00Z'),
    publishedAt: new Date('2025-02-09T12:00:00Z'),
    updatedAt: new Date('2025-02-09T12:00:00Z'),
    views: 1860,
    genres: [
      { name: '剧情', slug: 'drama' },
      { name: '悬疑', slug: 'mystery' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 3,
    slug: 'poor-things',
    title: '可怜的东西',
    excerpt:
      '鱼眼镜头、蒸汽朋克手绘天空与毫不受驯的生命力：兰斯莫斯打造了一部怪诞绚丽的女性奥德赛，让好奇心冲破所有规训。',
    contentHtml: `
      <p>从黑白压抑的伦敦宅邸跨入高饱和度糖果色的里斯本码头，《可怜的东西》用极度放肆的美术、服装与广角畸变镜头，陪着贝拉完成了一场重新发明自我的环球漫游。</p>
      <p>艾玛·斯通以惊人的肢体控制力演绎了贝拉从蹒跚学步到独立思辨的全过程，荒诞幽默的台词背后是对自由意志最坦荡的礼赞。</p>
    `,
    coverImage: '/mock-covers/poor-things.jpg',
    backgroundImage: '/mock-covers/poor-things.jpg',
    score: dec(9.0),
    director: '欧格斯·兰斯莫斯',
    actors: ['艾玛·斯通', '马克·鲁法洛', '威廉·达福'],
    region: '欧洲',
    releaseDate: new Date('2023-12-08T00:00:00Z'),
    publishedAt: new Date('2025-02-12T12:00:00Z'),
    updatedAt: new Date('2025-02-12T12:00:00Z'),
    views: 1620,
    genres: [
      { name: '剧情', slug: 'drama' },
      { name: '奇幻', slug: 'fantasy' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 4,
    slug: 'everything-everywhere',
    title: '瞬息全宇宙',
    excerpt:
      '在洗衣店的报税单与无限平行宇宙之间高速剪切，把当代人的虚无焦虑最终温柔地安放在「即使渺小，仍选择善良」的拥抱里。',
    contentHtml: `
      <p>《瞬息全宇宙》像一场失控却精准的多重宇宙烟花。它把香港动作片、王家卫式霓虹浪漫、荒诞喜剧与移民家庭创伤全部塞进两个多小时的高密度剪辑里。</p>
      <p>最令人动容的时刻往往发生在喧嚣骤停的瞬间：两块静静躺在悬崖上的石头，用无声字幕道出了所有东亚母女之间说不出口的爱与愧疚。</p>
    `,
    coverImage: '/mock-covers/everything-everywhere.jpg',
    backgroundImage: '/mock-covers/everything-everywhere.jpg',
    score: dec(8.9),
    director: '关家永 / 丹尼尔·施因内特',
    actors: ['杨紫琼', '关继威', '许玮伦', '杰米·李·柯蒂斯'],
    region: '美洲',
    releaseDate: new Date('2022-03-25T00:00:00Z'),
    publishedAt: new Date('2024-11-20T12:00:00Z'),
    updatedAt: new Date('2024-11-20T12:00:00Z'),
    views: 1930,
    genres: [
      { name: '科幻', slug: 'sci-fi' },
      { name: '剧情', slug: 'drama' },
      { name: '家庭', slug: 'family' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 5,
    slug: 'oppenheimer',
    title: '奥本海默',
    excerpt:
      '诺兰把一场跨越数十年的政治听证会拍出了惊悚片般的呼吸窒息感：彩色主观记忆与黑白冷峻史实交替推进，直视普罗米修斯的阴影。',
    contentHtml: `
      <p>很少有传记片敢用如此高密度的交叉剪辑与几乎不停歇的弦乐推力去呈现思想史的重量。路德维希·戈兰松的配乐与基里安·墨菲深不见底的眼神，构成了全片最核心的银幕磁场。</p>
      <p>三位一体核试验那段先寂静、后吞噬一切的声画处理，以及结尾水面上渐次扩散的涟漪，让这部电影在散场后久久难以平息。</p>
    `,
    coverImage: '/mock-covers/oppenheimer.jpg',
    backgroundImage: '/mock-covers/oppenheimer.jpg',
    score: dec(8.8),
    director: '克里斯托弗·诺兰',
    actors: ['基里安·墨菲', '艾米莉·布朗特', '马特·达蒙', '小罗伯特·唐尼'],
    region: '美洲',
    releaseDate: new Date('2023-07-21T00:00:00Z'),
    publishedAt: new Date('2024-10-08T12:00:00Z'),
    updatedAt: new Date('2024-10-08T12:00:00Z'),
    views: 2110,
    genres: [
      { name: '剧情', slug: 'drama' },
      { name: '传记', slug: 'biography' },
      { name: '历史', slug: 'history' },
    ],
    author: { username: 'DUMB' },
  },
  {
    id: 6,
    slug: 'hanataba',
    title: '花束般的恋爱',
    excerpt:
      '两个共享同一份书单、歌单与耳机的人，如何在步入社会后的琐碎时间里一点点走散：坂元裕二写给都市恋爱最诚实的备忘录。',
    contentHtml: `
      <p>《花束般的恋爱》没有狗血背叛，也没有戏剧化的外部阻挠，它的伤感正来自「我们只是自然而然地变成了不同频率的大人」。</p>
      <p>从错过末班车那一夜聊不完的文艺暗号，到后来在家庭餐厅里沉默地意识到彼此已经听不懂对方的日常，土井裕泰用极其克制的东京日常光影，拍出了恋爱从盛放到枯萎的全部肌理。</p>
    `,
    coverImage: '/mock-covers/hanataba.jpg',
    backgroundImage: '/mock-covers/hanataba.jpg',
    score: dec(8.7),
    director: '土井裕泰',
    actors: ['菅田将晖', '有村架纯'],
    region: '亚洲',
    releaseDate: new Date('2021-01-29T00:00:00Z'),
    publishedAt: new Date('2024-08-27T12:00:00Z'),
    updatedAt: new Date('2024-08-27T12:00:00Z'),
    views: 1740,
    genres: [
      { name: '爱情', slug: 'love' },
      { name: '剧情', slug: 'drama' },
    ],
    author: { username: 'DUMB' },
  },
]

export function sortDemoItems<
  T extends { score: Prisma.Decimal; publishedAt: Date | null; id: number },
>(items: T[], filters: ListFilters): T[] {
  const dir = filters.order === 'asc' ? 1 : -1
  return [...items].sort((a, b) => {
    if (filters.sort === 'score') {
      const diff = (Number(a.score) - Number(b.score)) * dir
      return diff !== 0 ? diff : b.id - a.id
    }
    const ta = a.publishedAt?.getTime() ?? 0
    const tb = b.publishedAt?.getTime() ?? 0
    return ta !== tb ? (ta - tb) * dir : (a.id - b.id) * dir
  })
}

export const DEMO_HOME_DATA: HomeData = {
  counts: {
    music: DEMO_REVIEWS.length,
    anime: DEMO_ANIME.length,
    movie: DEMO_MOVIES.length,
  },
  featured: [
    ...DEMO_REVIEWS.slice(0, 4).map((r) => ({
      id: r.id,
      category: 'MUSIC' as const,
      title: r.album.title,
      meta: r.album.artist,
      imageUrl: r.coverImage || r.album.coverImage || '',
      path: `/music/${r.slug}`,
      score: Number(r.score),
      genres: r.album.genres.map((g) => g.name),
      timestamp: r.publishedAt?.getTime() ?? 0,
    })),
    ...DEMO_ANIME.slice(0, 4).map((a) => ({
      id: a.id,
      category: 'ANIME' as const,
      title: a.title,
      meta: a.studio,
      imageUrl: a.coverImage || a.backgroundImage || '',
      path: `/anime/${a.slug}`,
      score: Number(a.score),
      genres: a.genres.map((g) => g.name),
      timestamp: a.publishedAt?.getTime() ?? 0,
    })),
    ...DEMO_MOVIES.slice(0, 4).map((m) => ({
      id: m.id,
      category: 'MOVIE' as const,
      title: m.title,
      meta: m.director,
      imageUrl: m.coverImage || m.backgroundImage || '',
      path: `/movie/${m.slug}`,
      score: Number(m.score),
      genres: m.genres.map((g) => g.name),
      timestamp: m.publishedAt?.getTime() ?? 0,
    })),
  ],
  latestByCategory: {
    music: {
      id: DEMO_REVIEWS[0].id,
      category: 'MUSIC',
      title: DEMO_REVIEWS[0].album.title,
      meta: DEMO_REVIEWS[0].album.artist,
      imageUrl: DEMO_REVIEWS[0].coverImage || '',
      path: `/music/${DEMO_REVIEWS[0].slug}`,
      score: Number(DEMO_REVIEWS[0].score),
      genres: DEMO_REVIEWS[0].album.genres.map((g) => g.name),
      timestamp: DEMO_REVIEWS[0].publishedAt?.getTime() ?? 0,
    },
    anime: {
      id: DEMO_ANIME[1].id,
      category: 'ANIME',
      title: DEMO_ANIME[1].title,
      meta: DEMO_ANIME[1].studio,
      imageUrl: DEMO_ANIME[1].coverImage || '',
      path: `/anime/${DEMO_ANIME[1].slug}`,
      score: Number(DEMO_ANIME[1].score),
      genres: DEMO_ANIME[1].genres.map((g) => g.name),
      timestamp: DEMO_ANIME[1].publishedAt?.getTime() ?? 0,
    },
    movie: {
      id: DEMO_MOVIES[2].id,
      category: 'MOVIE',
      title: DEMO_MOVIES[2].title,
      meta: DEMO_MOVIES[2].director,
      imageUrl: DEMO_MOVIES[2].coverImage || '',
      path: `/movie/${DEMO_MOVIES[2].slug}`,
      score: Number(DEMO_MOVIES[2].score),
      genres: DEMO_MOVIES[2].genres.map((g) => g.name),
      timestamp: DEMO_MOVIES[2].publishedAt?.getTime() ?? 0,
    },
  },
}
