/**
 * 昵称：默认给每个人生成一个有新年味的名字，先生成、后允许自己改。
 * 同一个浏览器会缓存生成结果与模式，保证跨祝福 / 留言板 / 聊天区署名一致。
 */

export type NicknameMode = 'random' | 'custom'

const NICKNAME_MODE_KEY = 'cloud_newyear_nickname_mode'

const PREFIXES = [
  '守岁的', '追光的', '跨年的', '提灯的', '数星星的', '等零点的',
  '抱着暖炉的', '踩着雪的', '披着月色的', '揣着糖的', '赶着春风的',
  '贴窗花的', '放烟花的', '写春联的', '敲钟的', '许愿的',
  '奔向新岁的', '收集好运的', '偷吃饺子的', '捂着耳朵的'
]

const SUFFIXES = [
  '小锦鲤', '小灯笼', '橘子', '云朵', '小狐狸', '糖葫芦',
  '流星', '小年兽', '纸鸢', '暖炉', '小雪人', '金桔',
  '烟花', '风铃', '小福袋', '梅花鹿', '铜铃', '喜鹊',
  '小汤圆', '星光'
]

const RANDOM_NICKNAME_KEY = 'cloud_newyear_random_nickname'

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]

/** 生成一个新的随机昵称，如「守岁的小锦鲤」「等零点的糖葫芦42」 */
export const generateRandomNickname = (): string => {
  const base = `${pick(PREFIXES)}${pick(SUFFIXES)}`
  // 四分之一概率加两位数字，降低撞名概率
  return Math.random() < 0.25
    ? `${base}${Math.floor(Math.random() * 90) + 10}`
    : base
}

/** 读取昵称模式：随机 / 自定义 */
export const getNicknameMode = (): NicknameMode => {
  if (typeof localStorage === 'undefined') return 'random'
  try {
    return localStorage.getItem(NICKNAME_MODE_KEY) === 'custom' ? 'custom' : 'random'
  } catch {
    return 'random'
  }
}

/** 记住昵称模式 */
export const saveNicknameMode = (mode: NicknameMode): void => {
  if (typeof localStorage === 'undefined') return
  try { localStorage.setItem(NICKNAME_MODE_KEY, mode) } catch { /* 隐私模式下忽略 */ }
}

/** 换一个新的随机昵称并缓存，尽量避开当前这个名字 */
export const rollRandomNickname = (avoid = ''): string => {
  let created = generateRandomNickname()
  if (created === avoid) created = generateRandomNickname()
  if (typeof localStorage !== 'undefined') {
    try { localStorage.setItem(RANDOM_NICKNAME_KEY, created) } catch { /* 忽略 */ }
  }
  return created
}

/** 取本浏览器稳定的随机昵称；无本地存储环境时直接生成 */
export const getOrCreateRandomNickname = (): string => {
  if (typeof localStorage === 'undefined') return generateRandomNickname()
  try {
    const saved = localStorage.getItem(RANDOM_NICKNAME_KEY)
    if (saved) return saved
    const created = generateRandomNickname()
    localStorage.setItem(RANDOM_NICKNAME_KEY, created)
    return created
  } catch {
    return generateRandomNickname()
  }
}
