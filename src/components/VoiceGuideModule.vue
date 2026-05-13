<template>
  <div class="voice-module">
    <!-- 分类标签 -->
    <div class="category-tabs">
      <button 
        v-for="cat in categories" 
        :key="cat.id"
        :class="['cat-btn', { active: activeCategory === cat.id }]"
        @click="activeCategory = cat.id; loadGuides(cat.id)"
      >
        {{ cat.name }}
      </button>
    </div>

    <!-- 讲解列表 -->
    <div class="guide-list">
      <div 
        v-for="guide in guides" 
        :key="guide.id"
        :class="['guide-item', { playing: currentGuide?.id === guide.id && isPlaying }]"
        @click="playGuide(guide)"
      >
        <div class="guide-info">
          <h4>{{ guide.title }}</h4>
          <p>{{ guide.duration }}</p>
        </div>
        <div class="guide-play">
          <span v-if="currentGuide?.id === guide.id && isPlaying">⏸️</span>
          <span v-else>▶️</span>
        </div>
      </div>
    </div>

    <!-- 播放控制区 -->
    <div class="player-control" v-if="currentGuide">
      <div class="player-info">
        <div class="player-title">{{ currentGuide.title }}</div>
        <div class="player-time">
          {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
        </div>
      </div>
      
      <!-- 进度条 -->
      <div class="progress-bar" @click="seekTo">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      
      <!-- 控制按钮 -->
      <div class="control-buttons">
        <button @click="togglePlayPause" class="control-btn">
          {{ isPlaying ? '⏸️ 暂停' : '▶️ 播放' }}
        </button>
        <button @click="stopGuide" class="control-btn">⏹️ 停止</button>
        <div class="volume-control">
          <span>🔊</span>
          <input type="range" v-model="volume" min="0" max="1" step="0.01" @input="changeVolume" />
        </div>
      </div>
      
      <!-- 文字稿 -->
      <div class="transcript">
        <div class="transcript-header">📄 讲解文稿</div>
        <div class="transcript-content" ref="transcriptRef">
          {{ currentGuide.transcript }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'

const categories = ref([
  { id: 1, name: '🏯 土楼景点' },
  { id: 2, name: '🔨 营造技艺' },
  { id: 3, name: '🎭 民俗文化' },
  { id: 4, name: '📖 历史故事' }
])

const activeCategory = ref(1)
const guides = ref([])
const currentGuide = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(0.7)
let speechSynth = null
let currentUtterance = null
let progressInterval = null
let isEnding = false

// 讲解数据
const guideData = {
  1: [
    { id: 1, title: '承启楼 - 土楼之王', duration: '3:25', transcript: '承启楼位于福建省龙岩市永定区，始建于明崇祯年间，历时三代人、七十多年建成。全楼共有四百个房间，最多时住过800多人，被誉为"土楼之王"。' },
    { id: 2, title: '振成楼 - 东方建筑明珠', duration: '2:50', transcript: '振成楼位于永定洪坑村，建于1912年，是土楼中中西合璧的典范，内部装饰精美，被称为"东方建筑明珠"。' },
    { id: 3, title: '和贵楼 - 诺亚方舟', duration: '2:30', transcript: '和贵楼位于南靖梅林镇，建在沼泽地上的方楼，被称为"诺亚方舟"。楼内有两口水井，一清一浊，十分神奇。' }
  ],
  2: [
    { id: 4, title: '夯土技艺详解', duration: '4:10', transcript: '夯土技艺是土楼建造的核心技术。选用优质生土，加入石灰、砂石，反复夯打而成。墙体厚达1.5米，坚固如石，冬暖夏凉。' },
    { id: 5, title: '土楼建造工序', duration: '3:45', transcript: '土楼建造包括选址、筑基、夯墙、架梁、铺瓦等多个工序，每个工序都有严格的技术要求。' }
  ],
  3: [
    { id: 6, title: '客家年俗', duration: '3:00', transcript: '客家人在土楼中过年，有舞龙、打糍粑、祭祖等传统习俗，年味浓厚，热闹非凡。' },
    { id: 7, title: '客家山歌', duration: '2:30', transcript: '客家山歌是土楼文化的重要组成部分，歌声悠扬，表达客家人对生活的热爱。' }
  ],
  4: [
    { id: 8, title: '客家人南迁史', duration: '3:35', transcript: '客家人历经五次大规模南迁，为躲避战乱，在闽西山区建造了独特的土楼建筑。' },
    { id: 9, title: '土楼申遗故事', duration: '2:55', transcript: '福建土楼于2008年被列入世界文化遗产名录，是中国传统建筑的杰出代表。' }
  ]
}

// 初始化语音合成
const initSpeech = () => {
  if (!window.speechSynthesis) {
    alert('您的浏览器不支持语音播放')
    return false
  }
  speechSynth = window.speechSynthesis
  return true
}

// 清理当前语音
const cleanupSpeech = () => {
  if (currentUtterance) {
    // 移除所有事件监听
    currentUtterance.onstart = null
    currentUtterance.onend = null
    currentUtterance.onerror = null
    currentUtterance = null
  }
  if (progressInterval) {
    clearInterval(progressInterval)
    progressInterval = null
  }
}

// 停止播放
const stopGuide = () => {
  isEnding = true
  if (speechSynth) {
    speechSynth.cancel()
  }
  cleanupSpeech()
  isPlaying.value = false
  currentGuide.value = null
  currentTime.value = 0
  isEnding = false
}

// 播放讲解
const playGuide = (guide) => {
  // 如果正在播放同一个，不做处理
  if (currentGuide.value?.id === guide.id && isPlaying.value) {
    return
  }
  
  // 停止当前播放
  stopGuide()
  
  // 检查语音合成是否可用
  if (!speechSynth) {
    if (!initSpeech()) return
  }
  
  currentGuide.value = guide
  isPlaying.value = true
  isEnding = false
  
  // 计算时长（秒）
  const durationParts = guide.duration.split(':')
  duration.value = parseInt(durationParts[0]) * 60 + parseInt(durationParts[1])
  currentTime.value = 0
  
  // 创建语音 utterance
  const utterance = new SpeechSynthesisUtterance(guide.transcript)
  utterance.lang = 'zh-CN'
  utterance.rate = 0.9  // 稍微慢一点，更清晰
  utterance.pitch = 1.0
  utterance.volume = volume.value
  currentUtterance = utterance
  
  // 事件监听
  utterance.onstart = () => {
    if (!isEnding) {
      console.log('开始播放:', guide.title)
      startProgressTimer()
    }
  }
  
  utterance.onend = () => {
    if (!isEnding) {
      console.log('播放结束')
      isPlaying.value = false
      if (progressInterval) {
        clearInterval(progressInterval)
        progressInterval = null
      }
      currentTime.value = duration.value
    }
    // 清理引用
    if (currentUtterance === utterance) {
      currentUtterance = null
    }
  }
  
  utterance.onerror = (event) => {
    console.error('播放错误:', event)
    if (!isEnding) {
      // 只在非主动停止时显示错误
      console.warn('语音播放出错，可能是被中断')
    }
    isPlaying.value = false
    if (progressInterval) {
      clearInterval(progressInterval)
      progressInterval = null
    }
    // 清理引用
    if (currentUtterance === utterance) {
      currentUtterance = null
    }
  }
  
  speechSynth.speak(utterance)
}

// 开始进度计时器
const startProgressTimer = () => {
  if (progressInterval) clearInterval(progressInterval)
  progressInterval = setInterval(() => {
    if (isPlaying.value && !isEnding && currentTime.value < duration.value) {
      currentTime.value = Math.min(currentTime.value + 0.1, duration.value)
    }
  }, 100)
}

// 暂停/继续
const togglePlayPause = () => {
  if (!speechSynth || !currentGuide.value) return
  
  if (isPlaying.value) {
    speechSynth.pause()
    isPlaying.value = false
    if (progressInterval) {
      clearInterval(progressInterval)
      progressInterval = null
    }
  } else {
    speechSynth.resume()
    isPlaying.value = true
    startProgressTimer()
  }
}

// 跳转进度
const seekTo = (e) => {
  if (!currentGuide.value) return
  
  const bar = e.currentTarget
  const rect = bar.getBoundingClientRect()
  const percent = (e.clientX - rect.left) / rect.width
  const newTime = percent * duration.value
  
  // 重新开始播放（Web Speech API 不支持精确跳转）
  const wasPlaying = isPlaying.value
  const currentGuideCopy = { ...currentGuide.value }
  
  stopGuide()
  
  setTimeout(() => {
    playGuide(currentGuideCopy)
    if (!wasPlaying) {
      // 如果之前是暂停状态，播放后立即暂停
      setTimeout(() => {
        if (speechSynth && isPlaying.value) {
          speechSynth.pause()
          isPlaying.value = false
          if (progressInterval) {
            clearInterval(progressInterval)
            progressInterval = null
          }
        }
      }, 100)
    }
  }, 50)
}

// 改变音量
const changeVolume = () => {
  if (currentUtterance) {
    // 音量只能在创建新 utterance 时设置，这里重新创建
    if (isPlaying.value && currentGuide.value) {
      const wasPlaying = isPlaying.value
      const currentGuideCopy = { ...currentGuide.value }
      stopGuide()
      setTimeout(() => {
        playGuide(currentGuideCopy)
        if (!wasPlaying) {
          setTimeout(() => {
            if (speechSynth && isPlaying.value) {
              speechSynth.pause()
              isPlaying.value = false
            }
          }, 100)
        }
      }, 50)
    }
  }
}

// 格式化时间
const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// 进度百分比
const progressPercent = computed(() => {
  return (currentTime.value / duration.value) * 100 || 0
})

// 加载分类下的讲解列表
const loadGuides = (categoryId) => {
  guides.value = guideData[categoryId] || []
  stopGuide()
}

// 初始化
initSpeech()
loadGuides(1)

// 页面关闭时清理
onUnmounted(() => {
  if (speechSynth) {
    speechSynth.cancel()
  }
  cleanupSpeech()
})
</script>

<style scoped>
.voice-module {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  padding: 1.5rem;
}

.category-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.cat-btn {
  padding: 0.6rem 1.2rem;
  background: rgba(228, 188, 124, 0.15);
  border: 1px solid rgba(228, 188, 124, 0.3);
  border-radius: 30px;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cat-btn.active {
  background: linear-gradient(135deg, #e4bc7c, #d4a55a);
  color: #2c2418;
}

.guide-list {
  margin-bottom: 1.5rem;
  max-height: 200px;
  overflow-y: auto;
}

.guide-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  margin-bottom: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.guide-item:hover {
  background: rgba(228, 188, 124, 0.2);
}

.guide-item.playing {
  background: rgba(228, 188, 124, 0.3);
  border-left: 3px solid #e4bc7c;
}

.guide-info h4 {
  color: #ffdd99;
  margin-bottom: 4px;
}

.guide-info p {
  font-size: 0.8rem;
  color: rgba(236, 217, 180, 0.6);
}

.player-control {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 16px;
  padding: 1rem;
}

.player-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.8rem;
}

.player-title {
  color: #ffdd99;
  font-weight: bold;
}

.player-time {
  color: rgba(236, 217, 180, 0.6);
  font-size: 0.8rem;
}

.progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  cursor: pointer;
  margin-bottom: 1rem;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #e4bc7c, #d4a55a);
  border-radius: 2px;
}

.control-buttons {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.control-btn {
  padding: 0.4rem 1rem;
  background: rgba(228, 188, 124, 0.2);
  border: 1px solid rgba(228, 188, 124, 0.3);
  border-radius: 30px;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background: rgba(228, 188, 124, 0.4);
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.volume-control input {
  width: 80px;
  cursor: pointer;
}

.transcript {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 1rem;
  max-height: 150px;
  overflow-y: auto;
}

.transcript-header {
  color: #ffdd99;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
}

.transcript-content {
  color: rgba(236, 217, 180, 0.8);
  font-size: 0.85rem;
  line-height: 1.5;
}
</style>