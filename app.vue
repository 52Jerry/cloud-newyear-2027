<template>
  <div class="countdown-container">
    <div class="content">
      <h1 v-if="!isNewYear" class="title">2026 新年倒计时</h1>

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
        <p class="celebration-subtitle">Happy New Year 2026!</p>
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

    <!-- 沉浸式模式按钮 -->
    <button v-if="!isImmersiveMode" class="immersive-toggle-btn" @click="toggleImmersiveMode">
      🎬 沉浸模式
    </button>

    <!-- 沉浸式模式遮罩层 -->
    <div v-if="isImmersiveMode" class="immersive-overlay" @click="exitImmersiveMode"></div>

    <!-- 祝福输入表单 -->
    <div class="blessing-form" v-if="showBlessingForm">
      <input
        v-model="nicknameInput"
        type="text"
        placeholder="输入你的昵称..."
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
            <span class="history-nickname" :style="{ color: item.color }">{{ item.nickname }}</span>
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
        {{ blessing.text }}
      </div>
    </div>

    <div class="fireworks" v-if="isNewYear">
      <div class="firework" v-for="i in 20" :key="i" :style="{ '--delay': i * 0.2 + 's' }">
        <div class="particle" v-for="j in 12" :key="j" :style="{ '--angle': j * 30 + 'deg' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const days = ref('00')
const hours = ref('00')
const minutes = ref('00')
const seconds = ref('00')
const isNewYear = ref(false)
const isTestMode = ref(false)
let testInterval: ReturnType<typeof setTimeout> | null = null

// 弹幕相关状态
interface Blessing {
  id: number
  text: string
  top: number
  duration: number
  color: string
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
  const newYear = new Date('2026-01-01T00:00:00')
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

// 弹幕颜色数组
const blessingColors = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF',
  '#FF8B94', '#95E1D3', '#F38181', '#AA96DA'
]

// 显示弹幕的辅助函数
const showBlessing = (data: { id: number, text: string, color: string }) => {
  // 扩大弹幕出现的垂直范围，分布更均匀
  const top = Math.random() * 80 + 10 // 10%-90% 的位置

  const blessing: Blessing = {
    id: data.id,
    text: data.text,
    top: top,
    duration: Math.random() * 3 + 8, // 8-11秒，稍微快一点
    color: data.color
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
  // 验证昵称
  if (!nicknameInput.value.trim()) {
    alert('请先输入昵称')
    return
  }

  // 验证祝福内容
  if (!blessingInput.value.trim()) {
    alert('请输入祝福内容')
    return
  }

  // 保存昵称到本地存储
  if (import.meta.client) {
    localStorage.setItem(NICKNAME_STORAGE_KEY, nicknameInput.value.trim())
  }

  const color = blessingColors[Math.floor(Math.random() * blessingColors.length)]

  try {
    const response: any = await $fetch('/api/blessings', {
      method: 'POST',
      body: {
        text: blessingInput.value,
        color: color,
        nickname: nicknameInput.value.trim()
      }
    })

    if (response.success && response.data) {
      showBlessing({
        id: response.data.id,
        text: response.data.text,
        color: response.data.color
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
  const date = new Date(dateString)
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
    const response = await $fetch(`/api/blessings/random?limit=${limit}`) as BlessingResponse & { data: Array<{ id: number, text: string, color: string }> }
    if (response.success && response.data && response.data.length > 0) {
      // 随机延迟显示每条弹幕，避免同时出现
      response.data.forEach((blessing, index) => {
        setTimeout(() => {
          showBlessing({
            id: blessing.id + Date.now() + index, // 确保ID唯一
            text: blessing.text,
            color: blessing.color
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

// 退出沉浸式模式
const exitImmersiveMode = () => {
  isImmersiveMode.value = false
}

const handleKeyPress = (event: KeyboardEvent) => {
  if (event.key.toLowerCase() === 't') {
    testEnd()
  }
  if (event.key.toLowerCase() === 'm') {
    toggleImmersiveMode()
  }
}

onMounted(() => {
  updateCountdown()
  setInterval(updateCountdown, 1000)
  window.addEventListener('keydown', handleKeyPress)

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
  if (testInterval) {
    clearInterval(testInterval)
  }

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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: fixed;
  top: 0;
  left: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

.content {
  text-align: center;
  z-index: 100;
  padding: 2rem;
  position: relative;
}

.title {
  font-size: 3rem;
  color: white;
  margin-bottom: 3rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  animation: fadeInDown 1s ease-out;
}

.countdown {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
}

.time-block {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 2rem 1.5rem;
  min-width: 120px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  animation: scaleIn 0.5s ease-out;
}

.time-value {
  font-size: 4rem;
  font-weight: bold;
  color: white;
  line-height: 1;
  margin-bottom: 0.5rem;
}

.time-label {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.separator {
  font-size: 3rem;
  color: white;
  font-weight: bold;
  margin: 0 0.5rem;
}

.celebration {
  margin-top: 3rem;
  animation: bounceIn 1s ease-out;
}

.celebration-text {
  font-size: 6rem;
  color: #ffd700;
  text-shadow: 0 0 30px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.4);
  animation: pulse 1.5s infinite;
  margin-bottom: 1rem;
  font-weight: bold;
}

.celebration-subtitle {
  font-size: 3rem;
  color: white;
  text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
  animation: fadeInUp 1s ease-out;
  margin-top: 0.5rem;
}

.test-btn {
  margin-top: 2rem;
  padding: 1rem 2rem;
  font-size: 1rem;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  border: 2px solid white;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
  letter-spacing: 1px;
}

.test-btn:hover {
  background: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.test-btn:active {
  transform: translateY(0);
}

.fireworks {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 100;
}

.firework {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
}

.firework:nth-child(odd) {
  top: 30%;
  left: 20%;
}

.firework:nth-child(even) {
  top: 40%;
  left: 80%;
}

.firework:nth-child(3n) {
  top: 60%;
  left: 50%;
}

.firework:nth-child(5n) {
  top: 25%;
  left: 70%;
}

.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: particle-explode 1.5s ease-out infinite;
  animation-delay: var(--delay);
  transform-origin: center;
}

.firework:nth-child(4n) .particle {
  background: radial-gradient(circle, #ff6b6b, #ff0000);
  box-shadow: 0 0 10px #ff6b6b;
}

.firework:nth-child(4n+1) .particle {
  background: radial-gradient(circle, #4ecdc4, #00d4ff);
  box-shadow: 0 0 10px #4ecdc4;
}

.firework:nth-child(4n+2) .particle {
  background: radial-gradient(circle, #ffe66d, #ffd700);
  box-shadow: 0 0 10px #ffe66d;
}

.firework:nth-child(4n+3) .particle {
  background: radial-gradient(circle, #a8e6cf, #00ff88);
  box-shadow: 0 0 10px #a8e6cf;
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
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(5px);
  border-radius: 20px;
  letter-spacing: 1px;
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

@keyframes particle-explode {
  0% {
    transform: translate(0, 0) rotate(var(--angle)) translateX(0);
    opacity: 1;
    scale: 1;
  }
  100% {
    transform: translate(0, 0) rotate(var(--angle)) translateX(150px);
    opacity: 0;
    scale: 0.3;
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
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  border: 2px solid white;
  color: white;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.blessing-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 历史祝福按钮 */
.history-toggle-btn {
  position: fixed;
  bottom: 2rem;
  left: 2rem;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  border: 2px solid white;
  color: white;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.history-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 沉浸式模式按钮 */
.immersive-toggle-btn {
  position: fixed;
  top: 2rem;
  right: 2rem;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10px);
  border: 2px solid white;
  color: white;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.immersive-toggle-btn:hover {
  background: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* 沉浸式模式遮罩层 */
.immersive-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 999;
  cursor: pointer;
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
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 2px solid white;
  border-radius: 25px;
  font-size: 1rem;
  color: #333;
  width: 300px;
  outline: none;
  transition: all 0.3s ease;
}

.blessing-input:focus {
  background: white;
  box-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
}

.blessing-input::placeholder {
  color: #999;
}

.blessing-submit-btn {
  padding: 0.8rem 1.5rem;
  background: rgba(255, 215, 0, 0.9);
  border: 2px solid #ffd700;
  border-radius: 25px;
  color: #333;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.blessing-submit-btn:hover {
  background: #ffd700;
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
}

@media (max-width: 768px) {
  .title {
    font-size: 1.5rem;
    margin-bottom: 2rem;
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
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  z-index: 1000;
  animation: slideInUp 0.3s ease-out;
  display: flex;
  flex-direction: column;
}

.history-header {
  padding: 1rem 1.5rem;
  border-bottom: 2px solid rgba(102, 126, 234, 0.2);
  background: rgba(102, 126, 234, 0.1);
  border-radius: 16px 16px 0 0;
}

.history-header h3 {
  margin: 0;
  color: #667eea;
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
  background: rgba(102, 126, 234, 0.3);
  border-radius: 3px;
}

.history-content::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.5);
}

.history-item {
  padding: 0.8rem 1rem;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  border-left: 3px solid #667eea;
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
}

.history-time {
  font-size: 0.75rem;
  color: #999;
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
  color: #999;
  font-size: 0.9rem;
}

.loading-indicator {
  color: #667eea;
  font-weight: 600;
}
</style>

<style>
/* Global styles for frameless effect */
body {
  margin: 0;
  padding: 0;
  overflow: hidden;
}

html {
  margin: 0;
  padding: 0;
}
</style>
