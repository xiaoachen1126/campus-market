import { getCoverByCategory } from '@/constants/market'
import { assetUrl } from '@/utils/asset'

const SELLERS = {
  1: { name: '林小满', avatar: assetUrl('/avatars/avatar-1.svg') },
  2: { name: '陈予安', avatar: assetUrl('/avatars/avatar-2.svg') },
  3: { name: '苏禾', avatar: assetUrl('/avatars/avatar-3.svg') },
  4: { name: '周景行', avatar: assetUrl('/avatars/avatar-4.svg') },
  5: { name: '许星河', avatar: assetUrl('/avatars/avatar-1.svg') },
  6: { name: '沈知夏', avatar: assetUrl('/avatars/avatar-2.svg') }
}

export const DEMO_USERS = [
  {
    id: 1,
    username: 'demo',
    password: '123456',
    nickname: '林小满',
    avatar: assetUrl('/avatars/avatar-1.svg'),
    bio: '大二 · 计算机科学与技术，喜欢把闲置交给下一个需要的人。',
    role: 'user'
  },
  {
    id: 2,
    username: 'teacher',
    password: '123456',
    nickname: '课程助教',
    avatar: assetUrl('/avatars/avatar-2.svg'),
    bio: '《Vue 3 前端开发》课程测试账号。',
    role: 'admin'
  }
]

function createItem(item) {
  const seller = SELLERS[item.sellerId] || SELLERS[1]
  return {
    seller: seller.name,
    sellerAvatar: seller.avatar,
    cover: getCoverByCategory(item.category),
    status: 'on_sale',
    ...item
  }
}

const ITEMS = [
  createItem({
    id: 1001,
    title: '高等数学（第七版）上册',
    category: '教材书籍',
    price: 18,
    originalPrice: 49.8,
    condition: '九成新',
    description: '大一上学期使用，重点章节有少量铅笔笔记，无缺页和破损，可送配套习题册。',
    sellerId: 1,
    purchasedAt: '2026-09-01',
    createdAt: '2026-11-02T02:10:00.000Z',
    views: 126
  }),
  createItem({
    id: 1002,
    title: '线性代数（同济第六版）',
    category: '教材书籍',
    price: 12,
    originalPrice: 36,
    condition: '八成新',
    description: '同济第六版，扉页有姓名，内页干净，适合期末复习线性代数。',
    sellerId: 2,
    purchasedAt: '2026-09-03',
    createdAt: '2026-11-03T06:25:00.000Z',
    views: 88
  }),
  createItem({
    id: 1003,
    title: '考研英语词汇红宝书',
    category: '教材书籍',
    price: 26,
    originalPrice: 59.8,
    condition: '九成新',
    description: '只背了前 10 个单元，书页平整，附赠自整理的高频词卡片。',
    sellerId: 3,
    purchasedAt: '2026-03-12',
    createdAt: '2026-11-05T09:40:00.000Z',
    views: 103
  }),
  createItem({
    id: 1004,
    title: 'C Primer Plus 中文版',
    category: '教材书籍',
    price: 38,
    originalPrice: 89,
    condition: '八成新',
    description: 'C 语言入门经典，边角有轻微磨损，内容完整，适合零基础同学。',
    sellerId: 4,
    purchasedAt: '2026-02-20',
    createdAt: '2026-11-07T03:15:00.000Z',
    views: 66
  }),
  createItem({
    id: 1005,
    title: '日语初级同步练习册',
    category: '教材书籍',
    price: 15,
    originalPrice: 42,
    condition: '全新',
    description: '全新未拆封，买重了一本，东区宿舍楼下可自取。',
    sellerId: 6,
    purchasedAt: '2026-10-08',
    createdAt: '2026-11-09T07:50:00.000Z',
    views: 41
  }),
  createItem({
    id: 1006,
    title: 'iPad 第 9 代 64G 深空灰',
    category: '数码电子',
    price: 1450,
    originalPrice: 2499,
    condition: '九成新',
    description: '电池健康，屏幕无划痕，送保护壳和充电头，记笔记、看网课都很流畅。',
    sellerId: 2,
    purchasedAt: '2025-09-15',
    createdAt: '2026-11-11T04:30:00.000Z',
    views: 214
  }),
  createItem({
    id: 1007,
    title: '罗技 M590 静音鼠标',
    category: '数码电子',
    price: 89,
    originalPrice: 199,
    condition: '九成新',
    description: '静音微动，无线接收器齐全，电池仓干净，图书馆用不打扰别人。',
    sellerId: 1,
    purchasedAt: '2026-03-10',
    createdAt: '2026-11-13T08:05:00.000Z',
    views: 72
  }),
  createItem({
    id: 1008,
    title: '索尼 WH-CH720N 头戴耳机',
    category: '数码电子',
    price: 320,
    originalPrice: 599,
    condition: '九成新',
    description: '降噪和续航都正常，耳罩无掉皮，原装收纳袋在，适合通勤和自习。',
    sellerId: 5,
    purchasedAt: '2026-04-02',
    createdAt: '2026-11-15T02:45:00.000Z',
    views: 158
  }),
  createItem({
    id: 1009,
    title: '小米手环 8 标准版',
    category: '数码电子',
    price: 129,
    originalPrice: 249,
    condition: '八成新',
    status: 'sold',
    description: '功能正常，表带轻微使用痕迹，换了新表所以出，充电线齐全。',
    sellerId: 6,
    purchasedAt: '2026-01-18',
    createdAt: '2026-11-17T06:10:00.000Z',
    views: 95
  }),
  createItem({
    id: 1010,
    title: '宿舍护眼台灯',
    category: '生活日用',
    price: 45,
    originalPrice: 109,
    condition: '九成新',
    description: '三档调光，光线柔和不刺眼，宿舍书桌好搭档，灯泡刚换新。',
    sellerId: 1,
    purchasedAt: '2026-02-25',
    createdAt: '2026-11-19T09:20:00.000Z',
    views: 84
  }),
  createItem({
    id: 1011,
    title: '小雏菊陶瓷马克杯（带盖）',
    category: '生活日用',
    price: 18,
    originalPrice: 39.9,
    condition: '全新',
    description: '全新带盖陶瓷杯，容量 450ml，图案是小雏菊，未使用过。',
    sellerId: 3,
    purchasedAt: '2026-10-20',
    createdAt: '2026-11-21T03:35:00.000Z',
    views: 52
  }),
  createItem({
    id: 1012,
    title: '折叠收纳箱 60L',
    category: '生活日用',
    price: 22,
    originalPrice: 49.9,
    condition: '八成新',
    description: '60L 大容量，可折叠，装被子或换季衣物都很合适，无破损。',
    sellerId: 2,
    purchasedAt: '2025-11-11',
    createdAt: '2026-11-23T07:00:00.000Z',
    views: 47
  }),
  createItem({
    id: 1013,
    title: '手持小风扇（三档风速）',
    category: '生活日用',
    price: 25,
    originalPrice: 59,
    condition: '九成新',
    description: '宿舍床头必备，三档风速，续航正常，附一条 Type-C 充电线。',
    sellerId: 5,
    purchasedAt: '2026-05-16',
    createdAt: '2026-11-25T10:10:00.000Z',
    views: 63
  }),
  createItem({
    id: 1014,
    title: '迪卡侬羽毛球拍（对拍）',
    category: '运动户外',
    price: 65,
    originalPrice: 149,
    condition: '八成新',
    description: '对拍两支，拍线完好，送三个羽毛球，适合傍晚去操场运动。',
    sellerId: 4,
    purchasedAt: '2026-03-28',
    createdAt: '2026-11-27T02:55:00.000Z',
    views: 79
  }),
  createItem({
    id: 1015,
    title: 'Keep 瑜伽垫 10mm',
    category: '运动户外',
    price: 39,
    originalPrice: 99,
    condition: '九成新',
    description: '10mm 加厚防滑，只用了两三次，送绑带和收纳袋。',
    sellerId: 6,
    purchasedAt: '2026-04-18',
    createdAt: '2026-11-29T06:40:00.000Z',
    views: 56
  }),
  createItem({
    id: 1016,
    title: '斯伯丁篮球 7 号',
    category: '运动户外',
    price: 78,
    originalPrice: 159,
    condition: '八成新',
    description: '七号比赛用球，手感好，气足，适合班级友谊赛。',
    sellerId: 1,
    purchasedAt: '2026-09-12',
    createdAt: '2026-12-01T09:05:00.000Z',
    views: 91
  }),
  createItem({
    id: 1017,
    title: '捷安特通勤自行车',
    category: '运动户外',
    price: 480,
    originalPrice: 1299,
    condition: '七成新',
    status: 'sold',
    description: '通勤骑了一年，变速和刹车正常，送车锁和打气筒，需校内自提。',
    sellerId: 5,
    purchasedAt: '2025-09-01',
    createdAt: '2026-12-02T04:15:00.000Z',
    views: 187
  }),
  createItem({
    id: 1018,
    title: '优衣库摇粒绒外套 M 码',
    category: '服饰鞋包',
    price: 89,
    originalPrice: 199,
    condition: '九成新',
    status: 'sold',
    description: 'M 码，米白色，无起球无污渍，入冬买大了所以转出。',
    sellerId: 3,
    purchasedAt: '2026-10-02',
    createdAt: '2026-12-04T07:30:00.000Z',
    views: 110
  }),
  createItem({
    id: 1019,
    title: '大容量帆布托特包',
    category: '服饰鞋包',
    price: 28,
    originalPrice: 79,
    condition: '九成新',
    description: '大容量帆布托特，可装电脑和书本，内袋完好，肩带无磨损。',
    sellerId: 6,
    purchasedAt: '2026-08-22',
    createdAt: '2026-12-06T02:20:00.000Z',
    views: 68
  }),
  createItem({
    id: 1020,
    title: '李宁跑步鞋 42 码',
    category: '服饰鞋包',
    price: 150,
    originalPrice: 399,
    condition: '八成新',
    description: '42 码，减震正常，鞋底有轻微磨损，已清洗干净。',
    sellerId: 4,
    purchasedAt: '2026-03-05',
    createdAt: '2026-12-12T06:00:00.000Z',
    views: 132
  }),
  createItem({
    id: 1021,
    title: '羊毛混纺围巾',
    category: '服饰鞋包',
    price: 35,
    originalPrice: 129,
    condition: '九成新',
    description: '羊毛混纺，米杏色，不扎皮肤，无勾丝，适合秋冬搭配。',
    sellerId: 1,
    purchasedAt: '2025-12-10',
    createdAt: '2026-12-09T09:45:00.000Z',
    views: 58
  }),
  createItem({
    id: 1022,
    title: '宜家桌面书架',
    category: '生活日用',
    price: 55,
    originalPrice: 129,
    condition: '九成新',
    description: '宜家桌面书架，原木色，放书和文具都实用，需自行拆装搬运。',
    sellerId: 2,
    purchasedAt: '2025-10-12',
    createdAt: '2026-12-10T03:25:00.000Z',
    views: 74
  }),
  createItem({
    id: 1023,
    title: '尤克里里 23 寸',
    category: '其他闲置',
    price: 160,
    originalPrice: 369,
    condition: '八成新',
    description: '23 寸尤克里里，音准正常，送调音器、拨片和琴包。',
    sellerId: 5,
    purchasedAt: '2026-06-01',
    createdAt: '2026-12-11T07:10:00.000Z',
    views: 98
  }),
  createItem({
    id: 1024,
    title: '手账本与贴纸套装',
    category: '其他闲置',
    price: 20,
    originalPrice: 68,
    condition: '全新',
    description: '全新手账本 2 本，配 6 卷和纸胶带和贴纸，适合做手帐或送人。',
    sellerId: 3,
    purchasedAt: '2026-11-01',
    createdAt: '2026-12-12T02:50:00.000Z',
    views: 45
  }),
  createItem({
    id: 1025,
    title: '多肉植物（含陶瓷盆）',
    category: '生活日用',
    price: 15,
    originalPrice: 35,
    condition: '九成新',
    description: '多肉状态健康，含陶瓷花盆和托盘，宿舍窗台养殖，转给喜欢植物的同学。',
    sellerId: 1,
    purchasedAt: '2026-09-18',
    createdAt: '2026-12-13T06:35:00.000Z',
    views: 39
  }),
  createItem({
    id: 1026,
    title: '长板（可刷街）',
    category: '运动户外',
    price: 260,
    originalPrice: 699,
    condition: '八成新',
    description: '长板可刷街，板面有正常使用划痕，轮子和桥都顺滑，送护具。',
    sellerId: 4,
    purchasedAt: '2026-05-30',
    createdAt: '2026-12-14T04:20:00.000Z',
    views: 146
  })
]

export function createSeedDatabase() {
  return {
    users: DEMO_USERS.map((user) => ({ ...user })),
    items: ITEMS.map((item) => ({ ...item }))
  }
}
