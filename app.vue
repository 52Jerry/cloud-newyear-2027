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
    <button class="blessing-toggle-btn" @click="toggleBlessingForm">
      {{ showBlessingForm ? '✕' : '💬 发送祝福' }}
    </button>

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

    <!-- 弹幕容器 -->
    <div class="blessings-container">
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
let testInterval: NodeJS.Timeout | null = null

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
let autoPlayInterval: ReturnType<typeof setInterval> | null = null

// 本地存储的昵称key
const NICKNAME_STORAGE_KEY = 'user_nickname'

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
  const isTopHalf = Math.random() > 0.5
  const top = isTopHalf
    ? Math.random() * 20 + 5
    : Math.random() * 20 + 75

  const blessing: Blessing = {
    id: data.id,
    text: data.text,
    top: top,
    duration: Math.random() * 5 + 10,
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
    const response = await $fetch('/api/blessings', {
      method: 'POST',
      body: {
        text: blessingInput.value,
        color: color,
        nickname: nicknameInput.value.trim()
      }
    })

    if (response.success) {
      showBlessing({
        id: response.data.id,
        text: response.data.text,
        color: response.data.color
      })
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

// 自动播放随机弹幕
const autoPlayBlessings = async () => {
  try {
    const response = await $fetch('/api/blessings/random?limit=1') as BlessingResponse & { data: Array<{ id: number, text: string, color: string }> }
    if (response.success && response.data && response.data.length > 0) {
      const blessing = response.data[0]
      showBlessing({
        id: blessing.id,
        text: blessing.text,
        color: blessing.color
      })
    }
  } catch (error) {
    console.error('自动播放祝福失败:', error)
  }
}

// 启动自动播放
const startAutoPlay = () => {
  if (autoPlayInterval) return

  // 立即播放一条
  autoPlayBlessings()

  // 每5-8秒随机播放一条
  const playNext = () => {
    autoPlayBlessings()
    const nextDelay = Math.random() * 3000 + 5000 // 5-8秒
    autoPlayInterval = setTimeout(playNext, nextDelay)
  }

  const initialDelay = Math.random() * 3000 + 5000
  autoPlayInterval = setTimeout(playNext, initialDelay)
}

// 停止自动播放
const stopAutoPlay = () => {
  if (autoPlayInterval) {
    clearTimeout(autoPlayInterval)
    autoPlayInterval = null
  }
}

const handleKeyPress = (event: KeyboardEvent) => {
  if (event.key.toLowerCase() === 't') {
    testEnd()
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
  flex-wrap: wrap;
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
    font-size: 2rem;
  }

  .time-block {
    min-width: 80px;
    padding: 1.5rem 1rem;
  }

  .time-value {
    font-size: 2.5rem;
  }

  .separator {
    font-size: 2rem;
  }

  .celebration-text {
    font-size: 3rem;
  }

  .celebration-subtitle {
    font-size: 1.5rem;
  }

  .blessing-toggle-btn {
    bottom: 1rem;
    right: 1rem;
    padding: 0.8rem 1.5rem;
    font-size: 0.9rem;
  }

  .blessing-form {
    bottom: 4.5rem;
    right: 1rem;
    left: 1rem;
    flex-direction: column;
  }

  .blessing-input {
    width: 100%;
  }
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
