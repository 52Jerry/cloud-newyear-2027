/**
 * 服务端随机昵称兜底：客户端未传昵称时生成一个有新年味的名字，
 * 避免使用任何固定站点名作为默认署名。
 */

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

const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]

export function randomNickname(): string {
  const base = `${pick(PREFIXES)}${pick(SUFFIXES)}`
  return Math.random() < 0.25
    ? `${base}${Math.floor(Math.random() * 90) + 10}`
    : base
}
