/**
 * 背景音乐：项目内多曲目播放列表 + Web Audio 合成小曲兜底
 *
 * - 本地新年配乐存放在 public/audio/，随站点一起部署
 * - preload=none 不影响首屏；浏览器要求用户手势，因此只在点击按钮后创建 / 恢复音频
 * - 合成兜底：五声音阶旋律 + 三角波钟琴式包络 + 高八度轻泛音，无音频文件、无版权依赖
 */

export interface BgmEngine {
  /** 切换播放状态，返回切换后是否正在播放 */
  toggle: () => Promise<boolean>
  isPlaying: () => boolean
  destroy: () => void
}

export interface Track {
  title: string
  url: string
  group: 'reunion' | 'countdown' | 'dance' | 'classics'
}

/** 播放列表：新增曲目时把 mp3 放进 public/audio/ 并在此追加一项即可 */
export const TRACKS: Track[] = [
  { title: '灯火迎春', url: '/audio/lantern-parade.mp3', group: 'reunion' },
  { title: '团圆灯下', url: '/audio/reunion-lights.mp3', group: 'reunion' },
  { title: '第 1 号吉姆诺佩迪', url: '/audio/gymnopedie-no-1.mp3', group: 'reunion' },
  { title: '零点烟花', url: '/audio/midnight-fireworks.mp3', group: 'countdown' },
  { title: '友谊地久天长（海军军乐团版）', url: '/audio/auld-lang-syne-us-navy-band.mp3', group: 'countdown' },
  { title: '霓虹跨年', url: '/audio/neon-new-year.mp3', group: 'dance' },
  { title: '零点以后', url: '/audio/after-midnight.mp3', group: 'dance' },
  { title: 'Tiger Rag（1918 爵士版）', url: '/audio/tiger-rag-1918.mp3', group: 'dance' },
  { title: '友谊地久天长（1901 器乐版）', url: '/audio/auld-lang-syne-1901.mp3', group: 'classics' },
  { title: '送别（钢琴版）', url: '/audio/songbie-piano.mp3', group: 'classics' }
]

export const BGM_URL = TRACKS[0].url
export const SYNTH_BGM_TITLE = '新年小曲'

// C 大调五声音阶（宫商角徵羽）跨一个八度
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]
// -1 表示休止，32 步一循环（约 13.4 秒）
const MELODY = [
  0, 2, 4, 3, 2, 0, 1, -1,
  2, 4, 5, 4, 3, 2, 0, -1,
  4, 5, 7, 5, 4, 3, 2, -1,
  1, 2, 3, 2, 0, -1, -1, -1
]

/** 音频文件播放：懒加载、渐入渐出、循环、失败可感知 */
export function createFileBgm(url = BGM_URL, onError?: (reason: string) => void): BgmEngine {
  let audio: HTMLAudioElement | null = null
  let fadeTimer: number | null = null
  let playing = false
  let failed = false

  const clearFade = () => {
    if (fadeTimer !== null) {
      clearInterval(fadeTimer)
      fadeTimer = null
    }
  }

  const fadeTo = (target: number, done?: () => void) => {
    if (!audio) return
    clearFade()
    const delta = target - audio.volume
    const steps = 24
    let i = 0
    fadeTimer = window.setInterval(() => {
      i++
      if (audio) audio.volume = Math.max(0, Math.min(1, audio.volume + delta / steps))
      if (i >= steps) {
        clearFade()
        done?.()
      }
    }, 40)
  }

  const ensure = () => {
    if (audio) return audio
    audio = new Audio()
    audio.src = url
    audio.loop = true
    audio.preload = 'none'
    audio.volume = 0
    audio.addEventListener('error', () => {
      failed = true
      playing = false
      onError?.('背景音乐加载失败')
    })
    return audio
  }

  return {
    toggle: async () => {
      if (playing) {
        playing = false
        fadeTo(0, () => audio?.pause())
        return false
      }
      if (failed) return false
      const el = ensure()
      try {
        await el.play()
        playing = true
        fadeTo(0.6)
        return true
      } catch {
        failed = true
        onError?.('浏览器阻止了音乐播放')
        return false
      }
    },
    isPlaying: () => playing,
    destroy: () => {
      clearFade()
      playing = false
      if (audio) {
        audio.pause()
        audio.removeAttribute('src')
        audio.load()
        audio = null
      }
    }
  }
}

/** Web Audio 合成小曲（无音频文件、无版权依赖） */
export function createBgm(): BgmEngine {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let timer: number | null = null
  let step = 0
  let playing = false

  const playNote = (freq: number, dur: number) => {
    if (!ctx || !master) return
    const now = ctx.currentTime

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(master)
    osc.start(now)
    osc.stop(now + dur + 0.05)

    const overtone = ctx.createOscillator()
    const og = ctx.createGain()
    overtone.type = 'sine'
    overtone.frequency.value = freq * 2
    og.gain.setValueAtTime(0.0001, now)
    og.gain.exponentialRampToValueAtTime(0.025, now + 0.04)
    og.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.7)
    overtone.connect(og)
    og.connect(master)
    overtone.start(now)
    overtone.stop(now + dur + 0.05)
  }

  const tick = () => {
    if (!playing) return
    const idx = MELODY[step % MELODY.length]
    if (idx >= 0) playNote(SCALE[idx], 0.85)
    step++
    timer = window.setTimeout(tick, 420)
  }

  const start = async () => {
    try {
      if (!ctx) {
        const AC = window.AudioContext || (window as any).webkitAudioContext
        if (!AC) return false
        ctx = new AC()
        master = ctx.createGain()
        master.gain.value = 0.5
        master.connect(ctx.destination)
      }
      await ctx.resume()
      playing = true
      tick()
      return true
    } catch {
      return false
    }
  }

  const stop = () => {
    playing = false
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
    if (ctx) ctx.suspend()
  }

  return {
    toggle: async () => {
      if (playing) {
        stop()
        return false
      }
      return await start()
    },
    isPlaying: () => playing,
    destroy: () => {
      stop()
      if (ctx) ctx.close()
      ctx = null
      master = null
    }
  }
}

export interface AutoBgmOptions {
  /** 访问 ?bgm=synth 时强制使用合成小曲 */
  forceSynth?: boolean
  /** 音源切换时回调，参数为当前音源名称 */
  onSource?: (title: string, reason?: string) => void
}

export interface PlaylistEngine extends BgmEngine {
  /** 切到下一首并立即播放 */
  next: () => Promise<boolean>
  /** 选择指定序号并立即播放 */
  select: (index: number) => Promise<boolean>
  /** 当前音源名称 */
  current: () => string
  /** 当前曲目序号 */
  currentIndex: () => number
}

/**
 * 自动控制器：按 TRACKS 播放本地音频，支持切歌；单首失败时无缝切到合成小曲。
 * 对外仍兼容 BgmEngine 接口，app.vue 无需关心内部切换。
 */
export function createAutoBgm(options: AutoBgmOptions = {}): PlaylistEngine {
  let synth: BgmEngine | null = null
  let file: BgmEngine | null = null
  let active: BgmEngine | null = null
  let switched = false
  let index = 0
  let title = TRACKS[0].title

  const getSynth = () => {
    if (!synth) synth = createBgm()
    return synth
  }

  const fallback = (reason: string) => {
    if (switched) return
    switched = true
    file?.destroy()
    file = null
    active = getSynth()
    title = SYNTH_BGM_TITLE
    options.onSource?.(SYNTH_BGM_TITLE, reason)
  }

  const useTrack = (i: number) => {
    index = i
    file?.destroy()
    file = createFileBgm(TRACKS[index].url, fallback)
    active = file
    title = TRACKS[index].title
    options.onSource?.(title)
  }

  const startSynth = async () => {
    const s = getSynth()
    active = s
    return await s.toggle()
  }

  const switchTrack = async (i: number) => {
    // 切歌会重新回到文件播放列表，可从合成兜底状态恢复
    switched = false
    synth?.destroy()
    synth = null
    useTrack(i)
    const ok = await file!.toggle()
    if (!ok) {
      fallback('背景音乐不可用')
      return await startSynth()
    }
    return ok
  }

  if (options.forceSynth) {
    active = getSynth()
    title = SYNTH_BGM_TITLE
    options.onSource?.(SYNTH_BGM_TITLE)
  } else {
    useTrack(0)
  }

  return {
    toggle: async () => {
      const target = active
      if (!target) return false
      const wasPlaying = target.isPlaying()
      let ok = await target.toggle()
      // 只在启动失败时播放备用曲目，也覆盖 error 事件已切换音源的情况。
      if (!ok && !wasPlaying && (target === file || (target !== synth && active === synth))) {
        if (!switched) fallback('背景音乐不可用')
        ok = await startSynth()
      }
      return ok
    },
    next: () => switchTrack((index + 1) % TRACKS.length),
    select: (i: number) => switchTrack(Math.max(0, Math.min(TRACKS.length - 1, i))),
    current: () => title,
    currentIndex: () => index,
    isPlaying: () => !!active?.isPlaying(),
    destroy: () => {
      file?.destroy()
      synth?.destroy()
      file = null
      synth = null
      active = null
    }
  }
}
