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

const handleKeyPress = (event: KeyboardEvent) => {
  if (event.key.toLowerCase() === 't') {
    testEnd()
  }
}

onMounted(() => {
  updateCountdown()
  setInterval(updateCountdown, 1000)
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  if (testInterval) {
    clearInterval(testInterval)
  }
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
  z-index: 10;
  padding: 2rem;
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
