<template>
  <div class="countdown-container">
    <!-- 新年主题装饰：背景年份水印与两侧宫灯 -->
    <div class="year-watermark" aria-hidden="true">2027</div>
    <div class="lantern lantern-left" aria-hidden="true"><span class="lantern-tassel"></span></div>
    <div class="lantern lantern-right" aria-hidden="true"><span class="lantern-tassel"></span></div>

    <div class="content">
      <h1 v-if="!isNewYear" class="title">2027 云端跨年 · 一起倒数</h1>
      <p v-if="!isNewYear" class="subtitle">岁岁常欢愉 · 年年皆胜意</p>
      <div v-if="!isNewYear" class="subtitle-divider" aria-hidden="true"></div>

      <div v-if="!isNewYear" class="countdown">
        <div class="time-block">
          <div class="time-value">{{ days }}</div>
          <div class="time-label">天</div>
        </div>
        <div class="separator">:</div>
        <div class="time-block">
          <div class="time-value">{{ hours }}</div>
          <div class="time-label">时</div>
        </div>
        <div class="separator">:</div>
        <div class="time-block">
          <div class="time-value">{{ minutes }}</div>
          <div class="time-label">分</div>
        </div>
        <div class="separator">:</div>
        <div class="time-block">
          <div class="time-value">{{ seconds }}</div>
          <div class="time-label">秒</div>
        </div>
      </div>

      <div v-if="isNewYear" class="celebration">
        <h2 class="celebration-text">🎉 新年快乐 🎉</h2>
        <p class="celebration-subtitle">Happy New Year 2027!</p>
      </div>

    </div>

    <!-- 弹幕祝福按钮 -->
    <button v-if="danmuEnabled && !isImmersiveMode" class="blessing-toggle-btn" @click="toggleBlessingForm">
      {{ showBlessingForm ? '✕' : '💬 发送祝福' }}
    </button>

    <!-- 历史祝福按钮 -->
    <button v-if="danmuEnabled && !isImmersiveMode" class="history-toggle-btn" @click="toggleHistoryPanel">
      {{ showHistoryPanel ? '✕' : '📜 历史祝福' }}
    </button>

    <!-- 沉浸式模式按钮：沉浸态下唯一保留的按钮 -->
    <button class="immersive-toggle-btn" @click="toggleImmersiveMode">
      {{ isImmersiveMode ? '✕ 退出沉浸' : '🎬 沉浸模式' }}
    </button>

    <!-- 手动放烟花按钮 -->
    <button v-if="!isImmersiveMode" class="firework-toggle-btn" @click="launchFirework">
      🎆 放烟花
    </button>

    <!-- 祝福输入表单 -->
    <div class="blessing-form" v-if="showBlessingForm">
      <input
        v-model="nicknameInput"
        type="text"
        placeholder="输入你的昵称（默认 AI宠物梦之家）"
        maxlength="20"
        class="blessing-input nickname-input"
      />
      <input
        v-model="blessingInput"
        type="text"
        placeholder="输入你的新年祝福..."
        maxlength="50"
        @keyup.enter="addBlessing"
        class="blessing-input"
      />
      <button @click="addBlessing" class="blessing-submit-btn">发送</button>
    </div>

    <!-- 历史祝福面板 -->
    <div class="history-panel" v-if="showHistoryPanel">
      <div class="history-header">
        <h3>历史祝福</h3>
      </div>
      <div class="history-content" ref="historyContent" @scroll="handleHistoryScroll">
        <div v-if="loadingHistory" class="loading-indicator">加载中...</div>
        <div
          v-for="item in historyList"
          :key="item.id"
          class="history-item"
        >
          <div class="history-item-header">
            <span class="history-nickname">
              <span class="history-color-dot" :style="{ background: item.color }"></span>{{ item.nickname }}
            </span>
            <span class="history-time">{{ formatTime(item.created_at) }}</span>
          </div>
          <div class="history-text">{{ item.text }}</div>
        </div>
        <div v-if="!hasMoreHistory && historyList.length > 0" class="no-more-indicator">
          没有更多了
        </div>
        <div v-if="historyList.length === 0 && !loadingHistory" class="empty-indicator">
          暂无祝福记录
        </div>
      </div>
    </div>

    <!-- 弹幕容器 -->
    <div v-if="danmuEnabled && !isImmersiveMode" class="blessings-container">
      <div
        v-for="blessing in blessings"
        :key="blessing.id"
        class="blessing-item"
        :style="{
          top: blessing.top + '%',
          animationDuration: blessing.duration + 's',
          color: blessing.color,
          textShadow: `0 0 10px ${blessing.color}, 0 0 20px ${blessing.color}`
        }"
      >
        <span v-if="blessing.nickname" class="blessing-nickname">{{ blessing.nickname }}：</span>{{ blessing.text }}
      </div>
    </div>

    <!-- Canvas 烟花层：常驻氛围 + 点击互动 + 零点齐射 -->
    <canvas ref="fireworksCanvas" class="fireworks-canvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { createFireworks, type FireworksEngine } from './utils/fireworks'

const days = ref('00')
const hours = ref('00')
const minutes = ref('00')
const seconds = ref('00')
const isNewYear = ref(false)
const isTestMode = ref(false)
let testInterval: ReturnType<typeof setTimeout> | null = null

// Canvas 烟花引擎
const fireworksCanvas = ref<HTMLCanvasElement | null>(null)
let fireworks: FireworksEngine | null = null

const launchFirework = () => {
  fireworks?.salvo()
}

// 点击页面空白处即时绽放并分波连放一阵；交互控件区域不触发
const onStagePointerDown = (event: PointerEvent) => {
  const target = event.target as HTMLElement | null
  if (!target) return
  if (target.closest('button, input, .blessing-form, .history-panel')) return
  fireworks?.salvo(event.clientX, event.clientY)
}

// 进入新年（含测试模式 T）时零点齐射
watch(isNewYear, (value) => {
  if (value) fireworks?.celebrate()
})

// 弹幕相关状态
interface Blessing {
  id: number
  text: string
  top: number
  duration: number
  color: string
  nickname?: string
}

interface BlessingResponse {
  success: boolean
  data?: {
    id: number
    text: string
    color: string
  }
  error?: string
}

const blessings = ref<Blessing[]>([])
const blessingInput = ref('')
const nicknameInput = ref('')
const showBlessingForm = ref(false)
const danmuEnabled = ref(true) // 弹幕开关状态
let autoPlayInterval: ReturnType<typeof setInterval> | null = null

// 本地存储的昵称key
const NICKNAME_STORAGE_KEY = 'user_nickname'
// 默认署名：用户未填写昵称时使用
const DEFAULT_NICKNAME = 'AI宠物梦之家'

// 历史祝福相关状态
interface HistoryItem {
  id: number
  text: string
  color: string
  nickname: string
  created_at: string
}

const showHistoryPanel = ref(false)
const historyList = ref<HistoryItem[]>([])
const currentPage = ref(1)
const hasMoreHistory = ref(true)
const loadingHistory = ref(false)
const historyContent = ref<HTMLElement | null>(null)
const lastUpdateTime = ref<string>('')
let historyPollingInterval: ReturnType<typeof setInterval> | null = null

// 沉浸式模式状态
const isImmersiveMode = ref(false)

const updateCountdown = () => {
  if (isTestMode.value) return

  const now = new Date()
  // 统一以北京时间（UTC+8）2027-01-01 00:00 为零点，全球访问者同步倒数
  const newYear = new Date('2027-01-01T00:00:00+08:00')
  const diff = newYear.getTime() - now.getTime()

  if (diff <= 0) {
    isNewYear.value = true
    days.value = '00'
    hours.value = '00'
    minutes.value = '00'
    seconds.value = '00'
    return
  }

  const d = Math.floor(diff / (1000 * 60 * 60 * 24))
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const s = Math.floor((diff % (1000 * 60)) / 1000)

  days.value = String(d).padStart(2, '0')
  hours.value = String(h).padStart(2, '0')
  minutes.value = String(m).padStart(2, '0')
  seconds.value = String(s).padStart(2, '0')

  // 最后 10 秒烟花逐渐加密，零点前把气氛推到顶点
  fireworks?.setIntensity(diff <= 10000 ? 1 - diff / 10000 : 0)
}

const testEnd = () => {
  isTestMode.value = true
  isNewYear.value = false
  days.value = '00'
  hours.value = '00'
  minutes.value = '00'
  seconds.value = '10'

  if (testInterval) {
    clearInterval(testInterval)
  }

  let remainingSeconds = 10
  testInterval = setInterval(() => {
    remainingSeconds--
    seconds.value = String(remainingSeconds).padStart(2, '0')

    if (remainingSeconds <= 0) {
      if (testInterval) {
        clearInterval(testInterval)
      }
      isNewYear.value = true
      isTestMode.value = false
    }
  }, 1000)
}

// 弹幕颜色数组：鎏金中国红暖色系（留一抹青蓝作点缀）
const blessingColors = [
  '#FFD700', '#FFE9A8', '#FF8FA3', '#FFA502',
  '#FF6B35', '#F9E4B7', '#FFC93C', '#7BDFF2'
]

// 显示弹幕的辅助函数
const showBlessing = (data: { id: number, text: string, color: string, nickname?: string }) => {
  // 扩大弹幕出现的垂直范围，分布更均匀
  const top = Math.random() * 80 + 10 // 10%-90% 的位置

  const blessing: Blessing = {
    id: data.id,
    text: data.text,
    top: top,
    duration: Math.random() * 3 + 8, // 8-11秒，稍微快一点
    color: data.color,
    nickname: data.nickname
  }

  blessings.value.push(blessing)

  setTimeout(() => {
    const index = blessings.value.findIndex(b => b.id === blessing.id)
    if (index > -1) {
      blessings.value.splice(index, 1)
    }
  }, blessing.duration * 1000)
}

// 添加弹幕
const addBlessing = async () => {
  // 验证祝福内容
  if (!blessingInput.value.trim()) {
    alert('请输入祝福内容')
    return
  }

  // 昵称默认使用「AI宠物梦之家」，用户填写了则按用户输入
  const nickname = nicknameInput.value.trim() || DEFAULT_NICKNAME

  // 只保存用户主动填写的昵称
  if (import.meta.client && nicknameInput.value.trim()) {
    localStorage.setItem(NICKNAME_STORAGE_KEY, nicknameInput.value.trim())
  }

  const color = blessingColors[Math.floor(Math.random() * blessingColors.length)]

  try {
    const response: any = await $fetch('/api/blessings', {
      method: 'POST',
      body: {
        text: blessingInput.value,
        color: color,
        nickname: nickname
      }
    })

    if (response.success && response.data) {
      showBlessing({
        id: response.data.id,
        text: response.data.text,
        color: response.data.color,
        nickname: response.data.nickname
      })

      // 实时更新历史列表：如果历史面板已打开，将新祝福添加到列表顶部
      if (showHistoryPanel.value) {
        const newHistoryItem: HistoryItem = {
          id: response.data.id,
          text: response.data.text,
          color: response.data.color,
          nickname: response.data.nickname,
          created_at: new Date().toISOString()
        }
        historyList.value.unshift(newHistoryItem)
      }

      blessingInput.value = ''
      // 祝福发送成功，放一发烟花作为反馈
      fireworks?.launch()
    }
  } catch (error) {
    console.error('发送祝福失败:', error)
  }
}

// 切换祝福表单显示
const toggleBlessingForm = () => {
  showBlessingForm.value = !showBlessingForm.value
}

// 切换历史祝福面板
const toggleHistoryPanel = async () => {
  showHistoryPanel.value = !showHistoryPanel.value
  if (showHistoryPanel.value) {
    if (historyList.value.length === 0) {
      await loadHistoryList()
    }
    // 开启轮询
    startHistoryPolling()
  } else {
    // 关闭轮询
    stopHistoryPolling()
  }
}

// 加载历史祝福列表
const loadHistoryList = async (page = 1) => {
  if (loadingHistory.value) return

  loadingHistory.value = true
  try {
    const response: any = await $fetch(`/api/blessings/history?page=${page}&limit=20`)
    if (response.success && response.data) {
      if (page === 1) {
        historyList.value = response.data.items
        // 记录最新的时间戳
        if (response.data.items.length > 0) {
          lastUpdateTime.value = response.data.items[0].created_at
        }
      } else {
        historyList.value = [...historyList.value, ...response.data.items]
      }
      hasMoreHistory.value = response.data.hasMore
      currentPage.value = page
    }
  } catch (error) {
    console.error('加载历史祝福失败:', error)
  } finally {
    loadingHistory.value = false
  }
}

// 处理历史面板滚动事件（向上滚动加载更多）
const handleHistoryScroll = async (event: Event) => {
  const target = event.target as HTMLElement
  // 当滚动到顶部时加载更多
  if (target.scrollTop === 0 && hasMoreHistory.value && !loadingHistory.value) {
    const oldScrollHeight = target.scrollHeight
    await loadHistoryList(currentPage.value + 1)
    // 保持滚动位置
    await nextTick()
    target.scrollTop = target.scrollHeight - oldScrollHeight
  }
}

// 格式化时间
const formatTime = (dateString: string) => {
  // D1 的 CURRENT_TIMESTAMP 返回 UTC 时间且无时区后缀，需显式按 UTC 解析
  const normalized = /(?:Z|[+-]\d{2}:?\d{2})$/.test(dateString)
    ? dateString
    : dateString.replace(' ', 'T') + 'Z'
  const date = new Date(normalized)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  // 小于1分钟
  if (diff < 60000) {
    return '刚刚'
  }
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }
  // 小于1天
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }
  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }
  // 超过7天显示具体日期
  return `${date.getMonth() + 1}-${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 轮询获取最新祝福
const pollLatestBlessings = async () => {
  try {
    const url = lastUpdateTime.value
      ? `/api/blessings/latest?since=${encodeURIComponent(lastUpdateTime.value)}`
      : '/api/blessings/latest'

    const response: any = await $fetch(url)
    if (response.success && response.data && response.data.items.length > 0) {
      // 将新祝福添加到列表顶部
      const newItems = response.data.items.reverse() // 反转顺序，最新的在最前
      historyList.value = [...newItems, ...historyList.value]

      // 更新最后更新时间
      lastUpdateTime.value = response.data.items[0].created_at
    }
  } catch (error) {
    console.error('轮询最新祝福失败:', error)
  }
}

// 启动历史祝福轮询
const startHistoryPolling = () => {
  if (historyPollingInterval) return

  // 每3秒轮询一次
  historyPollingInterval = setInterval(() => {
    pollLatestBlessings()
  }, 3000)
}

// 停止历史祝福轮询
const stopHistoryPolling = () => {
  if (historyPollingInterval) {
    clearInterval(historyPollingInterval)
    historyPollingInterval = null
  }
}

// 自动播放随机弹幕
const autoPlayBlessings = async () => {
  try {
    // 每次获取2-3条弹幕
    const limit = Math.floor(Math.random() * 2) + 2 // 2或3条
    const response = await $fetch(`/api/blessings/random?limit=${limit}`) as BlessingResponse & { data: Array<{ id: number, text: string, color: string, nickname?: string }> }
    if (response.success && response.data && response.data.length > 0) {
      // 随机延迟显示每条弹幕，避免同时出现
      response.data.forEach((blessing, index) => {
        setTimeout(() => {
          showBlessing({
            id: blessing.id + Date.now() + index, // 确保ID唯一
            text: blessing.text,
            color: blessing.color,
            nickname: blessing.nickname
          })
        }, index * 500) // 每条间隔0.5秒
      })
    }
  } catch (error) {
    console.error('自动播放祝福失败:', error)
  }
}

// 启动自动播放
const startAutoPlay = () => {
  if (autoPlayInterval) return

  // 立即播放一批
  autoPlayBlessings()

  // 每1秒播放一批弹幕（每批2-3条）
  const playNext = () => {
    autoPlayBlessings()
    autoPlayInterval = setTimeout(playNext, 1000) // 1秒
  }

  autoPlayInterval = setTimeout(playNext, 1000)
}

// 停止自动播放
const stopAutoPlay = () => {
  if (autoPlayInterval) {
    clearTimeout(autoPlayInterval)
    autoPlayInterval = null
  }
}

// 切换弹幕模式
const toggleDanmuMode = () => {
  danmuEnabled.value = !danmuEnabled.value

  if (danmuEnabled.value) {
    // 开启弹幕
    startAutoPlay()
  } else {
    // 关闭弹幕
    stopAutoPlay()
    // 停止历史轮询
    stopHistoryPolling()
    // 清空当前显示的弹幕
    blessings.value = []
    // 关闭表单和历史面板
    showBlessingForm.value = false
    showHistoryPanel.value = false
  }
}

// 切换沉浸式模式
const toggleImmersiveMode = () => {
  isImmersiveMode.value = !isImmersiveMode.value

  if (isImmersiveMode.value) {
    // 进入沉浸式模式时，隐藏所有按钮和面板
    showBlessingForm.value = false
    showHistoryPanel.value = false
  }
}

const handleKeyPress = (event: KeyboardEvent) => {
  // 输入祝福时不要误触发快捷键
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, [contenteditable="true"]')) return

  const key = event.key.toLowerCase()
  if (key === 't') {
    testEnd()
  }
  if (key === 'm') {
    toggleImmersiveMode()
  }
  if (key === 'f') {
    launchFirework()
  }
}

let countdownInterval: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  // 初始化烟花引擎（放在倒计时之前，保证后续 watch 能拿到实例）
  if (fireworksCanvas.value) {
    fireworks = createFireworks(fireworksCanvas.value)
  }

  updateCountdown()
  countdownInterval = setInterval(updateCountdown, 1000)
  window.addEventListener('keydown', handleKeyPress)
  window.addEventListener('pointerdown', onStagePointerDown)

  // 零点之后才打开页面时，watch 不会触发，这里补一次齐射
  if (isNewYear.value) {
    fireworks?.celebrate()
  }

  // 从本地存储加载昵称
  if (import.meta.client) {
    const savedNickname = localStorage.getItem(NICKNAME_STORAGE_KEY)
    if (savedNickname) {
      nicknameInput.value = savedNickname
    }
  }

  // 启动弹幕自动播放
  startAutoPlay()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  window.removeEventListener('pointerdown', onStagePointerDown)
  if (testInterval) {
    clearInterval(testInterval)
  }
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }

  // 释放烟花引擎（rAF、resize 监听、粒子数组）
  fireworks?.destroy()
  fireworks = null

  // 停止弹幕自动播放
  stopAutoPlay()
  // 停止历史祝福轮询
  stopHistoryPolling()
})
</script>

<style scoped>
.countdown-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 鎏金中国红：顶部金光 + 两侧红晕 + 深酒红底 */
  background:
    radial-gradient(ellipse 80% 55% at 50% -5%, rgba(255, 215, 0, 0.20) 0%, transparent 70%),
    radial-gradient(ellipse 50% 60% at 12% 90%, rgba(198, 22, 29, 0.45) 0%, transparent 70%),
    radial-gradient(ellipse 50% 60% at 88% 85%, rgba(122, 18, 36, 0.55) 0%, transparent 70%),
    linear-gradient(160deg, #2B0A12 0%, #6B0F24 48%, #330813 100%);
  position: fixed;
  top: 0;
  left: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.countdown-container::before {
  content: '';
  position: absolute;
  top: -45%;
  left: 50%;
  width: 130vw;
  height: 130vw;
  transform: translateX(-50%);
  background: radial-gradient(circle, rgba(255, 215, 0, 0.10) 0%, transparent 62%);
  pointer-events: none;
  animation: halo-breathe 9s ease-in-out infinite;
}

.countdown-container::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 30%;
  background: linear-gradient(0deg, rgba(255, 215, 0, 0.07) 0%, transparent 100%);
  pointer-events: none;
}

/* 背景年份水印 */
.year-watermark {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: min(40vw, 560px);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.05em;
  color: rgba(255, 215, 0, 0.05);
  z-index: 1;
  pointer-events: none;
  user-select: none;
}

/* 两侧宫灯 */
.lantern {
  position: fixed;
  top: 62px;
  width: 54px;
  height: 72px;
  border-radius: 50% / 40%;
  background: linear-gradient(90deg, #7A0E1C 0%, #E63946 42%, #C8161D 68%, #7A0E1C 100%);
  border: 2px solid rgba(255, 215, 0, 0.8);
  box-shadow: 0 0 34px rgba(230, 57, 70, 0.5), inset 0 0 20px rgba(255, 215, 0, 0.28);
  z-index: 4;
  pointer-events: none;
  transform-origin: 50% -62px;
  animation: lantern-sway 4.6s ease-in-out infinite;
}

.lantern::before {
  content: '';
  position: absolute;
  top: -64px;
  left: 50%;
  width: 2px;
  height: 60px;
  background: linear-gradient(180deg, rgba(255, 215, 0, 0.9), rgba(255, 215, 0, 0.25));
}

.lantern::after {
  content: '';
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 28px;
  height: 8px;
  border-radius: 3px;
  background: linear-gradient(90deg, #D4AF37, #FFE9A8, #D4AF37);
}

.lantern-tassel {
  position: absolute;
  bottom: -38px;
  left: 50%;
  transform: translateX(-50%);
  width: 3px;
  height: 34px;
  border-radius: 2px;
  background: linear-gradient(180deg, #FFD700, rgba(255, 215, 0, 0.15));
}

.lantern-left { left: 7%; }
.lantern-right { right: 7%; animation-delay: -2.3s; }

@keyframes lantern-sway {
  0%, 100% { transform: rotate(-4deg); }
  50% { transform: rotate(4deg); }
}

@keyframes halo-breathe {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.content {
  text-align: center;
  z-index: 100;
  padding: 2rem;
  position: relative;
}

.title {
  font-size: 3rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  margin-bottom: 0.8rem;
  background: linear-gradient(180deg, #FFF6D8 0%, #FFD700 48%, #D4AF37 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 2px 14px rgba(255, 180, 50, 0.45));
  animation: fadeInDown 1s ease-out;
}

.subtitle {
  font-size: 1.05rem;
  color: rgba(255, 233, 168, 0.78);
  letter-spacing: 0.42em;
  text-indent: 0.42em;
  margin: 0;
}

.subtitle-divider {
  width: 200px;
  height: 1px;
  margin: 1.3rem auto 2.6rem;
  background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.75), transparent);
  position: relative;
}

.subtitle-divider::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 7px;
  height: 7px;
  transform: translate(-50%, -50%) rotate(45deg);
  background: #FFD700;
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.9);
}

.countdown {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
}

.time-block {
  background: linear-gradient(160deg, rgba(122, 18, 36, 0.72), rgba(43, 10, 18, 0.82));
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 215, 0, 0.38);
  border-radius: 16px;
  padding: 2rem 1.5rem;
  min-width: 120px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 215, 0, 0.18);
  animation: scaleIn 0.5s ease-out;
}

.time-value {
  font-size: 4rem;
  font-weight: bold;
  color: #FFE9A8;
  text-shadow: 0 0 22px rgba(255, 215, 0, 0.45);
  line-height: 1;
  margin-bottom: 0.5rem;
}

.time-label {
  font-size: 1rem;
  color: rgba(255, 233, 168, 0.72);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.separator {
  font-size: 3rem;
  color: #FFD700;
  font-weight: bold;
  margin: 0 0.5rem;
  text-shadow: 0 0 18px rgba(255, 215, 0, 0.55);
}

.celebration {
  margin-top: 3rem;
  animation: bounceIn 1s ease-out;
}

.celebration-text {
  font-size: 6rem;
  color: #ffd700;
  text-shadow: 0 0 30px rgba(255, 215, 0, 0.85), 0 0 70px rgba(255, 140, 0, 0.5);
  animation: pulse 1.5s infinite;
  margin-bottom: 1rem;
  font-weight: bold;
}

.celebration-subtitle {
  font-size: 3rem;
  color: #FFE9A8;
  text-shadow: 0 0 24px rgba(255, 215, 0, 0.6);
  animation: fadeInUp 1s ease-out;
  margin-top: 0.5rem;
}

.test-btn {
  margin-top: 2rem;
  padding: 1rem 2rem;
  font-size: 1rem;
  background: rgba(198, 22, 29, 0.42);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFE9A8;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
  letter-spacing: 1px;
}

.test-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.test-btn:active {
  transform: translateY(0);
}

/* Canvas 烟花层：透明、不拦截点击、位于文字与弹幕之下 */
.fireworks-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
}

/* 手动放烟花按钮 */
.firework-toggle-btn {
  position: fixed;
  top: 2rem;
  left: 2rem;
  padding: 1rem 2rem;
  background: rgba(198, 22, 29, 0.42);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFE9A8;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.firework-toggle-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 弹幕容器 */
.blessings-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 50;
  overflow: hidden;
}

/* 弹幕项 */
.blessing-item {
  position: absolute;
  left: 100%;
  white-space: nowrap;
  font-size: 1.5rem;
  font-weight: 600;
  animation: slideLeft linear;
  padding: 0.5rem 1rem;
  background: rgba(43, 10, 18, 0.6);
  backdrop-filter: blur(5px);
  border: 1px solid rgba(255, 215, 0, 0.28);
  border-radius: 20px;
  box-shadow: 0 2px 14px rgba(0, 0, 0, 0.25);
  letter-spacing: 1px;
}

.blessing-nickname {
  opacity: 0.75;
  font-size: 0.75em;
  font-weight: 400;
}

@keyframes slideLeft {
  from {
    left: 100%;
  }
  to {
    left: -100%;
  }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes bounceIn {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 弹幕祝福按钮 */
.blessing-toggle-btn {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  padding: 1rem 2rem;
  background: rgba(198, 22, 29, 0.42);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFE9A8;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.blessing-toggle-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 历史祝福按钮 */
.history-toggle-btn {
  position: fixed;
  bottom: 2rem;
  left: 2rem;
  padding: 1rem 2rem;
  background: rgba(198, 22, 29, 0.42);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFE9A8;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.history-toggle-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 沉浸式模式按钮 */
.immersive-toggle-btn {
  position: fixed;
  top: 2rem;
  right: 2rem;
  padding: 1rem 2rem;
  background: rgba(198, 22, 29, 0.42);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFE9A8;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.immersive-toggle-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 祝福输入表单 */
.blessing-form {
  position: fixed;
  bottom: 6rem;
  right: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  z-index: 1000;
  animation: slideInUp 0.3s ease-out;
}

.blessing-input {
  padding: 0.8rem 1.2rem;
  background: rgba(255, 246, 229, 0.95);
  backdrop-filter: blur(10px);
  border: 2px solid rgba(212, 175, 55, 0.75);
  border-radius: 25px;
  font-size: 1rem;
  color: #4A0E1E;
  width: 300px;
  outline: none;
  transition: all 0.3s ease;
}

.blessing-input:focus {
  background: #FFF6E5;
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.55);
}

.blessing-input::placeholder {
  color: rgba(122, 14, 28, 0.5);
}

.blessing-submit-btn {
  padding: 0.8rem 1.5rem;
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  border: 2px solid #FFD700;
  border-radius: 25px;
  color: #FFE9A8;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.blessing-submit-btn:hover {
  background: linear-gradient(135deg, #E63946, #A8121F);
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

@media (max-width: 768px) {
  .title {
    font-size: 1.5rem;
    margin-bottom: 0.8rem;
  }

  /* 手机端缩小宫灯并下移，避开顶部按钮 */
  .lantern {
    width: 36px;
    height: 50px;
    top: 62px;
    border-width: 1.5px;
  }

  .lantern::before {
    top: -60px;
    height: 56px;
  }

  .lantern::after {
    width: 20px;
    height: 6px;
  }

  .lantern-tassel {
    bottom: -28px;
    height: 24px;
  }

  .lantern-left { left: 5%; }
  .lantern-right { right: 5%; }

  .subtitle {
    font-size: 0.85rem;
    letter-spacing: 0.25em;
    text-indent: 0.25em;
  }

  .subtitle-divider {
    width: 150px;
    margin: 1rem auto 1.8rem;
  }

  .year-watermark {
    font-size: 60vw;
  }

  .time-block {
    min-width: 60px;
    padding: 1rem 0.5rem;
  }

  .time-value {
    font-size: 2rem;
  }

  .time-label {
    font-size: 0.75rem;
  }

  .separator {
    font-size: 1.5rem;
    margin: 0 0.2rem;
  }

  .celebration-text {
    font-size: 3rem;
  }

  .celebration-subtitle {
    font-size: 1.5rem;
  }

  .blessing-toggle-btn {
    bottom: 1rem;
    right: 0.5rem;
    padding: 0.7rem 1.2rem;
    font-size: 0.85rem;
  }

  .blessing-form {
    bottom: 4.5rem;
    right: 0.5rem;
    left: 0.5rem;
    flex-direction: column;
    gap: 0.4rem;
  }

  .blessing-input {
    width: 100%;
    padding: 0.7rem 1rem;
    font-size: 0.9rem;
  }

  .nickname-input {
    font-size: 0.9rem;
  }

  .blessing-submit-btn {
    padding: 0.7rem 1.2rem;
    font-size: 0.9rem;
  }

  .history-toggle-btn {
    bottom: 1rem;
    left: 0.5rem;
    padding: 0.7rem 1.2rem;
    font-size: 0.85rem;
  }

  .history-panel {
    left: 0.5rem;
    right: 0.5rem;
    bottom: 4.5rem;
    width: auto;
    max-height: 50vh;
  }

  .history-header {
    padding: 0.8rem 1rem;
  }

  .history-header h3 {
    font-size: 1rem;
  }

  .history-item {
    padding: 0.6rem 0.8rem;
  }

  .history-nickname {
    font-size: 0.85rem;
  }

  .history-time {
    font-size: 0.7rem;
  }

  .history-text {
    font-size: 0.85rem;
  }

  /* 手机端弹幕优化 */
  .blessing-item {
    font-size: 1rem;
    padding: 0.4rem 0.8rem;
  }

  .immersive-toggle-btn {
    top: 0.5rem;
    right: 0.5rem;
    padding: 0.7rem 1.2rem;
    font-size: 0.85rem;
  }

  .firework-toggle-btn {
    top: 0.5rem;
    left: 0.5rem;
    padding: 0.7rem 1.2rem;
    font-size: 0.85rem;
  }

  /* 手机端优化倒计时显示 */
  .countdown {
    gap: 0.3rem;
    flex-wrap: nowrap;
  }

  .content {
    padding: 0.5rem;
    width: 100%;
    box-sizing: border-box;
  }
}

/* 历史祝福面板 */
.history-panel {
  position: fixed;
  left: 2rem;
  bottom: 6rem;
  width: 400px;
  max-height: 500px;
  background: rgba(255, 246, 229, 0.97);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.32);
  z-index: 1000;
  animation: slideInUp 0.3s ease-out;
  display: flex;
  flex-direction: column;
}

.history-header {
  padding: 1rem 1.5rem;
  border-bottom: 2px solid rgba(212, 175, 55, 0.4);
  background: linear-gradient(90deg, rgba(198, 22, 29, 0.12), rgba(255, 215, 0, 0.14));
  border-radius: 16px 16px 0 0;
}

.history-header h3 {
  margin: 0;
  color: #8B0F1E;
  font-size: 1.2rem;
  font-weight: 600;
}

.history-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.history-content::-webkit-scrollbar {
  width: 6px;
}

.history-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
}

.history-content::-webkit-scrollbar-thumb {
  background: rgba(198, 22, 29, 0.3);
  border-radius: 3px;
}

.history-content::-webkit-scrollbar-thumb:hover {
  background: rgba(198, 22, 29, 0.5);
}

.history-item {
  padding: 0.8rem 1rem;
  background: rgba(255, 255, 255, 0.72);
  border-radius: 12px;
  border-left: 3px solid #C8161D;
  transition: all 0.2s ease;
}

.history-item:hover {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transform: translateX(2px);
}

.history-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.history-nickname {
  font-weight: 600;
  font-size: 0.9rem;
  color: #8B0F1E;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.history-color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  box-shadow: 0 0 6px currentColor;
}

.history-time {
  font-size: 0.75rem;
  color: rgba(122, 14, 28, 0.55);
}

.history-text {
  color: #333;
  font-size: 0.95rem;
  line-height: 1.5;
  word-wrap: break-word;
}

.loading-indicator,
.no-more-indicator,
.empty-indicator {
  text-align: center;
  padding: 1rem;
  color: rgba(122, 14, 28, 0.55);
  font-size: 0.9rem;
}

.loading-indicator {
  color: #8B0F1E;
  font-weight: 600;
}
</style>

<style>
/* Global styles for frameless effect */
body {
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #2B0A12;
}

html {
  margin: 0;
  padding: 0;
}
</style>
