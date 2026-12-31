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
        <button class="fortune-btn" @click="drawFortune">🎋 抽一支新年签</button>
        <div v-if="fortune" class="fortune-card">
          <div class="fortune-grade">{{ fortune.grade }}</div>
          <div class="fortune-text">{{ fortune.text }}</div>
          <button class="fortune-copy-btn" @click="copyFortune">🧧 复制签文</button>
        </div>
      </div>

    </div>

    <!-- 顶部设置面板：六个功能合成一条可收缩工具栏，沉浸态只留右上角退出按钮 -->
    <div class="control-dock" :class="{ 'dock-immersive': isImmersiveMode, 'dock-collapsed': !settingsOpen }">
      <template v-if="!isImmersiveMode">
        <!-- 收缩开关：收起时页面顶部只剩这一个入口 -->
        <button class="dock-btn dock-btn-settings" @click="toggleSettings">
          {{ settingsOpen ? '✕ 收起设置' : '⚙️ 设置' }}
        </button>

        <!-- 常驻外露：放烟花、拆红包不进设置面板 -->
        <button class="dock-btn dock-btn-primary" @click="launchFirework">🎆 放烟花</button>
        <button class="dock-btn dock-btn-redpacket" @click="openRedPacket">🧧 拆红包</button>

        <!-- 收进设置面板：音乐、曲库、沉浸模式、红包雨 -->
        <template v-if="settingsOpen">
          <button class="dock-btn" @click="toggleBgm">{{ bgmOn ? '🔇 关闭音乐' : bgmLabel }}</button>

          <!-- 曲库按钮与面板成组，面板锚定在按钮正下方 -->
          <div class="dock-group">
            <button class="dock-btn" :class="{ 'dock-btn-active': showTrackPanel }" @click="showTrackPanel = !showTrackPanel">
              {{ showTrackPanel ? '✕ 收起曲库' : '🎵 曲库 ' + TRACKS.length }}
            </button>
            <div v-if="showTrackPanel" class="track-panel">
              <div class="track-panel-head">
                <span>🎵 曲库 · {{ TRACKS.length }} 首</span>
                <button class="track-panel-close" @click="showTrackPanel = false">✕</button>
              </div>
              <div class="track-panel-body">
                <template v-for="group in trackGroups" :key="group.key">
                  <div class="track-group-title">{{ group.label }}</div>
                  <button
                    v-for="item in group.items"
                    :key="item.index"
                    class="track-item"
                    :class="{ 'track-item-active': currentTrackIndex === item.index }"
                    @click="selectTrack(item.index)"
                  >
                    <span class="track-item-index">{{ currentTrackIndex === item.index && bgmOn ? '♪' : String(item.index + 1).padStart(2, '0') }}</span>
                    <span class="track-item-name">{{ item.track.title }}</span>
                  </button>
                </template>
              </div>
              <div class="track-panel-foot">点选即播放</div>
            </div>
          </div>

          <button class="dock-btn dock-btn-immersive" @click="toggleImmersiveMode">🎬 沉浸模式</button>
          <button class="dock-btn" @click="startRedPacketRain()">🌧️ 红包雨</button>
        </template>
      </template>

      <button v-else class="dock-btn dock-btn-immersive" @click="toggleImmersiveMode">✕ 退出沉浸</button>
    </div>

    <!-- 弹幕祝福按钮 -->
    <button v-if="danmuEnabled && !isImmersiveMode" class="blessing-toggle-btn" @click="toggleBlessingForm">
      {{ showBlessingForm ? '✕' : '💬 发送祝福' }}
    </button>

    <!-- 底部左侧共聚入口：历史祝福 / 留言板 / 聊天区，三者互斥 -->
    <div v-if="!isImmersiveMode" class="bottom-left-dock">
      <button class="corner-btn" :class="{ 'corner-btn-active': showHistoryPanel }" @click="toggleHistoryPanel">
        {{ showHistoryPanel ? '✕' : '📜 历史祝福' }}
      </button>
      <button class="corner-btn" :class="{ 'corner-btn-active': showBoardPanel }" @click="toggleBoardPanel">
        {{ showBoardPanel ? '✕' : '📮 留言板' }}
      </button>
      <button class="corner-btn" :class="{ 'corner-btn-active': showChatPanel }" @click="toggleChatPanel">
        {{ showChatPanel ? '✕' : '💬 聊天区' }}
      </button>
    </div>

    <!-- 在线共聚人数 -->
    <div v-if="!isImmersiveMode && onlineCount !== null" class="online-badge">
      <span class="online-dot" aria-hidden="true"></span>{{ onlineCount }} 人正在一起倒数
    </div>

    <!-- 祝福输入表单：昵称先自动生成一个，可直接改，也可点 🎲 换一个 -->
    <div class="blessing-form" v-if="showBlessingForm">
      <div class="nickname-row">
        <input
          v-model="nicknameInput"
          @input="onNicknameInput"
          type="text"
          maxlength="20"
          aria-label="你的昵称"
          class="blessing-input nickname-input"
        />
        <button class="nickname-roll-btn" @click="rollNickname" title="换一个随机昵称" aria-label="换一个随机昵称">🎲</button>
        <button
          class="nickname-mode-chip"
          :class="{ 'nickname-mode-custom': nicknameMode === 'custom' }"
          @click="toggleNicknameMode"
          :title="nicknameMode === 'random' ? '当前是随机昵称，点此切换为自定义' : '当前是自定义昵称，点此用回随机'"
        >{{ nicknameMode === 'random' ? '随机' : '自定义' }}</button>
      </div>
      <input
        v-model="blessingInput"
        type="text"
        placeholder="写句新年祝福..."
        maxlength="50"
        @keyup.enter="addBlessing"
        class="blessing-input"
      />
      <div class="blessing-actions">
        <button @click="addBlessing" class="blessing-submit-btn" :disabled="sendingBlessing">
          {{ sendingBlessing ? '发送中...' : '发送' }}
        </button>
        <button @click="shareWish" class="blessing-share-btn" title="生成可转发的专属祝福页">
          🧧 专属链接
        </button>
      </div>
    </div>

    <!-- 历史祝福面板 -->
    <div class="history-panel" v-if="showHistoryPanel">
      <div class="history-header">
        <div class="history-header-row">
          <h3>📜 历史祝福</h3>
          <button class="panel-close" @click="closePanels">✕</button>
        </div>
        <div class="panel-tabs">
          <button class="panel-tab panel-tab-active">历史祝福</button>
          <button class="panel-tab" @click="switchPanel('board')">📮 留言板</button>
          <button class="panel-tab" @click="switchPanel('chat')">💬 聊天区</button>
        </div>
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

    <!-- 留言板面板 -->
    <div class="history-panel board-panel" v-if="showBoardPanel">
      <div class="history-header">
        <div class="history-header-row">
          <h3>📮 留言板</h3>
          <button class="panel-close" @click="closePanels">✕</button>
        </div>
        <div class="panel-tabs">
          <button class="panel-tab" @click="switchPanel('history')">历史祝福</button>
          <button class="panel-tab panel-tab-active">📮 留言板</button>
          <button class="panel-tab" @click="switchPanel('chat')">💬 聊天区</button>
        </div>
      </div>
      <div class="board-compose">
        <div class="panel-nickname-row">
          <span class="panel-nickname-label">署名</span>
          <input v-model="nicknameInput" @input="onNicknameInput" type="text" maxlength="20" class="panel-input" aria-label="你的昵称" />
          <button class="panel-nickname-roll" @click="rollNickname" title="换一个随机昵称" aria-label="换一个随机昵称">🎲</button>
        </div>
        <textarea v-model="boardInput" maxlength="200" class="panel-textarea" placeholder="写下想留给大家的话..." @keydown.ctrl.enter="sendBoardMessage"></textarea>
        <div class="compose-foot">
          <span class="compose-count">{{ boardInput.length }}/200</span>
          <button class="panel-submit" :disabled="sendingBoard" @click="sendBoardMessage">
            {{ sendingBoard ? '发布中...' : '发布留言' }}
          </button>
        </div>
      </div>
      <div class="history-content board-content" ref="boardContent">
        <div v-if="loadingBoard" class="loading-indicator">加载中...</div>
        <div v-for="item in boardList" :key="item.id" class="history-item board-item">
          <div class="history-item-header">
            <span class="history-nickname">{{ item.nickname }}</span>
            <span class="history-time">{{ formatTime(item.created_at) }}</span>
          </div>
          <div class="history-text board-text">{{ item.text }}</div>
        </div>
        <div v-if="boardList.length === 0 && !loadingBoard" class="empty-indicator">还没有留言，来写下第一条吧</div>
        <button v-if="hasMoreBoard" class="panel-load-more" @click="loadBoardList(currentBoardPage + 1)">加载更多留言</button>
      </div>
    </div>

    <!-- 聊天区面板 -->
    <div class="history-panel chat-panel" v-if="showChatPanel">
      <div class="history-header">
        <div class="history-header-row">
          <h3>💬 聊天区</h3>
          <button class="panel-close" @click="closePanels">✕</button>
        </div>
        <div class="panel-tabs">
          <button class="panel-tab" @click="switchPanel('history')">历史祝福</button>
          <button class="panel-tab" @click="switchPanel('board')">📮 留言板</button>
          <button class="panel-tab panel-tab-active">💬 聊天区</button>
        </div>
        <div class="chat-hint">每 3 秒自动刷新 · 大家一起聊</div>
      </div>
      <div class="chat-content" ref="chatContent" @scroll="handleChatScroll">
        <div v-if="chatList.length === 0" class="empty-indicator">还没有人说话，来打个招呼吧</div>
        <div
          v-for="msg in chatList"
          :key="msg.id"
          class="chat-msg"
          :class="{ 'chat-msg-mine': msg.client_id && msg.client_id === myClientId }"
        >
          <div class="chat-msg-meta">{{ msg.nickname }} · {{ formatTime(msg.created_at) }}</div>
          <div class="chat-bubble">{{ msg.text }}</div>
        </div>
      </div>
      <div class="chat-compose">
        <div class="panel-nickname-row">
          <span class="panel-nickname-label">署名</span>
          <input v-model="nicknameInput" @input="onNicknameInput" type="text" maxlength="20" class="panel-input" aria-label="你的昵称" />
          <button class="panel-nickname-roll" @click="rollNickname" title="换一个随机昵称" aria-label="换一个随机昵称">🎲</button>
        </div>
        <div class="chat-compose-row">
          <input v-model="chatInput" type="text" maxlength="140" class="panel-input" placeholder="说点什么..." @keyup.enter="sendChatMessage" />
          <button class="panel-submit" :disabled="sendingChat" @click="sendChatMessage">
            {{ sendingChat ? '发送中' : '发送' }}
          </button>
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
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.95)'
        }"
      >
        <span v-if="blessing.nickname" class="blessing-nickname">{{ blessing.nickname }}：</span>{{ blessing.text }}
      </div>
    </div>

    <!-- 缓慢飘落的金粉 -->
    <div class="gold-dust" aria-hidden="true"><span v-for="i in 18" :key="i"></span></div>

    <!-- Canvas 烟花层：常驻氛围 + 点击互动 + 零点齐射 -->
    <canvas ref="fireworksCanvas" class="fireworks-canvas"></canvas>

    <!-- 页面内轻提示 -->
    <div v-if="toastMessage" class="toast-message">{{ toastMessage }}</div>

    <!-- 红包雨：飘落的小红包，点中即拆 -->
    <div v-if="rainPackets.length" class="redpacket-rain">
      <div
        v-for="p in rainPackets"
        :key="p.id"
        class="rain-packet"
        :style="{
          left: p.left + 'vw',
          animationDelay: p.delay + 's',
          animationDuration: p.duration + 's',
          '--rp-scale': p.size,
          '--rp-rotate': p.rotate + 'deg'
        }"
        @click="catchRainPacket(p)"
      >
        <span class="rain-packet-flap"></span>
        <span class="rain-packet-seal">福</span>
      </div>
    </div>

    <!-- 吉祥红包：点封套拆开，抽一句新年吉祥话 -->
    <div v-if="showRedPacket" class="redpacket-overlay" @click.self="closeRedPacket">
      <button class="redpacket-close" @click="closeRedPacket" aria-label="关闭红包">✕</button>

      <div class="redpacket-stage">
        <div class="redpacket-halo" aria-hidden="true"></div>

        <!-- 未拆开的红包封套 -->
        <div v-if="!redPacketOpened" class="redpacket-sealed" @click="drawRedPacket">
          <div class="redpacket-flap" aria-hidden="true"></div>
          <div class="redpacket-seal">福</div>
          <div class="redpacket-sealed-label">2027 · 云端吉祥红包</div>
          <div class="redpacket-open-hint">点一下，拆开好彩头</div>
        </div>

        <!-- 拆开后的吉祥话 -->
        <div v-else class="redpacket-result">
          <span v-for="i in 12" :key="i" class="rp-coin" aria-hidden="true">¥</span>
          <div class="rp-label">✦ 2027 吉祥红包 ✦</div>
          <div class="rp-amount-tag">{{ redPacket.amountLabel }}</div>
          <div class="rp-amount" :class="{ 'rp-amount-jackpot': redPacket.jackpot, 'rp-amount-long': redPacket.amount >= 1000000, 'rp-amount-huge': redPacket.amount >= 10000000 }">
            <span class="rp-currency">¥</span>{{ rpAmountShown }}
          </div>
          <div class="rp-amount-hint">{{ redPacket.amountHint }}</div>
          <div class="rp-divider" aria-hidden="true"></div>
          <div class="rp-word">{{ redPacket.word }}</div>
          <div class="rp-wish">{{ redPacket.wish }}</div>
          <div class="rp-from">—— 2027 云端跨年 敬上</div>
          <div class="rp-actions">
            <button class="rp-btn rp-btn-main" @click="drawRedPacket">🧧 再拆一个</button>
            <button class="rp-btn" @click="sendRedPacketWish">🎊 发上墙</button>
            <button class="rp-btn" @click="shareRedPacket">💌 分享吉祥</button>
          </div>
          <button class="rp-done" @click="closeRedPacket">收下好运，继续倒数 ✕</button>
          <div class="rp-disclaimer">金额为新年彩头意象，非真实钱款 · 本站无支付功能</div>
        </div>
      </div>
    </div>

    <!-- 专属祝福卡：通过 ?wish=&from= 链接打开 -->
    <div v-if="wishCard" class="wish-card-overlay" @click.self="closeWishCard">
      <div class="wish-card">
        <div class="wish-card-year" aria-hidden="true">2027</div>
        <div class="wish-card-label">✦ 来自云端的新年祝福 ✦</div>
        <div class="wish-card-text">「{{ wishCard.text }}」</div>
        <div class="wish-card-from">—— {{ wishCard.from }}</div>
        <button class="wish-card-btn" @click="closeWishCard">一起倒数 🎊</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { createFireworks, type FireworksEngine } from './utils/fireworks'
import { createAutoBgm, SYNTH_BGM_TITLE, TRACKS, type PlaylistEngine } from './utils/bgm'
import { getOrCreateRandomNickname, getNicknameMode, saveNicknameMode, rollRandomNickname, type NicknameMode } from './utils/nickname'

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
  if (target.closest('button, input, textarea, .blessing-form, .history-panel, .board-panel, .chat-panel, .bottom-left-dock, .wish-card-overlay, .redpacket-overlay, .redpacket-rain, .control-dock, .track-panel')) return
  fireworks?.salvo(event.clientX, event.clientY)
}

// 进入新年（含测试模式 T）时零点齐射，并来一波大红包雨
watch(isNewYear, (value) => {
  if (value) {
    fireworks?.celebrate()
    startRedPacketRain(20)
  }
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
const showBlessingForm = ref(false)
const danmuEnabled = ref(true) // 弹幕开关状态
const sendingBlessing = ref(false)
let autoPlayInterval: ReturnType<typeof setInterval> | null = null

// 同屏弹幕上限：少而慢，保证祝福看得清、倒计时不被干扰
const MAX_DANMU = 5

// 页面内轻提示，替代 alert
const toastMessage = ref('')
let toastTimer: number | null = null
const showToast = (msg: string) => {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toastMessage.value = '' }, 2600)
}

// 所有延迟弹幕定时器统一登记，卸载/关闭弹幕时全部取消
const danmuTimers = new Set<number>()
const later = (fn: () => void, ms: number) => {
  const id = window.setTimeout(() => {
    danmuTimers.delete(id)
    fn()
  }, ms)
  danmuTimers.add(id)
}
const clearDanmuTimers = () => {
  for (const id of danmuTimers) clearTimeout(id)
  danmuTimers.clear()
}

// ===== 全站统一昵称 =====
// 先自动生成一个随机昵称填进输入框；用户可以直接改成自定义，也可以点 🎲 换一个。
// 祝福 / 留言板 / 聊天区 / 专属链接共用同一个署名，模式和自定义名都缓存在本地。
const NICKNAME_STORAGE_KEY = 'user_nickname'
const randomNickname = ref(getOrCreateRandomNickname())
const nicknameMode = ref<NicknameMode>(getNicknameMode())
const customNickname = ref('')
const nicknameInput = ref(randomNickname.value)

const persistNickname = () => {
  if (!import.meta.client) return
  try {
    if (nicknameMode.value === 'custom' && customNickname.value) {
      localStorage.setItem(NICKNAME_STORAGE_KEY, customNickname.value)
    } else {
      localStorage.removeItem(NICKNAME_STORAGE_KEY)
    }
    saveNicknameMode(nicknameMode.value)
  } catch { /* 隐私模式下忽略 */ }
}

/** 实际用于提交的署名 */
const activeNickname = (): string =>
  nicknameMode.value === 'custom' && customNickname.value
    ? customNickname.value
    : randomNickname.value

/** 输入框改动：与当前随机名不同即视为自定义，改回或清空则回到随机 */
const onNicknameInput = () => {
  const value = nicknameInput.value.trim().slice(0, 20)
  if (!value || value === randomNickname.value) {
    nicknameMode.value = 'random'
    customNickname.value = ''
  } else {
    nicknameMode.value = 'custom'
    customNickname.value = value
  }
  persistNickname()
}

/** 换一个新的随机昵称 */
const rollNickname = () => {
  randomNickname.value = rollRandomNickname(randomNickname.value)
  nicknameInput.value = randomNickname.value
  nicknameMode.value = 'random'
  customNickname.value = ''
  persistNickname()
  showToast('换成新昵称：' + randomNickname.value)
}

/** 「随机 / 自定义」切换 */
const toggleNicknameMode = () => {
  if (nicknameMode.value === 'custom') {
    nicknameMode.value = 'random'
    nicknameInput.value = randomNickname.value
    customNickname.value = ''
    persistNickname()
    showToast('已用回随机昵称')
  } else {
    nicknameMode.value = 'custom'
    customNickname.value = nicknameInput.value.trim().slice(0, 20) || randomNickname.value
    nicknameInput.value = customNickname.value
    persistNickname()
    showToast('可以直接修改昵称了')
  }
}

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

// ===== 共聚面板：留言板 / 聊天区 =====
interface BoardItem {
  id: number
  text: string
  nickname: string
  client_id: string
  created_at: string
}
interface ChatItem {
  id: number
  text: string
  nickname: string
  client_id: string
  created_at: string
}

const showBoardPanel = ref(false)
const showChatPanel = ref(false)
const boardList = ref<BoardItem[]>([])
const chatList = ref<ChatItem[]>([])
const boardInput = ref('')
const chatInput = ref('')
const sendingBoard = ref(false)
const sendingChat = ref(false)
const loadingBoard = ref(false)
const currentBoardPage = ref(1)
const hasMoreBoard = ref(false)
const boardContent = ref<HTMLElement | null>(null)
const chatContent = ref<HTMLElement | null>(null)
const myClientId = ref('')
let boardPollingInterval: ReturnType<typeof setInterval> | null = null
let chatPollingInterval: ReturnType<typeof setInterval> | null = null
let chatAtBottom = true

const lastBoardId = () => boardList.value.reduce((max, item) => Math.max(max, item.id), 0)
const lastChatId = () => chatList.value.reduce((max, item) => Math.max(max, item.id), 0)

const startBoardPolling = () => {
  if (boardPollingInterval) return
  boardPollingInterval = setInterval(() => { pollBoardLatest() }, 3000)
}
const stopBoardPolling = () => {
  if (boardPollingInterval) { clearInterval(boardPollingInterval); boardPollingInterval = null }
}
const startChatPolling = () => {
  if (chatPollingInterval) return
  chatPollingInterval = setInterval(() => { pollChatMessages() }, 3000)
}
const stopChatPolling = () => {
  if (chatPollingInterval) { clearInterval(chatPollingInterval); chatPollingInterval = null }
}

// 三个面板互斥，同一时间只开一个，关闭时停掉全部轮询
const closePanels = () => {
  showHistoryPanel.value = false
  showBoardPanel.value = false
  showChatPanel.value = false
  stopHistoryPolling()
  stopBoardPolling()
  stopChatPolling()
}

const openPanel = async (which: 'history' | 'board' | 'chat') => {
  closePanels()
  if (which === 'history') {
    showHistoryPanel.value = true
    if (historyList.value.length === 0) await loadHistoryList()
    startHistoryPolling()
  } else if (which === 'board') {
    showBoardPanel.value = true
    if (boardList.value.length === 0) await loadBoardList(1)
    startBoardPolling()
  } else {
    showChatPanel.value = true
    await loadChatMessages()
    await nextTick()
    scrollChatToBottom()
    startChatPolling()
  }
}

const switchPanel = (which: 'history' | 'board' | 'chat') => openPanel(which)
const toggleBoardPanel = () => showBoardPanel.value ? closePanels() : openPanel('board')
const toggleChatPanel = () => showChatPanel.value ? closePanels() : openPanel('chat')

// 留言板：分页加载 + 增量轮询
const loadBoardList = async (page = 1) => {
  if (loadingBoard.value) return
  loadingBoard.value = true
  try {
    const response: any = await $fetch(`/api/board?page=${page}&limit=20`)
    if (response.success && response.data) {
      const items = response.data.items as BoardItem[]
      if (page === 1) {
        boardList.value = items
      } else {
        const seen = new Set(boardList.value.map(item => item.id))
        boardList.value = [...boardList.value, ...items.filter(item => !seen.has(item.id))]
      }
      hasMoreBoard.value = response.data.hasMore
      currentBoardPage.value = page
    }
  } catch (error) {
    console.error('加载留言失败:', error)
  } finally {
    loadingBoard.value = false
  }
}

const pollBoardLatest = async () => {
  if (!showBoardPanel.value) return
  // 列表为空时没有可用的 after，直接重载第一页，保证能收到别人的新留言
  if (lastBoardId() === 0) { await loadBoardList(1); return }
  try {
    const response: any = await $fetch(`/api/board/latest?after=${lastBoardId()}`)
    if (response.success && response.data?.items?.length) {
      const seen = new Set(boardList.value.map(item => item.id))
      const fresh = (response.data.items as BoardItem[]).filter(item => !seen.has(item.id))
      // 服务端按 id 正序返回（防漏消息），这里反成最新在前再插到列表头部
      if (fresh.length) boardList.value = [...fresh.reverse(), ...boardList.value]
    }
  } catch (error) {
    console.error('轮询最新留言失败:', error)
  }
}

const sendBoardMessage = async () => {
  if (sendingBoard.value) return
  const text = boardInput.value.trim()
  if (!text) { showToast('先写点什么再发布吧'); return }
  if (text.length > 200) { showToast('留言最多 200 字'); return }
  sendingBoard.value = true
  try {
    const response: any = await $fetch('/api/board', {
      method: 'POST',
      body: { text, nickname: activeNickname(), client_id: myClientId.value }
    })
    if (response.success && response.data) {
      const item = response.data as BoardItem
      boardList.value = [item, ...boardList.value.filter(x => x.id !== item.id)]
      boardInput.value = ''
      showToast('留言已发布 📮')
      await nextTick()
      if (boardContent.value) boardContent.value.scrollTop = 0
    } else {
      showToast(response?.error || '发布失败，请稍后再试')
    }
  } catch (error) {
    console.error('发布留言失败:', error)
    showToast('发布失败，请稍后再试')
  } finally {
    sendingBoard.value = false
  }
}

// 聊天区：首次最近 40 条，之后按 id 增量，3 秒准实时
const loadChatMessages = async () => {
  try {
    const response: any = await $fetch('/api/chat')
    if (response.success && response.data) chatList.value = response.data.items as ChatItem[]
  } catch (error) {
    console.error('加载聊天消息失败:', error)
  }
}

const pollChatMessages = async () => {
  if (!showChatPanel.value) return
  try {
    const response: any = await $fetch(`/api/chat?after=${lastChatId()}`)
    if (response.success && response.data?.items?.length) {
      const seen = new Set(chatList.value.map(item => item.id))
      const fresh = (response.data.items as ChatItem[]).filter(item => !seen.has(item.id))
      if (fresh.length) {
        chatList.value = [...chatList.value, ...fresh].slice(-80)
        await nextTick()
        if (chatAtBottom) scrollChatToBottom()
      }
    }
  } catch (error) {
    console.error('轮询聊天消息失败:', error)
  }
}

const scrollChatToBottom = () => {
  const el = chatContent.value
  if (el) { el.scrollTop = el.scrollHeight; chatAtBottom = true }
}

const handleChatScroll = (event: Event) => {
  const el = event.target as HTMLElement
  chatAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40
}

const sendChatMessage = async () => {
  if (sendingChat.value) return
  const text = chatInput.value.trim()
  if (!text) { showToast('先说点什么吧'); return }
  if (text.length > 140) { showToast('消息最多 140 字'); return }
  sendingChat.value = true
  try {
    const response: any = await $fetch('/api/chat', {
      method: 'POST',
      body: { text, nickname: activeNickname(), client_id: myClientId.value }
    })
    if (response.success && response.data) {
      const item = response.data as ChatItem
      if (!chatList.value.some(x => x.id === item.id)) chatList.value = [...chatList.value, item].slice(-80)
      chatInput.value = ''
      chatAtBottom = true
      await nextTick()
      scrollChatToBottom()
    } else {
      showToast(response?.error || '发送失败，请稍后再试')
    }
  } catch (error) {
    console.error('发送聊天消息失败:', error)
    showToast('发送失败，请稍后再试')
  } finally {
    sendingChat.value = false
  }
}

// 沉浸式模式状态
const isImmersiveMode = ref(false)
// 设置面板收缩状态：默认收起，页面顶部只留一个「⚙️ 设置」入口
const settingsOpen = ref(false)
const toggleSettings = () => {
  settingsOpen.value = !settingsOpen.value
  // 收起时顺手关掉曲库面板，避免面板悬空
  if (!settingsOpen.value) showTrackPanel.value = false
}

// 在线共聚人数：随机客户端 id 心跳上报，不采集任何个人信息
const onlineCount = ref<number | null>(null)
const PRESENCE_KEY = 'cloud_newyear_client_id'
let presenceTimer: ReturnType<typeof setInterval> | null = null

const getClientId = () => {
  let id = localStorage.getItem(PRESENCE_KEY)
  if (!id) {
    id = 'c_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36)
    localStorage.setItem(PRESENCE_KEY, id)
  }
  return id
}

const pingPresence = async () => {
  try {
    const res: any = await $fetch('/api/presence', {
      method: 'POST',
      body: { id: getClientId() }
    })
    if (res.success && res.data) onlineCount.value = res.data.online
  } catch {
    // 人数只是氛围信息，失败时静默降级，不影响倒计时
  }
}

const startPresence = () => {
  if (presenceTimer) return
  pingPresence()
  presenceTimer = setInterval(pingPresence, 30000)
}

const stopPresence = () => {
  if (presenceTimer) { clearInterval(presenceTimer); presenceTimer = null }
}

// 专属祝福卡：把祝福编码进 URL，打开即展示
const wishCard = ref<{ from: string, text: string } | null>(null)

const closeWishCard = () => {
  wishCard.value = null
  fireworks?.salvo()
}

const shareWish = async () => {
  const text = blessingInput.value.trim() || '新岁启封，万事胜意'
  const from = activeNickname()
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('wish', text)
  url.searchParams.set('from', from)
  const link = url.toString()

  try {
    await navigator.clipboard.writeText(link)
    showToast('专属祝福链接已复制，发给朋友吧 🧧')
  } catch {
    showToast('链接已生成：' + link)
  }
}

// 背景音乐：优先播放本地曲库，加载或播放失败时回退到合成小曲
let bgm: PlaylistEngine | null = null
const bgmOn = ref(false)
const bgmLabel = ref('🎶 播放音乐')
const bgmTitle = ref('')

const ensureBgm = () => {
  if (bgm) return bgm
  // ?bgm=synth 可强制使用合成小曲
  const forceSynth = new URLSearchParams(window.location.search).get('bgm') === 'synth'
  bgm = createAutoBgm({
    forceSynth,
    onSource: (title, reason) => {
      bgmTitle.value = title
      bgmLabel.value = title === SYNTH_BGM_TITLE ? '🎵 新年小曲' : '🎶 播放音乐'
      if (reason) {
        bgmOn.value = false
        showToast(reason + '，已切换' + title + '，点击音乐按钮继续')
      }
    }
  })
  return bgm
}

const toggleBgm = async () => {
  const engine = ensureBgm()
  bgmOn.value = await engine.toggle()
  currentTrackIndex.value = engine.currentIndex()
  showToast(bgmOn.value ? '🎶 正在播放：' + bgmTitle.value : '🎵 音乐已关闭')
}

const showTrackPanel = ref(false)
const currentTrackIndex = ref(0)
const indexedTracks = TRACKS.map((track, index) => ({ track, index }))
const trackGroups = [
  { key: 'reunion', label: '国风与团圆' },
  { key: 'countdown', label: '零点倒计时' },
  { key: 'dance', label: '潮流律动' },
  { key: 'classics', label: '跨年经典' }
].map(group => ({
  ...group,
  items: indexedTracks.filter(({ track }) => track.group === group.key)
}))

const selectTrack = async (index: number) => {
  const engine = ensureBgm()
  bgmOn.value = await engine.select(index)
  currentTrackIndex.value = engine.currentIndex()
  showTrackPanel.value = false
  showToast(bgmOn.value ? '🎶 正在播放：' + bgmTitle.value : '🎵 音乐已关闭')
}

// 零点后的新年签玩法
const FORTUNES = [
  { grade: '上上签', text: '所求皆如愿，所行化坦途' },
  { grade: '上上签', text: '岁岁常欢愉，年年皆胜意' },
  { grade: '上吉签', text: '新岁启封，万事尽可期待' },
  { grade: '上吉签', text: '家人常安，友朋常聚，心事常成' },
  { grade: '吉签', text: '日子有光，心里有暖，前路有风也有景' },
  { grade: '吉签', text: '把烦恼留在旧年，把热爱带进新年' },
  { grade: '吉签', text: '慢一点也没关系，想做的事都会慢慢做成' },
  { grade: '喜签', text: '会遇见想见的人，会看到没看过的风景' }
]
const fortune = ref<{ grade: string, text: string } | null>(null)

const drawFortune = () => {
  fortune.value = FORTUNES[Math.floor(Math.random() * FORTUNES.length)]
  fireworks?.salvo()
}

const copyFortune = async () => {
  if (!fortune.value) return
  const content = `2027 ${fortune.value.grade} · ${fortune.value.text} —— 来自 2027 云端跨年 https://rawu.xyz/`
  try {
    await navigator.clipboard.writeText(content)
    showToast('签文已复制，把好运分享出去 🧧')
  } catch {
    showToast(content)
  }
}

// 吉祥红包：拆开抽一句新年吉祥话 + 一个大吉大利的彩头金额（纯前端意象，不涉及真实钱款与支付）
const RED_PACKETS = [
  { word: '鸿运当头', wish: '新岁开年，好运先到，事事顺遂无烦忧' },
  { word: '福星高照', wish: '愿你所到之处皆有光，所念之人皆安康' },
  { word: '金玉满堂', wish: '日子丰盈，喜欢的东西都能带回家' },
  { word: '岁岁平安', wish: '烟火向星辰，所愿皆成真，年年有今朝' },
  { word: '万事胜意', wish: '想做的都做成，想见的都见到，比预期再好一点' },
  { word: '吉星高照', wish: '旧岁千般皆如意，新年万事定称心' },
  { word: '财源广进', wish: '努力都有回响，付出都有收成，好运滚滚来' },
  { word: '前程似锦', wish: '前路开阔，步履从容，越走越亮堂' },
  { word: '喜气盈门', wish: '家里常热闹，心里常欢喜，好事一桩接一桩' },
  { word: '花开富贵', wish: '把日子过成花，把平凡过成诗' },
  { word: '五福临门', wish: '康宁、好德、富贵、长寿、善终，一样都不少' },
  { word: '三阳开泰', wish: '旧事翻篇，从今往后全是好日子' }
]
// 彩头金额：数字大且寓意好，按稀有度分档，超大彩头更难抽到
interface LuckyAmount {
  value: number, label: string, hint: string,
  tier: 'normal' | 'big' | 'ultimate', jackpot?: boolean
}
const LUCKY_AMOUNTS: LuckyAmount[] = [
  { value: 6666.66, label: '🧧 顺顺当当', hint: '六六大顺，起步就顺', tier: 'normal' },
  { value: 8888.88, label: '🧧 开年彩头', hint: '发发发发，好运起步', tier: 'normal' },
  { value: 16888.88, label: '🧧 一路发彩头', hint: '一路发发发，顺顺当当', tier: 'normal' },
  { value: 20270, label: '🧧 2027 开年红包', hint: '新年第一天就见喜', tier: 'normal' },
  { value: 66666.66, label: '🧧 六六大顺', hint: '事事顺，处处顺', tier: 'normal' },
  { value: 88888.88, label: '🧧 大吉彩头', hint: '发到冒泡，喜气满堂', tier: 'normal' },
  { value: 99999.99, label: '🧧 长长久久', hint: '好运久久，欢喜久久', tier: 'normal' },
  { value: 131488.88, label: '🧧 一生一世发', hint: '把偏爱和好运都给你', tier: 'normal' },
  { value: 168888.88, label: '🧧 一路发到底', hint: '从头旺到尾，一路都发', tier: 'normal' },
  { value: 188888.88, label: '🧧 要发到底', hint: '年头旺到年尾，处处有回响', tier: 'normal' },
  { value: 202788.88, label: '🧧 2027 开运彩头', hint: '新岁一路旺，万事都发发', tier: 'normal' },
  { value: 288888.88, label: '🧧 双发临门', hint: '好事成双，喜气翻倍', tier: 'normal' },
  { value: 520131.4, label: '🎉 天降大彩头', hint: '愿你被爱也被好运包围', tier: 'big', jackpot: true },
  { value: 666888.88, label: '🎉 天降大彩头', hint: '又顺又发，全年高光', tier: 'big', jackpot: true },
  { value: 888888.88, label: '🎉 锦鲤大彩头', hint: '全年锦鲤附体，好运爆表', tier: 'big', jackpot: true },
  { value: 1314888.88, label: '🎉 一生一世大彩头', hint: '长长久久的好运，一次给足', tier: 'big', jackpot: true },
  { value: 2027888.88, label: '🎉 2027 巨运彩头', hint: '新岁鸿运当头，万事可期', tier: 'big', jackpot: true },
  { value: 8888888.88, label: '🎊 至尊锦鲤 · 888 万', hint: '锦鲤中的锦鲤，好运一整年', tier: 'big', jackpot: true },
  { value: 20270000, label: '🎊 年度至尊彩头 · 2027 万', hint: '万般好事，一起奔向新年', tier: 'ultimate', jackpot: true },
  { value: 88888888.88, label: '👑 全年至尊 · 8888 万', hint: '发到天际，全年都是高光', tier: 'ultimate', jackpot: true }
]

const showRedPacket = ref(false)
const redPacketOpened = ref(false)
const redPacket = ref<{
  word: string, wish: string,
  amount: number, amountLabel: string, amountHint: string, jackpot: boolean
}>({ word: '', wish: '', amount: 0, amountLabel: '', amountHint: '', jackpot: false })
const rpAmountShown = ref('0.00')
let rpAmountTimer: number | null = null

const formatAmount = (v: number) =>
  v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// 3% 年度至尊、15% 大彩头，其余为常规吉利数；按档位筛选，加档位不影响权重
const pickLuckyAmount = (): LuckyAmount => {
  const r = Math.random()
  const tier = r < 0.03 ? 'ultimate' : r < 0.18 ? 'big' : 'normal'
  const pool = LUCKY_AMOUNTS.filter(item => item.tier === tier)
  return pool[Math.floor(Math.random() * pool.length)]
}

// 金额从 0 滚动涨到目标值，还原拆红包那一下的期待感
const animateAmount = (target: number) => {
  if (rpAmountTimer) clearInterval(rpAmountTimer)
  const start = performance.now()
  const duration = 1100
  rpAmountShown.value = '0.00'
  rpAmountTimer = window.setInterval(() => {
    const p = Math.min(1, (performance.now() - start) / duration)
    const eased = 1 - Math.pow(1 - p, 3)
    rpAmountShown.value = formatAmount(target * eased)
    if (p >= 1) {
      if (rpAmountTimer) clearInterval(rpAmountTimer)
      rpAmountTimer = null
      rpAmountShown.value = formatAmount(target)
    }
  }, 28)
}

const openRedPacket = () => {
  showRedPacket.value = true
  redPacketOpened.value = false
}

const closeRedPacket = () => {
  showRedPacket.value = false
  redPacketOpened.value = false
  if (rpAmountTimer) clearInterval(rpAmountTimer)
  rpAmountTimer = null
  rpAmountShown.value = '0.00'
}

const drawRedPacket = () => {
  const word = RED_PACKETS[Math.floor(Math.random() * RED_PACKETS.length)]
  const lucky = pickLuckyAmount()
  redPacket.value = {
    word: word.word,
    wish: word.wish,
    amount: lucky.value,
    amountLabel: lucky.label,
    amountHint: lucky.hint,
    jackpot: !!lucky.jackpot
  }
  redPacketOpened.value = true
  animateAmount(lucky.value)
  fireworks?.salvo()
}

// 把抽到的吉祥话送上弹幕墙，复用现有祝福接口
const sendRedPacketWish = async () => {
  if (!danmuEnabled.value) {
    showToast('请先开启弹幕再发送祝福')
    return
  }
  blessingInput.value = `${redPacket.value.word} · ${redPacket.value.wish}`.slice(0, 50)
  closeRedPacket()
  await addBlessing()
}

const shareRedPacket = async () => {
  const content = `🧧 2027 吉祥红包 · ${redPacket.value.amountLabel} ¥${formatAmount(redPacket.value.amount)} · ${redPacket.value.word}：${redPacket.value.wish}（新年彩头，非真实金额）—— 来自 2027 云端跨年 https://rawu.xyz/`
  try {
    await navigator.clipboard.writeText(content)
    showToast('吉祥话已复制，把好运分享出去 🧧')
  } catch {
    showToast(content)
  }
}

// 红包雨：定时飘落一批小红包，点中哪个就直接拆哪个
interface RainPacket {
  id: number, left: number, delay: number, duration: number, size: number, rotate: number
}
const rainPackets = ref<RainPacket[]>([])
let rainPacketSeed = 0
let rainScheduleTimer: number | null = null
let rainCleanupTimer: number | null = null

const clearRainPackets = () => {
  rainPackets.value = []
  if (rainCleanupTimer) clearTimeout(rainCleanupTimer)
  rainCleanupTimer = null
}

const startRedPacketRain = (count = 11) => {
  // 沉浸模式只保留一个按钮，不飘红包、不弹提示
  if (isImmersiveMode.value) return
  clearRainPackets()
  // 系统开启「减少动态效果」时只飘少量、放慢速度
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const total = reduced ? Math.min(count, 5) : count
  const list: RainPacket[] = []
  for (let i = 0; i < total; i++) {
    list.push({
      id: ++rainPacketSeed,
      left: 3 + Math.random() * 93,
      delay: Math.random() * 2.6,
      duration: 6 + Math.random() * 4,
      size: 0.72 + Math.random() * 0.5,
      rotate: -16 + Math.random() * 32
    })
  }
  rainPackets.value = list
  // 一轮飘完自动清空，避免 DOM 常驻
  const maxEnd = Math.max(...list.map(p => p.delay + p.duration)) * 1000 + 900
  rainCleanupTimer = window.setTimeout(clearRainPackets, maxEnd)
  showToast('🧧 红包雨来啦，点中红包拆彩头！')
}

const catchRainPacket = (p: RainPacket) => {
  if (isImmersiveMode.value) return
  rainPackets.value = rainPackets.value.filter(item => item.id !== p.id)
  showRedPacket.value = true
  drawRedPacket()
}

// 首次约 35 秒后，之后每 35~90 秒随机来一阵
const scheduleRedPacketRain = () => {
  if (rainScheduleTimer) clearTimeout(rainScheduleTimer)
  const wait = 35000 + Math.random() * 55000
  rainScheduleTimer = window.setTimeout(() => {
    if (!isImmersiveMode.value) startRedPacketRain()
    scheduleRedPacketRain()
  }, wait)
}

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

  // 真实零点还没到：若此前被测试模式（T 键）切到庆祝态，这里自动恢复倒计时
  if (isNewYear.value) {
    isNewYear.value = false
    fireworks?.setIntensity(0)
    showToast('演示结束，已回到真实倒计时')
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
  // 只走上、下两条轨道，避开中央标题与倒计时区域
  const upper = Math.random() < 0.5
  const top = upper ? Math.random() * 22 + 6 : Math.random() * 20 + 72

  const blessing: Blessing = {
    id: data.id,
    text: data.text,
    top: top,
    duration: Math.random() * 4 + 14, // 14-18 秒，滚动更舒缓
    color: data.color,
    nickname: data.nickname
  }

  // 超出上限时移除最旧的一条，保证标题与倒计时不被盖住
  if (blessings.value.length >= MAX_DANMU) {
    blessings.value.shift()
  }
  blessings.value.push(blessing)

  later(() => {
    const index = blessings.value.findIndex(b => b.id === blessing.id)
    if (index > -1) {
      blessings.value.splice(index, 1)
    }
  }, blessing.duration * 1000)
}

// 添加弹幕
const addBlessing = async () => {
  if (sendingBlessing.value) return

  // 验证祝福内容
  if (!blessingInput.value.trim()) {
    showToast('请先写下你的祝福～')
    return
  }
  if (blessingInput.value.trim().length > 50) {
    showToast('祝福最多 50 个字')
    return
  }

  // 全站统一署名：随机昵称或用户自定义昵称
  const nickname = activeNickname()

  const color = blessingColors[Math.floor(Math.random() * blessingColors.length)]

  sendingBlessing.value = true
  try {
    const response: any = await $fetch('/api/blessings', {
      method: 'POST',
      body: {
        text: blessingInput.value,
        color: color,
        nickname: nickname,
        client_id: myClientId.value
      }
    })

    if (response.success && response.data) {
      // 弹幕关闭时只入库，不上墙
      if (danmuEnabled.value) {
        showBlessing({
          id: response.data.id,
          text: response.data.text,
          color: response.data.color,
          nickname: response.data.nickname
        })
      }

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
      showToast('祝福已上墙 🎊')
      // 祝福发送成功，放一发烟花作为反馈
      fireworks?.launch()
    } else {
      showToast(response?.error || '发送失败，请稍后再试')
    }
  } catch (error) {
    console.error('发送祝福失败:', error)
    showToast('发送失败，请稍后再试')
  } finally {
    sendingBlessing.value = false
  }
}

// 切换祝福表单显示
const toggleBlessingForm = () => {
  if (!danmuEnabled.value) {
    showToast('请先开启弹幕再发送祝福')
    return
  }
  showBlessingForm.value = !showBlessingForm.value
}

// 切换历史祝福面板（与留言板、聊天区互斥；不再依赖弹幕开关）
const toggleHistoryPanel = () => showHistoryPanel.value ? closePanels() : openPanel('history')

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
    // 每批只取 1 条，配合 3.4 秒间隔与 14-18 秒滚动，同屏稳定在 4~5 条
    const limit = 1
    const response = await $fetch(`/api/blessings/random?limit=${limit}`) as BlessingResponse & { data: Array<{ id: number, text: string, color: string, nickname?: string }> }
    if (response.success && response.data && response.data.length > 0) {
      // 随机延迟显示每条弹幕，避免同时出现
      response.data.forEach((blessing, index) => {
        later(() => {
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

  // 每 3.4 秒播放一条，节奏舒缓不挡内容
  const playNext = () => {
    autoPlayBlessings()
    autoPlayInterval = setTimeout(playNext, 3400)
  }

  autoPlayInterval = setTimeout(playNext, 3400)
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
    // 取消所有挂起的延迟弹幕，避免关闭后又冒出来
    clearDanmuTimers()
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
    // 进入沉浸：收起全部面板与弹层，清空正在飘的红包并暂停自动红包雨
    showBlessingForm.value = false
    closePanels()
    showTrackPanel.value = false
    settingsOpen.value = false
    closeRedPacket()
    clearRainPackets()
    if (rainScheduleTimer) clearTimeout(rainScheduleTimer)
    rainScheduleTimer = null
  } else {
    // 退出沉浸：恢复自动红包雨
    scheduleRedPacketRain()
  }
}

const handleKeyPress = (event: KeyboardEvent) => {
  // 输入祝福时不要误触发快捷键
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, [contenteditable="true"]')) return

  const key = event.key.toLowerCase()
  // 沉浸模式下只保留 M（退出沉浸），避免键盘绕过沉浸态打开面板或弹层
  if (isImmersiveMode.value && key !== 'm') return
  if (key === 't') {
    testEnd()
  }
  if (key === 'm') {
    toggleImmersiveMode()
  }
  if (key === 's') {
    toggleSettings()
  }
  if (key === 'f') {
    launchFirework()
  }
  if (key === 'r') {
    openRedPacket()
  }
  if (key === 'y') {
    startRedPacketRain()
  }
  if (key === 'b') {
    toggleBoardPanel()
  }
  if (key === 'c') {
    toggleChatPanel()
  }
}

let countdownInterval: ReturnType<typeof setInterval> | null = null

// 后台标签页暂停所有轮询，回到前台按当前面板状态恢复，省掉大量无效 D1 读
const pauseBackgroundTasks = () => {
  stopAutoPlay()
  stopHistoryPolling()
  stopBoardPolling()
  stopChatPolling()
  stopPresence()
}

const resumeBackgroundTasks = () => {
  if (document.hidden) return
  if (danmuEnabled.value) startAutoPlay()
  if (showHistoryPanel.value) startHistoryPolling()
  if (showBoardPanel.value) { startBoardPolling(); pollBoardLatest() }
  if (showChatPanel.value) { startChatPolling(); pollChatMessages() }
  startPresence()
}

const handleVisibilityChange = () => {
  if (document.hidden) pauseBackgroundTasks()
  else resumeBackgroundTasks()
}

onMounted(() => {
  // 客户端标识 + 恢复昵称：自定义模式读回自定义名，其余沿用已生成的随机昵称
  myClientId.value = getClientId()
  if (nicknameMode.value === 'custom') {
    const savedCustom = (localStorage.getItem(NICKNAME_STORAGE_KEY) || '').trim().slice(0, 20)
    if (savedCustom) {
      customNickname.value = savedCustom
      nicknameInput.value = savedCustom
    } else {
      nicknameMode.value = 'random'
      nicknameInput.value = randomNickname.value
    }
  }

  // 初始化烟花引擎（放在倒计时之前，保证后续 watch 能拿到实例）
  if (fireworksCanvas.value) {
    fireworks = createFireworks(fireworksCanvas.value)
  }

  updateCountdown()
  countdownInterval = setInterval(updateCountdown, 1000)
  window.addEventListener('keydown', handleKeyPress)
  window.addEventListener('pointerdown', onStagePointerDown)
  document.addEventListener('visibilitychange', handleVisibilityChange)

  // 零点之后才打开页面时，watch 不会触发，这里补一次齐射与红包雨
  if (isNewYear.value) {
    fireworks?.celebrate()
    startRedPacketRain(20)
  }

  // 红包雨：过一会儿自动来一阵
  scheduleRedPacketRain()

  // 启动弹幕自动播放
  startAutoPlay()

  // 在线人数心跳
  startPresence()

  // 带 ?wish= 的专属祝福链接：打开即展示祝福卡
  const params = new URLSearchParams(window.location.search)
  const wish = params.get('wish')
  if (wish) {
    wishCard.value = {
      text: wish.slice(0, 50),
      from: (params.get('from') || activeNickname()).slice(0, 20)
    }
  }

  // 在后台标签页里被打开时不要立刻开始打接口
  if (document.hidden) pauseBackgroundTasks()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
  window.removeEventListener('pointerdown', onStagePointerDown)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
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
  // 停止三个共聚面板的轮询
  stopHistoryPolling()
  stopBoardPolling()
  stopChatPolling()
  // 清掉所有挂起的延迟弹幕与提示
  clearDanmuTimers()
  if (toastTimer) clearTimeout(toastTimer)
  if (rpAmountTimer) clearInterval(rpAmountTimer)
  if (rainScheduleTimer) clearTimeout(rainScheduleTimer)
  clearRainPackets()
  if (presenceTimer) clearInterval(presenceTimer)
  bgm?.destroy()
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

/* 页面内轻提示：替代 alert，不打断烟花与倒数 */
.toast-message {
  position: fixed;
  left: 50%;
  bottom: 6.5rem;
  transform: translateX(-50%);
  z-index: 260;
  padding: 0.7rem 1.4rem;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(107, 15, 36, 0.94), rgba(43, 10, 18, 0.94));
  border: 1px solid rgba(255, 215, 0, 0.55);
  box-shadow: 0 6px 26px rgba(0, 0, 0, 0.35), 0 0 18px rgba(255, 215, 0, 0.18);
  color: #FFF3D6;
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
  -webkit-font-smoothing: antialiased;
  white-space: nowrap;
  pointer-events: none;
  animation: toastIn 0.28s ease-out;
}

@keyframes toastIn {
  from { opacity: 0; transform: translate(-50%, 12px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

.blessing-submit-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

/* 顶部工具栏：六个功能合成一排，居中且窄屏自动换行 */
.control-dock {
  position: fixed;
  top: 1.1rem;
  left: 0.5rem;
  right: 0.5rem;
  z-index: 1000;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.45rem;
  background: rgba(20, 4, 9, 0.9);
  border: 1px solid rgba(255, 215, 0, 0.45);
  border-radius: 22px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
}
/* 收起态：常驻三个按钮，胶囊形小工具条 */
.control-dock.dock-collapsed { border-radius: 999px; }
/* 沉浸态：收回右上角，只留一个退出按钮，去掉面板底 */
.control-dock.dock-immersive {
  top: 2rem;
  left: auto;
  right: 2rem;
  width: max-content;
  padding: 0;
  background: none;
  border: none;
  box-shadow: none;
  border-radius: 0;
}
.dock-group { position: relative; }

.dock-btn {
  display: block;
  box-sizing: border-box;
  width: auto;
  min-width: 0;
  padding: 0.55rem 0.95rem;
  background: rgba(20, 4, 9, 0.95);
  border: 1.5px solid rgba(255, 215, 0, 0.55);
  border-radius: 50px;
  color: #FFF3D6;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.3px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
  -webkit-font-smoothing: antialiased;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.22);
}

.dock-btn:hover {
  background: rgba(198, 22, 29, 0.72);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.3), 0 6px 20px rgba(0, 0, 0, 0.3);
}

.dock-btn-primary,
.dock-btn-immersive {
  background: rgba(120, 12, 24, 0.95);
  border-color: rgba(255, 215, 0, 0.8);
}

.dock-btn-active {
  background: rgba(150, 15, 28, 0.95);
  border-color: #FFD700;
}

.dock-btn-settings {
  background: rgba(120, 12, 24, 0.95);
  border-color: #FFD700;
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.28);
}

.dock-btn-redpacket {
  background: linear-gradient(135deg, rgba(198, 22, 29, 0.97), rgba(139, 15, 30, 0.97));
  border-color: #FFD700;
  box-shadow: 0 0 18px rgba(255, 215, 0, 0.28), 0 4px 15px rgba(0, 0, 0, 0.25);
  animation: rpBtnSway 4s ease-in-out infinite;
}

.dock-btn-redpacket:hover {
  animation-play-state: paused;
  background: linear-gradient(135deg, #E63946, #A8121F);
  box-shadow: 0 0 28px rgba(255, 215, 0, 0.6), 0 6px 20px rgba(0, 0, 0, 0.3);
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
  font-size: 1.15rem;
  font-weight: 700;
  /* 只做合成层位移，避免逐帧重排造成文字亚像素发虚 */
  animation: slideLeft linear;
  will-change: transform;
  backface-visibility: hidden;
  transform: translateX(0);
  padding: 0.45rem 0.95rem;
  background: rgba(24, 5, 11, 0.93);
  border: 1px solid rgba(255, 215, 0, 0.55);
  border-radius: 20px;
  box-shadow: 0 2px 14px rgba(0, 0, 0, 0.55);
  letter-spacing: 0.5px;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.blessing-nickname {
  opacity: 0.92;
  font-size: 0.78em;
  font-weight: 600;
}

@keyframes slideLeft {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100vw - 100%)); }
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
  background: rgba(20, 4, 9, 0.95);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFF3D6;
  border-radius: 50px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
  -webkit-font-smoothing: antialiased;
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

/* 底部左侧共聚入口：历史祝福 / 留言板 / 聊天区 */
.bottom-left-dock {
  position: fixed;
  bottom: 2rem;
  left: 2rem;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  max-width: calc(100vw - 14rem);
}

.corner-btn {
  padding: 0.75rem 1.1rem;
  background: rgba(20, 4, 9, 0.95);
  border: 1.5px solid rgba(255, 215, 0, 0.65);
  color: #FFF3D6;
  border-radius: 50px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 700;
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
  -webkit-font-smoothing: antialiased;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.corner-btn:hover {
  background: rgba(198, 22, 29, 0.68);
  border-color: #FFD700;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.corner-btn-active {
  background: rgba(150, 15, 28, 0.95);
  border-color: #FFD700;
}

/* 祝福输入表单：紧凑三行，昵称先生成再允许自己改 */
.blessing-form {
  position: fixed;
  bottom: 5.2rem;
  right: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  z-index: 1000;
  animation: slideInUp 0.3s ease-out;
}

.nickname-row {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.nickname-row .nickname-input {
  flex: 1;
  min-width: 0;
  width: auto;
}

.nickname-roll-btn,
.nickname-mode-chip {
  flex: none;
  height: 34px;
  padding: 0 0.55rem;
  border: 1.5px solid rgba(212, 175, 55, 0.75);
  border-radius: 12px;
  background: rgba(43, 10, 18, 0.86);
  color: #FFE9A8;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.nickname-mode-chip {
  color: #FFD700;
  border-color: rgba(255, 215, 0, 0.65);
}

.nickname-mode-custom { background: rgba(198, 22, 29, 0.92); }

.nickname-roll-btn:hover,
.nickname-mode-chip:hover {
  background: #C8161D;
  border-color: #FFD700;
}

.blessing-actions {
  display: flex;
  gap: 0.35rem;
}

.blessing-input {
  box-sizing: border-box;
  padding: 0.5rem 0.85rem;
  background: rgba(255, 246, 229, 0.95);
  backdrop-filter: blur(10px);
  border: 1.5px solid rgba(212, 175, 55, 0.75);
  border-radius: 14px;
  font-size: 0.88rem;
  color: #4A0E1E;
  width: 250px;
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
  flex: 1;
  padding: 0.5rem 1rem;
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  border: 1.5px solid #FFD700;
  border-radius: 14px;
  color: #FFE9A8;
  font-size: 0.85rem;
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

/* 专属祝福链接按钮 */
.blessing-share-btn {
  padding: 0.5rem 0.8rem;
  background: rgba(43, 10, 18, 0.72);
  border: 1.5px solid rgba(255, 215, 0, 0.55);
  border-radius: 14px;
  color: #FFE9A8;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.blessing-share-btn:hover {
  background: rgba(198, 22, 29, 0.85);
  border-color: #FFD700;
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.35);
}

/* 在线共聚人数胶囊 */
.online-badge {
  position: fixed;
  /* 放底部中间：避开弹幕上下两条轨道与左右底部按钮 */
  bottom: 1.2rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 900;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  background: rgba(20, 4, 9, 0.92);
  border: 1px solid rgba(255, 215, 0, 0.5);
  color: #FFF3D6;
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.9);
  -webkit-font-smoothing: antialiased;
  white-space: nowrap;
  pointer-events: none;
}

.online-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #FFD700;
  box-shadow: 0 0 8px #FFD700;
  animation: onlinePulse 1.8s ease-in-out infinite;
}

@keyframes onlinePulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.75); }
}

/* 专属祝福卡 */
.wish-card-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(20, 4, 8, 0.72);
  backdrop-filter: blur(6px);
  animation: wishFade 0.35s ease-out;
}

.wish-card {
  position: relative;
  width: min(90vw, 440px);
  padding: 3rem 2.2rem 2.2rem;
  text-align: center;
  overflow: hidden;
  border-radius: 20px;
  background: linear-gradient(155deg, rgba(107, 15, 36, 0.96), rgba(43, 10, 18, 0.97));
  border: 2px solid rgba(255, 215, 0, 0.7);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.55), inset 0 0 40px rgba(255, 215, 0, 0.08), 0 0 30px rgba(255, 215, 0, 0.16);
  animation: wishIn 0.45s cubic-bezier(.2, .9, .3, 1.2);
}

.wish-card-year {
  position: absolute;
  top: -18px;
  right: -6px;
  font-size: 6rem;
  font-weight: 900;
  color: rgba(255, 215, 0, 0.07);
  line-height: 1;
  pointer-events: none;
}

.wish-card-label {
  color: #FFC93C;
  font-size: 0.85rem;
  letter-spacing: 3px;
  margin-bottom: 1.4rem;
}

.wish-card-text {
  color: #FFE9A8;
  font-size: 1.4rem;
  line-height: 1.8;
  text-shadow: 0 0 18px rgba(255, 215, 0, 0.35);
  margin-bottom: 1.4rem;
  word-break: break-word;
}

.wish-card-from {
  color: #F9E4B7;
  font-size: 0.95rem;
  opacity: 0.85;
  margin-bottom: 2rem;
}

.wish-card-btn {
  padding: 0.75rem 1.8rem;
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  border: 2px solid #FFD700;
  border-radius: 999px;
  color: #FFE9A8;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.wish-card-btn:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 0 24px rgba(255, 215, 0, 0.5);
}

@keyframes wishFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes wishIn {
  from { opacity: 0; transform: translateY(24px) scale(0.94); }
  to { opacity: 1; transform: none; }
}

/* 缓慢飘落的金粉，衬托红金夜空 */
.gold-dust {
  position: fixed;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}

.gold-dust span {
  position: absolute;
  top: -10%;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #FFD700;
  box-shadow: 0 0 6px #FFD700;
  opacity: 0;
  animation: dustFall linear infinite;
}

@keyframes dustFall {
  0% { opacity: 0; transform: translate(0, 0); }
  10% { opacity: 0.7; }
  90% { opacity: 0.45; }
  100% { opacity: 0; transform: translate(30px, 110vh); }
}

.gold-dust span:nth-child(1) { left: 4%; animation-duration: 9s; animation-delay: -1s; }
.gold-dust span:nth-child(2) { left: 11%; animation-duration: 12s; animation-delay: -5s; }
.gold-dust span:nth-child(3) { left: 18%; animation-duration: 10s; animation-delay: -8s; }
.gold-dust span:nth-child(4) { left: 24%; animation-duration: 14s; animation-delay: -3s; }
.gold-dust span:nth-child(5) { left: 31%; animation-duration: 11s; animation-delay: -7s; }
.gold-dust span:nth-child(6) { left: 37%; animation-duration: 13s; animation-delay: -2s; }
.gold-dust span:nth-child(7) { left: 43%; animation-duration: 9.5s; animation-delay: -9s; }
.gold-dust span:nth-child(8) { left: 49%; animation-duration: 12.5s; animation-delay: -4s; }
.gold-dust span:nth-child(9) { left: 55%; animation-duration: 10.5s; animation-delay: -6s; }
.gold-dust span:nth-child(10) { left: 61%; animation-duration: 14s; animation-delay: -1s; }
.gold-dust span:nth-child(11) { left: 67%; animation-duration: 11.5s; animation-delay: -10s; }
.gold-dust span:nth-child(12) { left: 73%; animation-duration: 9s; animation-delay: -3s; }
.gold-dust span:nth-child(13) { left: 79%; animation-duration: 13s; animation-delay: -8s; }
.gold-dust span:nth-child(14) { left: 85%; animation-duration: 10s; animation-delay: -5s; }
.gold-dust span:nth-child(15) { left: 91%; animation-duration: 12s; animation-delay: -2s; }
.gold-dust span:nth-child(16) { left: 96%; animation-duration: 11s; animation-delay: -7s; }
.gold-dust span:nth-child(17) { left: 15%; animation-duration: 15s; animation-delay: -12s; }
.gold-dust span:nth-child(18) { left: 88%; animation-duration: 15s; animation-delay: -11s; }

/* 曲库选择面板 */
.track-panel {
  position: absolute;
  top: calc(100% + 0.6rem);
  left: 50%;
  transform: translateX(-50%);
  z-index: 1001;
  width: 320px;
  max-height: 62vh;
  display: flex;
  flex-direction: column;
  background: rgba(43, 10, 18, 0.94);
  backdrop-filter: blur(12px);
  border: 1.5px solid rgba(255, 215, 0, 0.55);
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
  overflow: hidden;
}

.track-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid rgba(255, 215, 0, 0.25);
  color: #FFE9A8;
  font-size: 0.9rem;
}

.track-panel-close {
  background: none;
  border: none;
  color: #FFE9A8;
  cursor: pointer;
  font-size: 0.9rem;
}

.track-panel-body {
  overflow-y: auto;
  padding: 0.5rem 0.6rem 0.8rem;
}

.track-group-title {
  padding: 0.6rem 0.5rem 0.3rem;
  color: #FFD700;
  font-size: 0.78rem;
  letter-spacing: 1px;
}

.track-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  text-align: left;
  padding: 0.5rem 0.6rem;
  margin-bottom: 0.25rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid transparent;
  border-radius: 10px;
  color: #F9E4B7;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.track-item:hover {
  background: rgba(198, 22, 29, 0.5);
  border-color: rgba(255, 215, 0, 0.5);
}

.track-item-active {
  background: rgba(198, 22, 29, 0.55);
  border-color: #FFD700;
}

.track-item-index {
  flex: 0 0 1.4rem;
  text-align: center;
  color: #FFD700;
  font-family: monospace;
}

.track-item-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.track-panel-foot {
  padding: 0.5rem 1rem;
  border-top: 1px solid rgba(255, 215, 0, 0.2);
  color: #F9E4B7;
  opacity: 0.65;
  font-size: 0.7rem;
}

/* 零点后新年签 */
.fortune-btn {
  margin-top: 2rem;
  padding: 0.8rem 1.8rem;
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  border: 2px solid #FFD700;
  border-radius: 999px;
  color: #FFE9A8;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.fortune-btn:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 0 24px rgba(255, 215, 0, 0.5);
}

.fortune-card {
  margin: 1.6rem auto 0;
  width: min(90vw, 380px);
  padding: 1.6rem 1.4rem;
  border-radius: 16px;
  background: linear-gradient(155deg, rgba(107, 15, 36, 0.9), rgba(43, 10, 18, 0.94));
  border: 1.5px solid rgba(255, 215, 0, 0.6);
  box-shadow: 0 10px 36px rgba(0, 0, 0, 0.4), inset 0 0 30px rgba(255, 215, 0, 0.07);
  animation: wishIn 0.4s ease-out;
}

.fortune-grade {
  color: #FFD700;
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 4px;
  margin-bottom: 0.8rem;
  text-shadow: 0 0 18px rgba(255, 215, 0, 0.5);
}

.fortune-text {
  color: #FFE9A8;
  font-size: 1.05rem;
  line-height: 1.7;
  margin-bottom: 1.3rem;
}

.fortune-copy-btn {
  padding: 0.55rem 1.3rem;
  background: rgba(43, 10, 18, 0.7);
  border: 1.5px solid rgba(255, 215, 0, 0.6);
  border-radius: 999px;
  color: #FFE9A8;
  font-size: 0.88rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.fortune-copy-btn:hover {
  background: rgba(198, 22, 29, 0.8);
  border-color: #FFD700;
}

@media (max-width: 768px) {
  .control-dock {
    top: 0.5rem;
    left: 0.5rem;
    right: 0.5rem;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.4rem;
    border-radius: 18px;
  }
  .control-dock.dock-collapsed { border-radius: 999px; }
  .control-dock.dock-immersive {
    top: 0.5rem;
    left: auto;
    right: 0.5rem;
    width: max-content;
    padding: 0;
    border-radius: 0;
  }
  .dock-btn {
    padding: 0.45rem 0.72rem;
    font-size: 0.72rem;
  }
  .track-panel {
    position: fixed;
    top: 5.4rem;
    left: 0.5rem;
    right: 0.5rem;
    width: auto;
    max-height: 56vh;
    transform: none;
  }
  .online-badge { bottom: 1rem; }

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
    /* 抬到左下共聚按钮之上，避免表单盖住「历史祝福 / 留言板 / 聊天区」 */
    bottom: 6.2rem;
    right: 0.5rem;
    left: auto;
    max-width: 330px;
    flex-direction: column;
    gap: 0.3rem;
  }

  .blessing-input {
    width: 100%;
    padding: 0.45rem 0.7rem;
    font-size: 0.82rem;
  }

  .nickname-input {
    font-size: 0.82rem;
  }

  .nickname-roll-btn,
  .nickname-mode-chip {
    height: 30px;
    padding: 0 0.45rem;
    font-size: 0.72rem;
  }

  .blessing-submit-btn {
    padding: 0.45rem 0.9rem;
    font-size: 0.82rem;
  }

  .blessing-share-btn {
    padding: 0.45rem 0.7rem;
    font-size: 0.76rem;
  }

  .bottom-left-dock {
    bottom: 3.5rem;
    left: 0.5rem;
    right: 0.5rem;
    justify-content: center;
    gap: 0.35rem;
    max-width: none;
  }

  .corner-btn {
    padding: 0.5rem 0.75rem;
    font-size: 0.75rem;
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

  .redpacket-sealed {
    height: 340px;
  }

  .rp-amount {
    font-size: 2.15rem;
  }

  .rp-word {
    font-size: 1.5rem;
    letter-spacing: 4px;
    text-indent: 4px;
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

@keyframes rpBtnSway {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-1.2deg); }
  75% { transform: rotate(1.2deg); }
}

/* 吉祥红包弹层 */
.redpacket-overlay {
  position: fixed;
  inset: 0;
  z-index: 2100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(20, 4, 8, 0.78);
  backdrop-filter: blur(6px);
  animation: wishFade 0.3s ease-out;
}

.redpacket-close {
  position: fixed;
  top: 1.4rem;
  right: 1.6rem;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  background: rgba(43, 10, 18, 0.8);
  border: 1.5px solid rgba(255, 215, 0, 0.6);
  color: #FFE9A8;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.redpacket-close:hover {
  background: rgba(198, 22, 29, 0.85);
  border-color: #FFD700;
}

.redpacket-stage {
  position: relative;
  display: flex;
  justify-content: center;
  width: min(90vw, 400px);
}

.redpacket-halo {
  position: absolute;
  inset: -70px;
  background: radial-gradient(circle, rgba(255, 215, 0, 0.24) 0%, transparent 65%);
  pointer-events: none;
  animation: rpHalo 3.2s ease-in-out infinite;
}

@keyframes rpHalo {
  0%, 100% { opacity: 0.55; transform: scale(0.95); }
  50% { opacity: 1; transform: scale(1.08); }
}

/* 未拆开的红包封套 */
.redpacket-sealed {
  position: relative;
  width: min(84vw, 320px);
  height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding-bottom: 2.4rem;
  overflow: hidden;
  border-radius: 18px;
  background: linear-gradient(160deg, #E23A32 0%, #C8161D 45%, #8B0F1E 100%);
  border: 2px solid rgba(255, 215, 0, 0.85);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55), inset 0 0 40px rgba(255, 215, 0, 0.12), 0 0 40px rgba(198, 22, 29, 0.45);
  cursor: pointer;
  animation: rpFloat 3.6s ease-in-out infinite;
}

@keyframes rpFloat {
  0% { opacity: 0; transform: translateY(24px) scale(0.94); }
  12% { opacity: 1; transform: none; }
  56% { transform: translateY(-9px); }
  100% { opacity: 1; transform: none; }
}

.redpacket-flap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 150px;
  background: linear-gradient(170deg, #F0574A, #C8161D);
  border-bottom: 2px solid rgba(255, 215, 0, 0.75);
  border-radius: 18px 18px 50% 50% / 18px 18px 32% 32%;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.redpacket-flap::after {
  content: '';
  position: absolute;
  inset: 12px;
  border: 1px solid rgba(255, 215, 0, 0.32);
  border-radius: 12px 12px 45% 45%;
}

.redpacket-seal {
  position: absolute;
  top: 112px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #FFE9A8, #FFD700 55%, #C89B20);
  border: 3px solid rgba(139, 15, 30, 0.4);
  color: #8B0F1E;
  font-size: 2.4rem;
  font-weight: 900;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35), 0 0 22px rgba(255, 215, 0, 0.6);
}

.redpacket-sealed-label {
  color: #FFE9A8;
  font-size: 1rem;
  letter-spacing: 2px;
  margin-bottom: 0.7rem;
  text-shadow: 0 0 14px rgba(255, 215, 0, 0.45);
}

.redpacket-open-hint {
  color: rgba(255, 233, 168, 0.78);
  font-size: 0.8rem;
  letter-spacing: 1px;
  animation: pulse 2s ease-in-out infinite;
}

/* 拆开后的吉祥话 */
.redpacket-result {
  position: relative;
  width: min(90vw, 400px);
  padding: 2.6rem 1.8rem 2rem;
  text-align: center;
  overflow: hidden;
  border-radius: 20px;
  background: linear-gradient(155deg, #8B0F1E 0%, #5A0A18 55%, #2B0A12 100%);
  border: 2px solid rgba(255, 215, 0, 0.8);
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.6), inset 0 0 50px rgba(255, 215, 0, 0.1), 0 0 36px rgba(255, 215, 0, 0.2);
  animation: rpReveal 0.6s cubic-bezier(.2, .9, .3, 1.2);
}

@keyframes rpReveal {
  from { opacity: 0; transform: scale(0.6) rotate(-6deg); }
  60% { transform: scale(1.04) rotate(1deg); }
  to { opacity: 1; transform: none; }
}

.rp-label {
  color: #FFC93C;
  font-size: 0.85rem;
  letter-spacing: 3px;
  margin-bottom: 1rem;
}

/* 大吉大利的彩头金额 */
.rp-amount-tag {
  display: inline-block;
  margin-bottom: 0.55rem;
  padding: 0.25rem 0.9rem;
  border: 1px solid rgba(255, 215, 0, 0.55);
  border-radius: 999px;
  background: rgba(255, 215, 0, 0.08);
  color: #FFC93C;
  font-size: 0.78rem;
  letter-spacing: 1px;
}

.rp-amount {
  font-size: 3.1rem;
  font-weight: 900;
  line-height: 1.15;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(180deg, #FFF3C4 0%, #FFD700 55%, #D4A017 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  filter: drop-shadow(0 0 18px rgba(255, 215, 0, 0.55));
  margin-bottom: 0.3rem;
}

.rp-currency {
  font-size: 0.55em;
  vertical-align: 0.18em;
  margin-right: 0.12em;
}

.rp-amount-jackpot {
  animation: rpJackpot 1.6s ease-in-out infinite;
}

/* 千万级长数字自动缩小，避免被卡片裁掉 */
.rp-amount-long {
  font-size: 2.2rem;
}

/* 亿级超长数字再缩一档 */
.rp-amount-huge {
  font-size: 1.75rem;
}

@keyframes rpJackpot {
  0%, 100% { filter: drop-shadow(0 0 16px rgba(255, 215, 0, 0.5)); transform: scale(1); }
  50% { filter: drop-shadow(0 0 34px rgba(255, 215, 0, 0.95)); transform: scale(1.05); }
}

.rp-amount-hint {
  color: #F9E4B7;
  opacity: 0.85;
  font-size: 0.83rem;
  letter-spacing: 1px;
  margin-bottom: 0.2rem;
}

.rp-disclaimer {
  margin-top: 1rem;
  color: rgba(249, 228, 183, 0.42);
  font-size: 0.68rem;
  letter-spacing: 0.3px;
}

.rp-word {
  color: #FFE9A8;
  font-size: 1.9rem;
  font-weight: 900;
  letter-spacing: 6px;
  text-indent: 6px;
  text-shadow: 0 0 24px rgba(255, 215, 0, 0.6);
  margin-bottom: 0.8rem;
}

.rp-divider {
  width: 120px;
  height: 1px;
  margin: 0 auto 0.9rem;
  background: linear-gradient(90deg, transparent, #FFD700, transparent);
}

.rp-wish {
  color: #FFE9A8;
  font-size: 1.05rem;
  line-height: 1.8;
  margin-bottom: 0.7rem;
}

.rp-from {
  color: #F9E4B7;
  opacity: 0.8;
  font-size: 0.85rem;
  margin-bottom: 1.8rem;
}

.rp-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  justify-content: center;
  margin-bottom: 1rem;
}

.rp-btn {
  padding: 0.6rem 1.1rem;
  background: rgba(43, 10, 18, 0.7);
  border: 1.5px solid rgba(255, 215, 0, 0.6);
  border-radius: 999px;
  color: #FFE9A8;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.rp-btn:hover {
  background: rgba(198, 22, 29, 0.85);
  border-color: #FFD700;
  box-shadow: 0 0 16px rgba(255, 215, 0, 0.35);
}

.rp-btn-main {
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  border-color: #FFD700;
}

.rp-done {
  background: none;
  border: none;
  color: rgba(249, 228, 183, 0.65);
  font-size: 0.8rem;
  cursor: pointer;
  transition: color 0.3s ease;
}

.rp-done:hover { color: #FFD700; }

.rp-coin {
  position: absolute;
  top: -30px;
  color: #FFD700;
  font-size: 1.1rem;
  font-weight: 700;
  text-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
  pointer-events: none;
  opacity: 0;
  animation: rpCoinFall 3.2s linear infinite;
}

@keyframes rpCoinFall {
  0% { opacity: 0; transform: translateY(-10px) rotate(0deg); }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translateY(480px) rotate(360deg); }
}

.rp-coin:nth-child(1) { left: 6%; animation-delay: -0.2s; animation-duration: 3.1s; }
.rp-coin:nth-child(2) { left: 14%; animation-delay: -1.4s; animation-duration: 3.8s; }
.rp-coin:nth-child(3) { left: 23%; animation-delay: -2.6s; animation-duration: 3.4s; }
.rp-coin:nth-child(4) { left: 32%; animation-delay: -0.9s; animation-duration: 4.1s; }
.rp-coin:nth-child(5) { left: 41%; animation-delay: -3.1s; animation-duration: 3.5s; }
.rp-coin:nth-child(6) { left: 50%; animation-delay: -1.9s; animation-duration: 3.9s; }
.rp-coin:nth-child(7) { left: 59%; animation-delay: -0.5s; animation-duration: 3.3s; }
.rp-coin:nth-child(8) { left: 68%; animation-delay: -2.2s; animation-duration: 4.2s; }
.rp-coin:nth-child(9) { left: 77%; animation-delay: -1.1s; animation-duration: 3.6s; }
.rp-coin:nth-child(10) { left: 85%; animation-delay: -2.9s; animation-duration: 3.2s; }
.rp-coin:nth-child(11) { left: 92%; animation-delay: -0.7s; animation-duration: 4s; }
.rp-coin:nth-child(12) { left: 36%; animation-delay: -3.5s; animation-duration: 3.7s; }

/* 红包雨：错峰飘落的小红包 */
.redpacket-rain {
  position: fixed;
  inset: 0;
  z-index: 200;
  pointer-events: none;
  overflow: hidden;
}

.rain-packet {
  position: absolute;
  top: -100px;
  width: 52px;
  height: 68px;
  pointer-events: auto;
  cursor: pointer;
  opacity: 0;
  border-radius: 8px;
  background: linear-gradient(160deg, #E23A32 0%, #C8161D 45%, #8B0F1E 100%);
  border: 1.5px solid rgba(255, 215, 0, 0.9);
  box-shadow: 0 0 18px rgba(255, 215, 0, 0.4), 0 6px 18px rgba(0, 0, 0, 0.35), inset 0 0 12px rgba(255, 215, 0, 0.12);
  transform: scale(var(--rp-scale)) rotate(var(--rp-rotate));
  animation-name: rainFall;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  will-change: transform;
  transition: filter 0.2s ease, box-shadow 0.2s ease;
}

@keyframes rainFall {
  0% { opacity: 0; transform: translate3d(0, -100px, 0) scale(var(--rp-scale)) rotate(var(--rp-rotate)); }
  8% { opacity: 1; }
  90% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(26px, 105vh, 0) scale(var(--rp-scale)) rotate(var(--rp-rotate)); }
}

.rain-packet:hover {
  filter: brightness(1.2);
  box-shadow: 0 0 30px rgba(255, 215, 0, 0.85), 0 6px 18px rgba(0, 0, 0, 0.35);
}

.rain-packet-flap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 26px;
  background: linear-gradient(170deg, #F0574A, #C8161D);
  border-bottom: 1.5px solid rgba(255, 215, 0, 0.7);
  border-radius: 8px 8px 45% 45%;
}

.rain-packet-seal {
  position: absolute;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #FFE9A8, #FFD700 60%, #C89B20);
  color: #8B0F1E;
  font-size: 0.85rem;
  font-weight: 900;
  line-height: 24px;
  text-align: center;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.6);
}

@media (prefers-reduced-motion: reduce) {
  .rain-packet { animation-duration: 12s !important; }
}

/* 红包移动端适配：放在基础样式之后，确保覆盖生效 */
@media (max-width: 768px) {
  .rain-packet {
    width: 44px;
    height: 58px;
  }

  .redpacket-sealed { height: 340px; }

  .redpacket-result { padding: 2rem 1.2rem 1.6rem; }

  .rp-amount { font-size: 2.15rem; }
  .rp-amount-long { font-size: 1.7rem; }
  .rp-amount-huge { font-size: 1.35rem; }

  .rp-word {
    font-size: 1.5rem;
    letter-spacing: 4px;
    text-indent: 4px;
  }
}

/* ===== 共聚面板：Tab 切换 / 留言板 / 聊天区 ===== */
.history-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.panel-close {
  background: none;
  border: none;
  color: #8B0F1E;
  font-size: 1rem;
  line-height: 1;
  padding: 0.1rem 0.4rem;
  cursor: pointer;
}

.panel-close:hover { color: #C8161D; }

.panel-tabs {
  display: flex;
  gap: 0.35rem;
  margin-top: 0.7rem;
  flex-wrap: wrap;
}

.panel-tab {
  flex: 1;
  min-width: 5.5rem;
  padding: 0.4rem 0.5rem;
  border: 1px solid rgba(212, 175, 55, 0.5);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.55);
  color: #8B0F1E;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.panel-tab:hover { background: rgba(198, 22, 29, 0.12); }

.panel-tab-active {
  background: linear-gradient(135deg, rgba(198, 22, 29, 0.9), rgba(139, 15, 30, 0.9));
  border-color: #C8161D;
  color: #FFF3D6;
}

.chat-hint {
  margin-top: 0.5rem;
  font-size: 0.72rem;
  color: rgba(122, 14, 28, 0.6);
}

.board-compose,
.chat-compose {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.8rem 1rem;
  background: rgba(255, 250, 240, 0.6);
}

.board-compose { border-bottom: 1px solid rgba(212, 175, 55, 0.35); }
.chat-compose { border-top: 1px solid rgba(212, 175, 55, 0.35); }

.panel-nickname-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.panel-nickname-label {
  flex: none;
  font-size: 0.75rem;
  font-weight: 700;
  color: rgba(122, 14, 28, 0.75);
}

.panel-nickname-row .panel-input { flex: 1; min-width: 0; }

.panel-nickname-roll {
  flex: none;
  padding: 0.35rem 0.55rem;
  border: 1px solid rgba(198, 22, 29, 0.3);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  font-size: 0.85rem;
  cursor: pointer;
}

.panel-nickname-roll:hover { background: #FFF0D6; border-color: #C8161D; }

.panel-input,
.panel-textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 0.55rem 0.7rem;
  border: 1px solid rgba(198, 22, 29, 0.3);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  color: #333;
  font-size: 0.85rem;
  font-family: inherit;
  outline: none;
}

.panel-input:focus,
.panel-textarea:focus {
  border-color: #C8161D;
  box-shadow: 0 0 0 2px rgba(198, 22, 29, 0.12);
}

.panel-textarea {
  resize: vertical;
  min-height: 70px;
  line-height: 1.5;
}

.compose-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.compose-count {
  font-size: 0.75rem;
  color: rgba(122, 14, 28, 0.6);
}

.panel-submit {
  padding: 0.5rem 1.1rem;
  border: none;
  border-radius: 999px;
  background: linear-gradient(135deg, #C8161D, #8B0F1E);
  color: #FFF3D6;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.panel-submit:disabled { opacity: 0.55; cursor: not-allowed; }

.chat-compose-row { display: flex; gap: 0.5rem; }
.chat-compose-row .panel-input { flex: 1; }
.chat-compose-row .panel-submit { flex: none; }

.board-content { max-height: 260px; }
.board-text { white-space: pre-wrap; }

.panel-load-more {
  align-self: center;
  padding: 0.45rem 1rem;
  border: 1px solid rgba(212, 175, 55, 0.6);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.8);
  color: #8B0F1E;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.chat-content {
  flex: 1;
  overflow-y: auto;
  padding: 0.9rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  min-height: 180px;
  max-height: 280px;
}

.chat-content::-webkit-scrollbar { width: 6px; }
.chat-content::-webkit-scrollbar-thumb { background: rgba(198, 22, 29, 0.3); border-radius: 3px; }

.chat-msg {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  max-width: 85%;
}

.chat-msg-mine { align-self: flex-end; align-items: flex-end; }

.chat-msg-meta {
  font-size: 0.7rem;
  color: rgba(122, 14, 28, 0.6);
  padding: 0 0.3rem;
}

.chat-bubble {
  padding: 0.55rem 0.85rem;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(212, 175, 55, 0.4);
  border-radius: 14px 14px 14px 4px;
  color: #333;
  font-size: 0.88rem;
  line-height: 1.5;
  word-break: break-word;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
}

.chat-msg-mine .chat-bubble {
  background: linear-gradient(135deg, rgba(198, 22, 29, 0.92), rgba(139, 15, 30, 0.92));
  border-color: #C8161D;
  color: #FFF3D6;
  border-radius: 14px 14px 4px 14px;
}

@media (max-width: 768px) {
  .history-panel { bottom: 6.2rem; max-height: 46vh; }
  .panel-tab { min-width: 4.6rem; font-size: 0.72rem; }
  .chat-content { max-height: 30vh; min-height: 140px; }
  .board-content { max-height: 24vh; }
  .board-compose, .chat-compose { padding: 0.6rem 0.8rem; }
}
</style>

<style>
/* Global styles for frameless effect */
body {
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: #2B0A12;
  font-family: "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans CJK SC", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

html {
  margin: 0;
  padding: 0;
}
</style>
