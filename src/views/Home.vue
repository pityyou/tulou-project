<template>
  <div id="app" class="game-cursor">
    <!-- 全局导航栏（包含声音按钮） -->
    <nav class="global-nav">
      <div class="nav-container">
        <div class="logo" @click="goToHome">
          <img src="/pic/logo/1.png" alt="土楼秘境" class="logo-img" />
        </div>

        <div class="nav-links">
          <router-link to="/home">首页</router-link>
          <router-link to="/home/ai">AI智能解读</router-link>
          <router-link to="/home/fujian_tulou">土楼分类</router-link>
          <router-link to="/home/structure_craft">结构与工艺</router-link>
          <router-link to="/home/protection">关于保护</router-link>
          <router-link to="/home/cultural_creative">文创商城</router-link>
          <router-link to="/home/forum">论坛</router-link>
        </div>
        <div class="nav-right">
          <!-- 导航栏声音控制按钮 -->
          <div class="nav-music-control" :class="{ muted: !isMusicEnabled }" @click.stop="toggleMusic">
            <span v-if="isMusicEnabled">🔊</span>
            <span v-else>🔇</span>
          </div>

          <div class="user-profile-container">
            <div v-if="!isLoggedIn" class="auth-links">
              <router-link to="/login" class="login-link">登录 / 注册</router-link>
            </div>

            <div v-else class="avatar-wrapper" @click.stop="toggleDropdown">
              <img src="/pic/logo/2.jpg" alt="用户头像" class="user-avatar" />

              <transition name="fade-slide">
                <div v-if="isDropdownOpen" class="user-dropdown">
                  <div class="dropdown-item user-info">
                    <span class="user-role">{{ userRole === 'guest' ? '游客用户' : '正式成员' }}</span>
                  </div>
                  <div class="dropdown-item">
                    <span class="icon"></span> 积分：<span class="value">{{ userState.points }}</span>
                  </div>
                  <div class="dropdown-item">
                    <span class="icon"></span> 钱包：<span class="value">¥ {{ userState.wallet }}</span>
                  </div>
                  <div class="dropdown-divider"></div>
                  <div class="dropdown-item logout" @click="handleLogout">
                    <span class="icon"></span> 退出登录
                  </div>
                </div>
              </transition>
            </div>
          </div>

        </div>
      </div>
    </nav>

    <!-- 路由视图 -->
    <main class="app-content">
      <router-view />
    </main>

    <!-- 加载界面 -->
    <div class="loading-screen" :class="{ 'fade-out': !isLoadingActive }" v-if="showLoading">
      <div class="load-content">
        <div class="art-title">
          <div class="art-word" :class="{ active: titleActive }">
            正在载入闽南秘境<span class="dynamic-dots"></span>
          </div>
        </div>
        <div class="progress-area">
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
          </div>
          <div class="progress-text">
            <span>{{ Math.floor(progressPercent) }}</span> % &nbsp;·&nbsp;
            <span class="progress-caption">{{ rotatingText }}</span>
            <div class="skip-load-wrapper">
              <button class="skip-load-btn" @click="skipToMain">⚡ 跳过加载 ⚡</button>
            </div>
          </div>
        </div>
      </div>
      <div class="tap-hint">✦ 点击任意位置 · 唤醒神土 ✦</div>
    </div>

    <!-- 烟花画布 -->
    <canvas id="fireworksCanvas" class="fireworks-canvas" style="display: none;"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { userState } from '@/store/userStore'

const router = useRouter()
const route = useRoute()

// 加载页面状态
const showLoading = ref(true)
const isLoadingActive = ref(true)
const titleActive = ref(false)
const progressPercent = ref(0)
const isMusicEnabled = ref(true)

// 轮播文字
const rotatingTexts = ["土楼营造·天圆地方", "夯土之声·岁月回响", "客家家训·耕读传家", "方圆世界·烟火人间", "东方城堡·传奇永驻"]
const rotatingText = ref(rotatingTexts[0])

// 音频相关 - 改为使用 HTML5 Audio
const bgMusic = ref(null)  // 音频对象
let progressInterval = null
let hasStarted = false
let loadCompleted = false
let textRotateInterval = null
let textIdx = 0

// 跳转到首页
const goToHome = () => {
  router.push('/home')
}

// 烟花特效（保持不变）
const triggerFireworks = () => {
  const canvas = document.getElementById('fireworksCanvas')
  if (!canvas) return
  canvas.style.display = 'block'
  const ctx = canvas.getContext('2d')
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  let particles = []
  for (let i = 0; i < 80; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height / 2 + (Math.random() - 0.5) * 100,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 4,
      life: 1,
      color: `hsl(${Math.random() * 360}, 80%, 65%)`,
      size: 3 + Math.random() * 5
    })
  }
  let anim = true
  const animateFire = () => {
    if (!anim) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    let allDead = true
    particles.forEach(p => { if (p.life > 0) allDead = false })
    if (allDead) {
      canvas.style.display = 'none'
      return
    }
    particles.forEach(p => {
      if (p.life > 0) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.2
        p.life -= 0.02
        ctx.globalAlpha = p.life
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
    })
    requestAnimationFrame(animateFire)
  }
  animateFire()
  setTimeout(() => {
    canvas.style.display = 'none'
    anim = false
  }, 1500)
}

// 完成进度
const handleLoadComplete = () => {
  if (loadCompleted) return
  loadCompleted = true
  if (progressInterval) clearInterval(progressInterval)
  if (textRotateInterval) clearInterval(textRotateInterval)
  progressPercent.value = 100
  triggerFireworks()
  const flashDiv = document.createElement('div')
  flashDiv.style.position = 'fixed'
  flashDiv.style.top = '0'
  flashDiv.style.left = '0'
  flashDiv.style.width = '100%'
  flashDiv.style.height = '100%'
  flashDiv.style.backgroundColor = 'rgba(255,200,100,0.6)'
  flashDiv.style.pointerEvents = 'none'
  flashDiv.style.zIndex = '2000'
  flashDiv.style.animation = 'fadeOutFlash 0.5s forwards'
  document.body.appendChild(flashDiv)
  setTimeout(() => flashDiv.remove(), 500)
  isLoadingActive.value = false
  setTimeout(() => {
    showLoading.value = false
  }, 500)
}

// 跳过加载
const skipToMain = () => {
  if (loadCompleted) return
  if (progressInterval) clearInterval(progressInterval)
  if (textRotateInterval) clearInterval(textRotateInterval)
  progressPercent.value = 100
  handleLoadComplete()
}

// ============ 音频部分改造 ============
// 初始化音频：创建 Audio 对象并设置循环
const initAudio = () => {
  if (bgMusic.value) return
  const audio = new Audio('/music/土楼背景音乐.mp3')
  audio.loop = true        // 循环播放
  audio.volume = 0.6       // 基础音量
  audio.muted = !isMusicEnabled.value // 根据开关状态决定是否静音
  bgMusic.value = audio
}

// 开始播放（需要用户交互后调用）
const startBackgroundMusic = () => {
  if (!bgMusic.value) initAudio()
  const audio = bgMusic.value
  if (!audio || audio.playing || !isMusicEnabled.value) return

  // 解除静音并播放
  audio.muted = false
  audio.play().catch(e => {
    console.warn('自动播放受限，将在用户操作后恢复', e)
    // 如果浏览器阻止，保持静音状态但不报错
  })
}


// 切换音乐开关
const toggleMusic = () => {
  isMusicEnabled.value = !isMusicEnabled.value
  if (!bgMusic.value) initAudio()
  const audio = bgMusic.value
  if (!audio) return

  if (isMusicEnabled.value) {
    // 开启：取消静音，如果音乐已暂停则尝试播放
    audio.muted = false
    if (audio.paused) {
      audio.play().catch(() => {})
    }
  } else {
    // 关闭：静音（保持播放进度）
    audio.muted = true
  }
}

// ============ 进度加载（保持不变） ============
const startLoadingProgress = () => {
  if (progressInterval) clearInterval(progressInterval)
  progressInterval = setInterval(() => {
    if (progressPercent.value < 100) {
      let inc = 0
      if (progressPercent.value < 30) inc = Math.random() * 0.8 + 0.4
      else if (progressPercent.value < 70) inc = Math.random() * 0.6 + 0.25
      else inc = Math.random() * 0.35 + 0.12
      let newVal = progressPercent.value + inc
      if (newVal >= 100) {
        newVal = 100
        handleLoadComplete()
        clearInterval(progressInterval)
      }
      progressPercent.value = Math.min(newVal, 100)
    }
  }, 90)

  textRotateInterval = setInterval(() => {
    textIdx = (textIdx + 1) % rotatingTexts.length
    rotatingText.value = rotatingTexts[textIdx]
  }, 1800)
}

// ============ 用户交互处理 ============
const onUserInteraction = () => {
  if (hasStarted || loadCompleted) return
  hasStarted = true
  titleActive.value = true
  startLoadingProgress()
  initAudio()
  // 稍后尝试播放音乐（需要用户手势）
  setTimeout(() => {
    if (isMusicEnabled.value) startBackgroundMusic()
  }, 100)
}

onMounted(() => {
  window.addEventListener('click', onUserInteraction)
  window.addEventListener('touchstart', onUserInteraction)
})

onUnmounted(() => {
  window.removeEventListener('click', onUserInteraction)
  window.removeEventListener('touchstart', onUserInteraction)
  if (progressInterval) clearInterval(progressInterval)
  if (textRotateInterval) clearInterval(textRotateInterval)
  // 停止并销毁音频
  if (bgMusic.value) {
    bgMusic.value.pause()
    bgMusic.value.src = ''
    bgMusic.value = null
  }
})

// ============ 用户状态相关（保持不变） ============
const isLoggedIn = ref(false);
const isDropdownOpen = ref(false);
const userRole = ref('');

const checkLoginStatus = () => {
  const role = localStorage.getItem('user_role');
  const points = localStorage.getItem('user_points') || 0;
  userState.userRole = role;
  userState.points = parseInt(points);
  if (role && role !== 'guest') {
    isLoggedIn.value = true;
  } else {
    isLoggedIn.value = false;
  }
};

watch(() => route.path, () => {
  checkLoginStatus();
}, { immediate: true });

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
};

const handleLogout = () => {
  localStorage.removeItem('user_role');
  isLoggedIn.value = false;
  userRole.value = '';
  isDropdownOpen.value = false;
  router.push('/login');
};

const closeDropdown = () => {
  isDropdownOpen.value = false;
};

onMounted(() => {
  checkLoginStatus();
  window.addEventListener('click', closeDropdown);
});

onUnmounted(() => {
  window.removeEventListener('click', closeDropdown);
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  user-select: none;
}
.app-content {
  flex: 1;
  width: 100%;
  /* 关键修改：允许垂直滚动 */
  overflow-y: auto;
  /* 这里的数值要略大于导航栏的高度 */
  /* 既然导航栏有 blur 效果，建议 padding-top 比实际高出 10-20px */
  padding-top: 75px;
  height: calc(100vh); /* 60px 是你导航栏的高度，根据实际调整 */
  position: relative;
}
/* 优化一下全局滚动条样式 */
.app-content::-webkit-scrollbar {
  width: 6px;
}
.app-content::-webkit-scrollbar-thumb {
  background-color: #8b4513; /* 使用你的土楼棕色 */
  border-radius: 10px;
}
/* 针对移动端的适配 */
@media (max-width: 768px) {
  .app-content {
    padding-top: 60px; /* 移动端导航栏更矮 */
  }
}
body {
  overflow-x: hidden;
  min-height: 100vh;
  background-color: #000;
  font-family: 'Noto Serif SC', 'Quicksand', 'Inter', serif;
  cursor: grab;
}

/* 全局手型光标 */
.game-cursor,
button,
.explore-btn,
.skip-load-btn,
.carousel-btn,
.dot,
.nav-links a,
.logo,
.nav-music-control {
  cursor: grab;
}

.game-cursor:active,
button:active,
.explore-btn:active,
.skip-load-btn:active,
.carousel-btn:active,
.dot:active,
.nav-links a:active,
.logo:active,
.nav-music-control:active {
  cursor: grabbing;
}

/* 全局导航栏样式 */
.global-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(30, 20, 10, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 215, 120, 0.3);
  padding: 0.8rem 2rem;
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 1.3rem;
  font-weight: bold;
  color: #ffdd99;
}

.logo-img {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.logo-img:hover {
  transform: scale(1.08); /* 悬停微放大 */
}

.nav-links {
  display: flex;
  gap: 2rem;
}

.nav-links a, .nav-links .router-link-active {
  color: #ecd9b4;
  text-decoration: none;
  font-size: 1rem;
  transition: all 0.3s ease;
  padding: 0.5rem 0;
  cursor: pointer;
}

.nav-links a:hover, .nav-links .router-link-active {
  color: #ffaa33;
  border-bottom: 2px solid #ffaa33;
}

.nav-right {
  display: flex;
  align-items: center;
}

/* 导航栏声音控制按钮 */
.nav-music-control {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  color: #ffdd99;
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 215, 120, 0.3);
}

.nav-music-control:hover {
  transform: scale(1.1);
  background: rgba(0, 0, 0, 0.8);
  border-color: #ffaa33;
  box-shadow: 0 0 8px rgba(255, 170, 51, 0.4);
}

.nav-music-control.muted {
  color: #aa8866;
  border-color: #886644;
}

/* 加载页面样式 */
.loading-screen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, #0a0a0a 0%, #000000 100%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  transition: opacity 1.2s cubic-bezier(0.23, 1, 0.32, 1);
  opacity: 1;
}

.loading-screen.fade-out {
  opacity: 0;
  pointer-events: none;
}

.load-content {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.art-title {
  margin-bottom: 8vh;
  text-align: center;
}

.art-word {
  font-size: clamp(2.2rem, 10vw, 5rem);
  font-weight: 800;
  letter-spacing: 0.18em;
  font-family: 'Quicksand', 'Inter', cursive;
  background: linear-gradient(135deg, #ddd8c4 0%, #bfae7a 100%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  text-shadow: 0 0 5px rgba(255, 240, 170, 0.3);
  transition: all 1.6s cubic-bezier(0.2, 0.9, 0.4, 1.1);
  -webkit-text-stroke: 1px rgba(255, 200, 80, 0.3);
  white-space: nowrap;
}

.dynamic-dots {
  display: inline-block;
  width: 1.5em;
  text-align: left;
  font-weight: 800;
}

.dynamic-dots::before {
  content: '';
  animation: typingDots 1.5s steps(3, end) infinite;
}

@keyframes typingDots {
  0% { content: ''; }
  25% { content: '.'; }
  50% { content: '..'; }
  75%, 100% { content: '...'; }
}

.art-word.active {
  opacity: 1;
  background: linear-gradient(135deg, #fff0bc, #f5c542, #e6a017);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  text-shadow: 0 0 18px rgba(255, 200, 80, 0.9), 0 0 8px #ffbb33;
  letter-spacing: 0.22em;
  -webkit-text-stroke: 1px rgba(255, 215, 100, 0.5);
}

.progress-area {
  position: absolute;
  bottom: 12%;
  left: 50%;
  transform: translateX(-50%);
  width: 75%;
  max-width: 900px;
  min-width: 260px;
  text-align: center;
}

.progress-track {
  width: 100%;
  height: 12px;
  background-color: rgba(255, 245, 200, 0.25);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.6), inset 0 1px 2px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(3px);
  border: 1px solid rgba(255, 215, 120, 0.4);
  position: relative;
}

.progress-fill {
  width: 0%;
  height: 100%;
  background: linear-gradient(90deg, #f5cf7c, #ffb347, #ff9f2e);
  border-radius: 20px;
  transition: width 0.1s linear;
  box-shadow: 0 0 10px #ffc978;
  position: relative;
  overflow: hidden;
}

.progress-fill::after {
  content: '';
  position: absolute;
  top: 0;
  left: -150%;
  width: 150%;
  height: 100%;
  background: linear-gradient(90deg,
  rgba(255, 255, 255, 0) 0%,
  rgba(255, 255, 180, 0.6) 45%,
  rgba(255, 255, 255, 0.8) 50%,
  rgba(255, 255, 180, 0.6) 55%,
  rgba(255, 255, 255, 0) 100%);
  transform: skewX(-25deg);
  animation: shimmer 1.8s infinite ease-in-out;
  pointer-events: none;
}

@keyframes shimmer {
  0% { left: -150%; }
  100% { left: 150%; }
}

.progress-text {
  margin-top: 18px;
  font-size: 1rem;
  letter-spacing: 2px;
  color: #fff3dd;
  font-weight: 500;
  font-family: monospace;
  min-height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.progress-text span {
  font-size: 1.3rem;
  font-weight: bold;
  color: #ffdfa5;
}

.progress-caption {
  display: inline-block;
  background: rgba(0, 0, 0, 0.5);
  padding: 0.2rem 0.8rem;
  border-radius: 30px;
  font-size: 0.85rem;
}

.skip-load-wrapper {
  display: inline-flex;
  align-items: center;
  margin-left: 16px;
}

.skip-load-btn {
  background: rgba(30, 20, 10, 0.85);
  backdrop-filter: blur(12px);
  border: 1.5px solid rgba(255, 200, 100, 0.8);
  color: #ffeaac;
  padding: 0.35rem 1.2rem;
  border-radius: 40px;
  font-size: 0.85rem;
  font-weight: bold;
  letter-spacing: 1.5px;
  transition: all 0.3s ease;
  font-family: 'Quicksand', monospace;
  box-shadow: 0 0 8px rgba(255, 180, 60, 0.4);
  white-space: nowrap;
  cursor: pointer;
}

.skip-load-btn:hover {
  background: #d49c3b;
  color: #1e140e;
  border-color: #ffefb0;
  box-shadow: 0 0 14px #ffb347;
  transform: scale(1.02);
}

.tap-hint {
  position: absolute;
  bottom: 4%;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 0.85rem;
  color: rgba(255, 240, 180, 0.65);
  animation: pulseHint 1.8s infinite;
  letter-spacing: 2px;
  pointer-events: none;
}

@keyframes pulseHint {
  0% { opacity: 0.3; transform: translateY(0px); }
  100% { opacity: 0.9; transform: translateY(5px); }
}

.fireworks-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1500;
}

/* 主界面样式 - 保留原来的 */
.main-container {
  left: 0;
  width: 100%;
  height: 100%;
  background: url('/1.jpg') no-repeat center center fixed;
  background-size: cover;
  background-color: #2c2418;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  opacity: 0;
  transition: opacity 1.2s ease;
  pointer-events: none;
  overflow-y: auto;
  padding: 2rem 0 3rem 0;
  z-index: 500;
}

.main-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  pointer-events: none;
  z-index: 1;
}

.main-container>* {
  position: relative;
  z-index: 2;
}

.main-container.show {
  opacity: 1;
  pointer-events: auto;
}

.carousel-section {
  width: 85%;
  max-width: 1100px;
  margin-top: 3rem;
  margin-bottom: 1rem;
  position: relative;
  z-index: 10;
}

.custom-carousel {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 3px rgba(210, 170, 90, 0.3), 0 0 0 6px rgba(0, 0, 0, 0.2);
}

.carousel-container {
  overflow: hidden;
  border-radius: 32px;
}

.carousel-track {
  display: flex;
  transition: transform 0.5s ease;
}

.carousel-slide {
  flex-shrink: 0;
  width: 100%;
  position: relative;
}

.carousel-slide img {
  width: 100%;
  height: 380px;
  object-fit: cover;
  display: block;
}

.slide-title {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 100%);
  color: #f7eac5;
  padding: 2rem 1.5rem 1rem;
  font-size: 1.4rem;
  font-weight: 700;
  text-align: left;
  font-family: 'Noto Serif SC', serif;
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffdd99;
  font-size: 28px;
  font-weight: bold;
  border: none;
  cursor: pointer;
  z-index: 20;
  transition: all 0.3s ease;
  opacity: 0.9;
}

.carousel-btn:hover {
  background: rgba(210, 150, 60, 0.9);
  transform: translateY(-50%) scale(1.1);
  color: #fff;
  opacity: 1;
}

.carousel-btn:active {
  transform: translateY(-50%) scale(0.95);
}

.prev-btn {
  left: 15px;
}

.next-btn {
  right: 15px;
}

.carousel-dots {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  z-index: 20;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot.active {
  background: #ffaa33;
  width: 24px;
  border-radius: 5px;
}

.dot:hover {
  background: #ffdd99;
  transform: scale(1.2);
}

.hero-title {
  text-align: center;
  margin: 2rem 0 1.5rem;
  padding: 0 1rem;
  animation: fadeInUp 0.8s ease;
}

.hero-title h1 {
  font-size: clamp(2.5rem, 8vw, 5.5rem);
  font-weight: 900;
  font-family: 'Noto Serif SC', serif;
  background: linear-gradient(135deg, #f7eac5 0%, #e4bc7c 30%, #f5d88a 70%, #d4a55a 100%);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  text-shadow: 0 0 20px rgba(230, 180, 70, 0.5);
}

.hero-title .sub {
  font-size: 1rem;
  letter-spacing: 6px;
  color: #ecd9b4;
  margin-top: 1rem;
  font-weight: 400;
  border-top: 1px solid rgba(230, 190, 100, 0.5);
  display: inline-block;
  padding-top: 0.8rem;
}

.explore-section {
  margin: 1.5rem 0 2.5rem;
  text-align: center;
}

.explore-btn {
  position: relative;
  display: inline-block;
  padding: 1rem 3rem;
  font-size: 1.5rem;
  font-weight: 700;
  font-family: 'Noto Serif SC', serif;
  color: #2c2418;
  background: linear-gradient(135deg, #f5e2b0, #e4bc7c);
  border: none;
  border-radius: 60px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3), 0 0 0 2px rgba(255, 220, 120, 0.6), inset 0 1px 0 rgba(255, 255, 200, 0.8);
  transition: all 0.25s ease;
  letter-spacing: 4px;
  animation: breatheGlow 2.2s infinite ease-in-out;
}

@keyframes breatheGlow {
  0% {
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3), 0 0 0 2px rgba(255, 220, 120, 0.5), 0 0 0 4px rgba(255, 180, 70, 0);
  }
  50% {
    box-shadow: 0 12px 25px rgba(0, 0, 0, 0.4), 0 0 0 3px #ffdd99, 0 0 15px 5px rgba(255, 170, 60, 0.8);
  }
  100% {
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3), 0 0 0 2px rgba(255, 220, 120, 0.5), 0 0 0 4px rgba(255, 180, 70, 0);
  }
}

.explore-btn:hover {
  transform: scale(1.05);
  background: linear-gradient(135deg, #ffefc0, #f5cf8a);
  animation: none;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.4), 0 0 0 4px #ffcc66;
}

.explore-btn:active {
  transform: scale(0.98);
}

.explore-btn.ripple::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 200, 0.8) 0%, rgba(255, 255, 200, 0) 80%);
  transform: translate(-50%, -50%);
  transition: width 0.5s ease-out, height 0.5s ease-out;
  pointer-events: none;
}

.explore-btn.ripple::after {
  width: 200px;
  height: 200px;
  opacity: 0;
}

/* 用户头像区域样式 */
.user-profile-container {
  margin-left: 20px;
  position: relative;
}

.login-link {
  color: #8b4513;
  text-decoration: none;
  font-weight: bold;
  font-size: 0.95rem;
  transition: opacity 0.3s;
}

.login-link:hover {
  opacity: 0.8;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2px solid #fff;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  transition: transform 0.3s;
}

.user-avatar:hover {
  transform: scale(1.05);
}

/* 下拉弹窗样式 */
.user-dropdown {
  position: absolute;
  top: 55px;
  right: 0;
  width: 180px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  padding: 10px 0;
  z-index: 5000;
  border: 1px solid #eee;
}

.dropdown-item {
  padding: 12px 20px;
  font-size: 0.9rem;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: default;
}

.user-info {
  border-bottom: 1px solid #f5f5f5;
  padding-bottom: 8px;
  margin-bottom: 8px;
}

.user-role {
  background: #f0e6dc;
  color: #8b4513;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.dropdown-divider {
  height: 1px;
  background: #eee;
  margin: 8px 0;
}

.dropdown-item.logout {
  color: #d9534f;
  cursor: pointer;
  transition: background 0.3s;
}

.dropdown-item.logout:hover {
  background: #fff5f5;
}

.value {
  font-weight: bold;
  color: #8b4513;
}

/* 动画效果 */
.fade-slide-enter-active, .fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from, .fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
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

@keyframes fadeOutFlash {
  0% {
    opacity: 0.8;
  }
  100% {
    opacity: 0;
    visibility: hidden;
  }
}

@media (max-width: 768px) {
  .global-nav {
    padding: 0.5rem 1rem;
  }
  .nav-links {
    gap: 1rem;
  }
  .logo-text {
    display: none;
  }
  .nav-links a {
    font-size: 0.85rem;
  }
  .nav-music-control {
    width: 30px;
    height: 30px;
    font-size: 14px;
  }
  .carousel-section {
    width: 92%;
    margin-top: 1.5rem;
  }
  .carousel-slide img {
    height: 250px;
  }
  .slide-title {
    font-size: 1rem;
  }
  .explore-btn {
    padding: 0.7rem 2rem;
    font-size: 1.2rem;
  }
  .carousel-btn {
    width: 36px;
    height: 36px;
    font-size: 20px;
  }
  .prev-btn {
    left: 8px;
  }
  .next-btn {
    right: 8px;
  }

}
</style>