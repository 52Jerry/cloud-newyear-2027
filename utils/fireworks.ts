/**
 * Canvas 3D 透视粒子烟花引擎
 * - 粒子带 z 轴景深，按 FOCAL / (FOCAL + z) 透视投影：近大远小、近亮远暗
 * - 透明画布 + destination-out 淡出形成拖影，不遮挡页面渐变背景
 * - lighter 叠加让粒子发光；深空星点 + 偶发流星营造空间层次
 * - 14 种花型（立体星环 / 螺旋星系 / 五角星 / 花瓣 / 雪花 / 土星环 / 蝴蝶 / 十字裂变 等）
 * - 特效：冲击波光环、二次裂变、火箭洒落火星、爆炸双层闪光核心
 * - 自动发射 / 手动点火 / 分波连发（一阵一阵）/ 零点齐射
 * - DPR 限制、粒子上限、页面隐藏暂停、移动端降级、reduced-motion 适配
 */

export type FireworkType =
  | 'sphere' | 'ring' | 'chrysanthemum' | 'heart'
  | 'willow' | 'double' | 'orbit' | 'spiral'
  | 'star' | 'flower' | 'snowflake' | 'saturn' | 'butterfly' | 'crossette'

/** 粒子坐标为相对爆心的 3D 偏移，绘制时再投影到屏幕 */
interface Particle {
  bx: number
  by: number
  ox: number
  oy: number
  oz: number
  vx: number
  vy: number
  vz: number
  life: number
  maxLife: number
  color: string
  size: number
  gravity: number
  drag: number
  flicker: number
  /** 寿命降到该比例时裂变出子粒子；0 表示不裂变 */
  splitAt: number
  splitDone: boolean
}

interface Rocket {
  x: number
  y: number
  vx: number
  vy: number
  tx: number
  ty: number
  color: string
  type: FireworkType
  life: number
}

interface Star {
  x: number
  y: number
  r: number
  phase: number
  speed: number
}

/** 爆炸瞬间向外扩散的发光圆环 */
interface Shockwave {
  x: number
  y: number
  r: number
  maxR: number
  life: number
  maxLife: number
  color: string
}

/** 斜划过夜空的偶发流星 */
interface Meteor {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
}

export interface FireworksEngine {
  /** 从底部升空一发并在目标点爆炸；不传坐标则随机 */
  launch: (x?: number, y?: number, type?: FireworkType) => void
  /** 在指定坐标直接爆炸（点击屏幕的即时反馈） */
  burst: (x: number, y: number, type?: FireworkType) => void
  /** 分波次连发：传坐标则以该点为中心，不传则全屏随机；每波同花型形成「一阵」 */
  salvo: (x?: number, y?: number, waves?: number) => void
  /** 零点大爆发：立即齐射 + 一段时间内高频发射 */
  celebrate: (durationMs?: number) => void
  /** 自动发射强度 0~1，用于最后 10 秒倒数逐渐加密 */
  setIntensity: (level: number) => void
  destroy: () => void
}

// 鎏金中国红主题：以金、红、橙为主，留一抹青蓝作冷暖对比
const PALETTE = [
  '#FFD700', '#FFC93C', '#FFE9A8', '#F9E4B7',
  '#E63946', '#C8161D', '#FF6B35', '#FFA502',
  '#FF4D6D', '#FF8FA3', '#FFFFFF', '#7BDFF2'
]

const TYPES: FireworkType[] = [
  'sphere', 'ring', 'chrysanthemum', 'heart',
  'willow', 'double', 'orbit', 'spiral',
  'star', 'flower', 'snowflake', 'saturn', 'butterfly', 'crossette'
]

/** 连发三波的花型分组：由规整到华丽，让每一阵形态有递进变化 */
const WAVE_GROUPS: FireworkType[][] = [
  ['sphere', 'ring', 'flower', 'snowflake'],
  ['star', 'heart', 'butterfly', 'spiral', 'orbit'],
  ['chrysanthemum', 'willow', 'saturn', 'double', 'crossette']
]

/** 透视焦距：越小景深越夸张 */
const FOCAL = 420

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
const rand = (min: number, max: number) => min + Math.random() * (max - min)

/** 由平面角 theta 与抬升角 phi 生成 3D 方向速度 */
const dir3d = (theta: number, phi: number, v: number) => ({
  vx: Math.cos(theta) * Math.cos(phi) * v,
  vy: Math.sin(theta) * Math.cos(phi) * v,
  vz: Math.sin(phi) * v
})

export function createFireworks(canvas: HTMLCanvasElement): FireworksEngine {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) {
    return { launch: () => {}, burst: () => {}, salvo: () => {}, celebrate: () => {}, setIntensity: () => {}, destroy: () => {} }
  }

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const isMobile = window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const scale = reducedMotion ? 0.3 : isMobile ? 0.6 : 1
  const MAX_PARTICLES = Math.round(1400 * scale)

  let width = 0
  let height = 0
  let raf = 0
  let lastFrame = performance.now()
  let intensity = 0
  let nextLaunchAt = 0
  let nextMeteorAt = 0
  let celebrateUntil = 0
  let destroyed = false

  const particles: Particle[] = []
  const rockets: Rocket[] = []
  const stars: Star[] = []
  const shockwaves: Shockwave[] = []
  let meteor: Meteor | null = null

  // 挂起的延迟发射统一登记，destroy 时全部取消
  const timers: number[] = []
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      const idx = timers.indexOf(id)
      if (idx >= 0) timers.splice(idx, 1)
      if (!destroyed) fn()
    }, ms)
    timers.push(id)
  }

  const initStars = () => {
    stars.length = 0
    const n = Math.round(72 * scale)
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: rand(0.35, 1.35),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.4, 1.6)
      })
    }
  }

  const resize = () => {
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    initStars()
  }

  /** 生成一枚粒子，统一补齐裂变等默认字段 */
  const makeParticle = (p: Omit<Particle, 'splitAt' | 'splitDone'> & Partial<Pick<Particle, 'splitAt' | 'splitDone'>>): Particle => ({
    ...p,
    splitAt: p.splitAt ?? 0,
    splitDone: p.splitDone ?? false
  })

  const spawnBurst = (x: number, y: number, type: FireworkType, color: string) => {
    const budget = MAX_PARTICLES - particles.length
    if (budget <= 0) return

    // 十字裂变主粒子少，留出预算给二次爆炸
    const baseCount = type === 'crossette' ? rand(36, 54) : rand(80, 150)
    const count = Math.min(budget, Math.round(baseCount * scale))
    const speed = rand(2.6, 5.2)
    const life = rand(58, 105)
    const gravity = type === 'willow' ? 0.055 : 0.032

    for (let i = 0; i < count; i++) {
      let theta = 0
      let phi = 0
      let v = 0
      let pColor = color
      let pSize = rand(1.2, 2.6)
      let pLife = life
      let pGravity = gravity
      let drag = 0.982
      let flicker = Math.random() < 0.18 ? rand(0.15, 0.4) : 0
      let splitAt = 0

      switch (type) {
        case 'ring':
          // 倾斜的立体圆环
          theta = (i / count) * Math.PI * 2
          phi = rand(-0.55, 0.55)
          v = speed * 1.05
          pSize = rand(1.8, 2.8)
          break
        case 'chrysanthemum':
          theta = (i / count) * Math.PI * 2
          phi = Math.asin(rand(-1, 1))
          v = speed * rand(0.9, 1.05)
          pLife = life * 1.25
          flicker = rand(0.1, 0.35)
          if (Math.random() < 0.12) splitAt = 0.4
          break
        case 'heart': {
          const t = (i / count) * Math.PI * 2
          const hx = 16 * Math.pow(Math.sin(t), 3)
          const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
          theta = Math.atan2(-hy, hx)
          phi = rand(-0.12, 0.12)
          v = Math.hypot(hx, hy) * 0.28
          pColor = Math.random() < 0.8 ? '#E63946' : '#FF8FA3'
          pLife = life * 1.2
          break
        }
        case 'willow':
          theta = (i / count) * Math.PI * 2
          phi = Math.asin(rand(-0.8, 0.8))
          v = speed * rand(0.5, 0.8)
          pColor = Math.random() < 0.85 ? '#FFD700' : '#FFA502'
          pLife = life * 1.9
          pGravity = 0.075
          drag = 0.99
          break
        case 'double':
          theta = (i / count) * Math.PI * 2
          phi = Math.asin(rand(-1, 1))
          v = i % 2 === 0 ? speed * 1.15 : speed * 0.55
          pColor = i % 2 === 0 ? color : pick(PALETTE)
          pSize = i % 2 === 0 ? 2.2 : 1.5
          break
        case 'orbit': {
          // 三条不同倾角的立体星环，像三体轨道
          const ring = i % 3
          theta = (i / count) * Math.PI * 2 * 3
          phi = (ring - 1) * 0.42 + Math.sin(theta) * 0.28
          v = speed * (0.75 + ring * 0.22)
          pColor = ring === 1 ? '#7BDFF2' : (Math.random() < 0.7 ? '#FFD700' : '#FFE9A8')
          pLife = life * 1.3
          pSize = rand(1.4, 2.2)
          break
        }
        case 'spiral': {
          // 三条螺旋臂，星系感
          const arm = i % 3
          const t = i / count
          theta = t * Math.PI * 4 + arm * (Math.PI * 2 / 3)
          phi = (t - 0.5) * 1.1
          v = speed * (0.35 + t * 0.95)
          pColor = arm === 0 ? color : pick(PALETTE)
          pLife = life * 1.15
          break
        }
        case 'star': {
          // 五角星：沿 10 条边均匀铺点，速度正比于到中心距离
          const u = (i / count) * 10
          const edge = Math.floor(u) % 10
          const f = u - Math.floor(u)
          const a0 = -Math.PI / 2 + edge * Math.PI / 5
          const a1 = -Math.PI / 2 + (edge + 1) * Math.PI / 5
          const r0 = edge % 2 === 0 ? 1 : 0.42
          const r1 = (edge + 1) % 2 === 0 ? 1 : 0.42
          const px = Math.cos(a0) * r0 * (1 - f) + Math.cos(a1) * r1 * f
          const py = Math.sin(a0) * r0 * (1 - f) + Math.sin(a1) * r1 * f
          theta = Math.atan2(py, px)
          phi = rand(-0.1, 0.1)
          v = Math.hypot(px, py) * speed * 1.25
          pColor = Math.random() < 0.75 ? '#FFD700' : '#FFE9A8'
          pSize = rand(1.8, 2.8)
          pLife = life * 1.15
          break
        }
        case 'flower': {
          // 玫瑰线 r = |cos(3θ)|，六瓣金花
          theta = (i / count) * Math.PI * 2
          const r = Math.abs(Math.cos(3 * theta))
          v = speed * (0.28 + r * 0.95)
          phi = rand(-0.22, 0.22)
          pColor = Math.random() < 0.7 ? '#FFC93C' : '#FF4D6D'
          break
        }
        case 'snowflake': {
          // 六角主臂 + 分叉，青白冷色作冷暖对比
          const arm = i % 6
          const t = Math.floor(i / 6) / Math.max(1, Math.ceil(count / 6))
          const branch = i % 3
          theta = arm * Math.PI / 3 + (branch === 0 ? 0 : (branch === 1 ? 0.6 : -0.6))
          v = speed * (0.35 + t * (branch === 0 ? 1.05 : 0.6))
          phi = rand(-0.14, 0.14)
          pColor = Math.random() < 0.6 ? '#7BDFF2' : '#FFFFFF'
          pSize = rand(1.3, 2.2)
          flicker = rand(0.1, 0.3)
          break
        }
        case 'saturn': {
          // 一半成球、一半成倾斜星环，透视感最强
          if (i % 2 === 0) {
            theta = rand(0, Math.PI * 2)
            phi = Math.asin(rand(-1, 1))
            v = speed * 0.72
            pColor = Math.random() < 0.8 ? '#FFD700' : '#FFA502'
          } else {
            theta = (i / count) * Math.PI * 4
            phi = 0.52 + rand(-0.07, 0.07)
            v = speed * 1.2
            pColor = Math.random() < 0.7 ? '#7BDFF2' : '#FFE9A8'
            pSize = rand(1.5, 2.3)
          }
          pLife = life * 1.25
          if (Math.random() < 0.1) splitAt = 0.45
          break
        }
        case 'butterfly': {
          // 蝴蝶曲线，粉金渐变
          const t = (i / count) * Math.PI * 12
          const r = Math.exp(Math.cos(t)) - 2 * Math.cos(4 * t) + Math.pow(Math.sin(t / 12), 5)
          const bx = Math.sin(t) * r
          const by = -Math.cos(t) * r
          theta = Math.atan2(by, bx)
          v = Math.min(1.4, Math.hypot(bx, by) * 0.22) * speed
          phi = rand(-0.18, 0.18)
          pColor = Math.random() < 0.55 ? '#FF8FA3' : '#FFD700'
          pLife = life * 1.1
          break
        }
        case 'crossette':
          // 主粒子在寿命 55% 时四散裂变
          theta = (i / count) * Math.PI * 2
          phi = Math.asin(rand(-0.7, 0.7))
          v = speed * rand(0.85, 1.05)
          pColor = Math.random() < 0.7 ? '#FFD700' : '#FFE9A8'
          pSize = rand(2, 3)
          splitAt = 0.55
          break
        default: // sphere：球面均匀分布
          theta = rand(0, Math.PI * 2)
          phi = Math.asin(rand(-1, 1))
          v = speed * Math.pow(Math.random(), 0.5)
      }

      const d = dir3d(theta, phi, v)
      particles.push(makeParticle({
        bx: x, by: y,
        ox: 0, oy: 0, oz: 0,
        vx: d.vx, vy: d.vy, vz: d.vz,
        life: pLife,
        maxLife: pLife,
        color: pColor,
        size: pSize,
        gravity: pGravity,
        drag,
        flicker,
        splitAt
      }))
    }

    // 爆炸瞬间：白色核心 + 主色光晕 + 扩散冲击波环
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.28
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, (16 + count * 0.12) * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 0.9
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(x, y, 5 * scale + 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1

    if (shockwaves.length < 12) {
      shockwaves.push({
        x, y,
        r: 4,
        maxR: (48 + count * 0.18) * scale,
        life: 22,
        maxLife: 22,
        color
      })
    }
  }

  const burst: FireworksEngine['burst'] = (x, y, type) => {
    spawnBurst(x, y, type ?? pick(TYPES), pick(PALETTE))
  }

  const launch: FireworksEngine['launch'] = (x, y, type) => {
    if (rockets.length > 14) return
    const tx = x ?? rand(width * 0.12, width * 0.88)
    const ty = y ?? rand(height * 0.12, height * 0.58)
    const sx = tx + rand(-width * 0.12, width * 0.12)
    const frames = rand(38, 58)
    const color = pick(PALETTE)

    rockets.push({
      x: sx,
      y: height + 10,
      vx: (tx - sx) / frames,
      vy: (ty - (height + 10)) / frames,
      tx, ty,
      color,
      type: type ?? pick(TYPES),
      life: frames + 12
    })
  }

  const scheduleNext = (now: number) => {
    if (reducedMotion) {
      nextLaunchAt = now + 1e9 // 尊重系统设置，不做常驻自动发射
      return
    }
    if (now < celebrateUntil) {
      nextLaunchAt = now + rand(110, 260)
    } else {
      const base = 3600 - intensity * 2900      // 常态 ~3.6s，最后 10 秒 ~0.7s
      nextLaunchAt = now + rand(base * 0.7, base * 1.35) / scale
    }
  }

  const tick = (now: number) => {
    if (destroyed) return
    raf = requestAnimationFrame(tick)

    if (document.hidden) {
      lastFrame = now
      return
    }

    const dt = Math.min((now - lastFrame) / 16.67, 2.5)
    lastFrame = now

    // 淡出已有像素形成拖影，保持画布透明（不覆盖页面渐变背景）
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)'
    ctx.fillRect(0, 0, width, height)

    ctx.globalCompositeOperation = 'lighter'

    // 深空星点：低亮度缓慢闪烁，构成立体空间的远景层
    const sec = now * 0.001
    ctx.fillStyle = '#FFF6D8'
    for (const s of stars) {
      ctx.globalAlpha = 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase))
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fill()
    }

    // 偶发流星：一条由亮到暗的多段尾迹
    if (!reducedMotion && now > nextMeteorAt && !meteor) {
      meteor = {
        x: rand(width * 0.1, width * 0.9),
        y: rand(-20, height * 0.25),
        vx: rand(3.4, 6.2),
        vy: rand(1.8, 3.4),
        life: rand(42, 68),
        maxLife: 68
      }
      nextMeteorAt = now + rand(7000, 16000)
    }
    if (meteor) {
      meteor.x += meteor.vx * dt
      meteor.y += meteor.vy * dt
      meteor.life -= dt
      ctx.strokeStyle = '#FFF3C4'
      ctx.lineCap = 'round'
      for (let k = 8; k >= 1; k--) {
        ctx.globalAlpha = 0.5 * (1 - k / 9) * Math.min(1, meteor.life / 12)
        ctx.lineWidth = 2.2 * (1 - k / 10)
        ctx.beginPath()
        ctx.moveTo(meteor.x - meteor.vx * k * 1.5, meteor.y - meteor.vy * k * 1.5)
        ctx.lineTo(meteor.x - meteor.vx * (k - 1) * 1.5, meteor.y - meteor.vy * (k - 1) * 1.5)
        ctx.stroke()
      }
      if (meteor.life <= 0 || meteor.y > height + 40 || meteor.x > width + 40) meteor = null
    }

    // 冲击波光环
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i]
      const age = 1 - w.life / w.maxLife
      w.r += (w.maxR - w.r) * 0.12 * dt
      w.life -= dt
      if (w.life <= 0) {
        shockwaves.splice(i, 1)
        continue
      }
      ctx.globalAlpha = 0.38 * (1 - age)
      ctx.strokeStyle = w.color
      ctx.lineWidth = (2.6 - age * 2) * scale + 0.3
      ctx.beginPath()
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2)
      ctx.stroke()
    }

    // 升空火箭 + 洒落火星
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]
      r.x += r.vx * dt
      r.y += r.vy * dt
      r.vy += 0.012 * dt
      r.life -= dt

      ctx.globalAlpha = 0.9
      ctx.strokeStyle = r.color
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(r.x, r.y)
      ctx.lineTo(r.x - r.vx * 2.5, r.y - r.vy * 2.5)
      ctx.stroke()

      if (Math.random() < 0.7 && particles.length < MAX_PARTICLES * 0.85) {
        const tl = rand(10, 22)
        particles.push(makeParticle({
          bx: r.x, by: r.y,
          ox: 0, oy: 0, oz: 0,
          vx: rand(-0.5, 0.5), vy: rand(0.2, 1.1), vz: 0,
          life: tl, maxLife: tl,
          color: Math.random() < 0.5 ? '#FFD700' : '#FFA502',
          size: rand(0.9, 1.6),
          gravity: 0.012,
          drag: 0.97,
          flicker: 0.25
        }))
      }

      if (r.y <= r.ty || r.life <= 0) {
        spawnBurst(r.x, r.y, r.type, r.color)
        rockets.splice(i, 1)
      }
    }

    // 3D 爆炸粒子：更新三维偏移后透视投影到屏幕
    ctx.lineCap = 'round'
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      const damp = Math.pow(p.drag, dt)
      p.vx *= damp
      p.vy *= damp
      p.vz *= damp
      p.vy += p.gravity * dt
      p.ox += p.vx * dt
      p.oy += p.vy * dt
      p.oz += p.vz * dt
      p.life -= dt

      const persp = Math.max(0.45, Math.min(2.2, FOCAL / (FOCAL + p.oz)))
      const sx = p.bx + p.ox * persp
      const sy = p.by + p.oy * persp

      if (p.life <= 0 || sy > height + 60 || sx < -80 || sx > width + 80) {
        particles.splice(i, 1)
        continue
      }

      const t = p.life / p.maxLife
      let alpha = t < 0.25 ? t / 0.25 : 1
      if (p.flicker && Math.random() < p.flicker) alpha *= 0.25
      // 远处更暗、近处更亮，强化景深
      alpha *= 0.6 + 0.4 * Math.min(persp, 1.3)

      ctx.globalAlpha = alpha
      ctx.strokeStyle = p.color
      ctx.lineWidth = p.size * persp
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(sx - p.vx * 1.8 * persp, sy - p.vy * 1.8 * persp)
      ctx.stroke()

      // 二次裂变：以投影后的屏幕位置为新爆心，炸出一小簇短命子粒子
      if (p.splitAt > 0 && !p.splitDone && t <= p.splitAt && particles.length < MAX_PARTICLES - 6) {
        p.splitDone = true
        const kids = Math.round(rand(3, 5) * scale) || 3
        for (let k = 0; k < kids; k++) {
          const a = (k / kids) * Math.PI * 2 + rand(-0.3, 0.3)
          const kv = rand(1.1, 2.3)
          const kl = rand(18, 30)
          particles.push(makeParticle({
            bx: sx, by: sy,
            ox: 0, oy: 0, oz: 0,
            vx: Math.cos(a) * kv,
            vy: Math.sin(a) * kv,
            vz: rand(-0.5, 0.5),
            life: kl, maxLife: kl,
            color: Math.random() < 0.6 ? p.color : '#FFFFFF',
            size: rand(1, 1.8),
            gravity: 0.03,
            drag: 0.96,
            flicker: 0.3
          }))
        }
      }
    }

    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'

    if (now >= nextLaunchAt && particles.length < MAX_PARTICLES * 0.8) {
      launch()
      scheduleNext(now)
    }
  }

  /** 一阵一阵地连放：三波递进，波内错峰，每波共用同一花型 */
  const salvo: FireworksEngine['salvo'] = (x, y, waves = 3) => {
    const centered = x !== undefined && y !== undefined
    const cx = x ?? rand(width * 0.25, width * 0.75)
    const cy = y ?? rand(height * 0.18, height * 0.52)
    const spread = centered ? Math.min(width, height) * 0.3 : width * 0.4

    // 首发即时响应，不让人等：点击处直接绽放，按钮/快捷键则从底部升空
    if (centered) burst(x ?? cx, y ?? cy)
    else launch()

    const total = reducedMotion ? 1 : Math.max(1, Math.min(5, waves))
    for (let w = 0; w < total; w++) {
      const waveType = pick(WAVE_GROUPS[w % WAVE_GROUPS.length])
      const shots = reducedMotion ? 2 : Math.min(2 + w, 4)
      for (let s = 0; s < shots; s++) {
        const delay = w * 340 + s * rand(95, 175)
        later(() => {
          const px = Math.max(width * 0.08, Math.min(width * 0.92, cx + rand(-spread, spread)))
          const py = Math.max(height * 0.08, Math.min(height * 0.62, cy + rand(-spread * 0.6, spread * 0.6)))
          launch(px, py, waveType)
        }, delay)
      }
    }
  }

  const celebrate: FireworksEngine['celebrate'] = (durationMs = 15000) => {
    celebrateUntil = performance.now() + durationMs
    // 立即齐射，先给一记视觉冲击
    const shots = reducedMotion ? 2 : 6
    for (let i = 0; i < shots; i++) {
      later(() => {
        launch(rand(width * 0.15, width * 0.85), rand(height * 0.1, height * 0.5))
      }, i * 160)
    }
    nextLaunchAt = performance.now() + 120
  }

  resize()
  window.addEventListener('resize', resize)
  scheduleNext(performance.now())
  nextMeteorAt = performance.now() + rand(3000, 8000)
  raf = requestAnimationFrame(tick)

  return {
    launch,
    burst,
    salvo,
    celebrate,
    setIntensity: (level: number) => { intensity = Math.max(0, Math.min(1, level)) },
    destroy: () => {
      destroyed = true
      cancelAnimationFrame(raf)
      for (const t of timers) clearTimeout(t)
      timers.length = 0
      window.removeEventListener('resize', resize)
      particles.length = 0
      rockets.length = 0
      stars.length = 0
      shockwaves.length = 0
      meteor = null
      ctx.clearRect(0, 0, width, height)
    }
  }
}
