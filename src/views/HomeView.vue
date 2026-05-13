<template>
  <div id="app" class="game-cursor">

    <!-- 加载界面 -->
    <div class="loading-screen" :class="{ 'fade-out': !isLoadingActive }">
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

    <!-- 主界面 -->
    <div class="main-container" :class="{ show: !isLoadingActive && mainReady }" ref="mainContainer">
      <div class="carousel-section">
        <div class="custom-carousel">
          <div class="carousel-container" ref="carouselContainer">
            <div class="carousel-track" ref="carouselTrack" :style="trackStyle">
              <div class="carousel-slide" v-for="(tulou, idx) in tulouList" :key="idx">
                <img :src="tulou.img" :alt="tulou.name" />
                <div class="slide-title">{{ tulou.name }} · {{ tulou.subtitle }}</div>
              </div>
            </div>
          </div>
          <button class="carousel-btn prev-btn" @click="prevSlide">❮</button>
          <button class="carousel-btn next-btn" @click="nextSlide">❯</button>
          <div class="carousel-dots">
            <span 
              v-for="(item, idx) in tulouList" 
              :key="idx"
              :class="['dot', { active: currentIndex === idx }]"
              @click="goToSlide(idx)"
            ></span>
          </div>
        </div>
      </div>

      <div class="hero-title">
        <h1>秘境土楼·千年守望</h1>
        <div class="sub">THE EARTH BUILDINGS · HAKKA SPIRIT</div>
      </div>

      <div class="explore-section">
        <button class="explore-btn" @click="goToNextAdventure">✦ 开始探索 ✦</button>
      </div>
      <div class="decorative-shadow"></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue'
import router from "@/router/index.js";

export default {
  name: 'App',
  setup() {
    const isLoadingActive = ref(true)
    const titleActive = ref(false)
    const progressPercent = ref(0)
    const mainReady = ref(false)
    const isMusicEnabled = ref(true)
    const carouselContainer = ref(null)
    const carouselTrack = ref(null)
    
    // 轮播图相关
    const currentIndex = ref(0)
    const totalSlides = ref(4)
    let autoplayInterval = null
    let touchStartX = 0
    let touchEndX = 0
    
    let audioContext = null
    let gainNode = null
    let isMusicPlaying = false
    let progressInterval = null
    let hasStarted = false
    let loadCompleted = false
    let textRotateInterval = null
    let currentMelodyTimeout = null
    
    const rotatingTexts = ["土楼营造·天圆地方", "夯土之声·岁月回响", "客家家训·耕读传家", "方圆世界·烟火人间", "东方城堡·传奇永驻"]
    const rotatingText = ref(rotatingTexts[0])
    let textIdx = 0
    
    // 土楼数据
    const tulouList = ref([
      { name: "承启楼", subtitle: "高四层 · 楼四圈 · 上上下下四百间", img: "/承启楼.jpg" },
      { name: "和贵楼", subtitle: "沼泽地上的诺亚方舟 · 陆上之舟", img: "/和贵楼.jpg" },
      { name: "怀远楼", subtitle: "书香弥漫 · 双环圆楼", img: "/怀远楼.jpg" },
      { name: "福裕楼", subtitle: "五凤楼经典 · 临溪而建", img: "/福裕楼.png" }
    ])
    
    // 计算轨道样式
    const trackStyle = computed(() => {
      return {
        transform: `translateX(-${currentIndex.value * 100}%)`,
        transition: 'transform 0.5s ease'
      }
    })
    
    // 下一张
    const nextSlide = () => {
      if (currentIndex.value < totalSlides.value - 1) {
        currentIndex.value++
      } else {
        currentIndex.value = 0
      }
      resetAutoplay()
    }
    
    // 上一张
    const prevSlide = () => {
      if (currentIndex.value > 0) {
        currentIndex.value--
      } else {
        currentIndex.value = totalSlides.value - 1
      }
      resetAutoplay()
    }
    
    // 跳转到指定图片
    const goToSlide = (index) => {
      currentIndex.value = index
      resetAutoplay()
    }
    
    // 重置自动轮播
    const resetAutoplay = () => {
      if (autoplayInterval) {
        clearInterval(autoplayInterval)
        autoplayInterval = null
      }
      startAutoplay()
    }
    
    // 开始自动轮播
    const startAutoplay = () => {
      if (autoplayInterval) clearInterval(autoplayInterval)
      autoplayInterval = setInterval(() => {
        nextSlide()
      }, 3000) // 0.8秒切换
    }
    
    // 触摸滑动
    const handleTouchStart = (e) => {
      touchStartX = e.touches[0].clientX
    }
    
    const handleTouchEnd = (e) => {
      touchEndX = e.changedTouches[0].clientX
      const diff = touchStartX - touchEndX
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          nextSlide()
        } else {
          prevSlide()
        }
      }
    }
    
    // 烟花特效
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
        mainReady.value = true
      }, 200)
    }
    
    // 跳过加载
    const skipToMain = () => {
      if (loadCompleted) return
      if (progressInterval) clearInterval(progressInterval)
      if (textRotateInterval) clearInterval(textRotateInterval)
      progressPercent.value = 100
      handleLoadComplete()
    }



    
    // 进度加载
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
    
    const onUserInteraction = () => {
      if (hasStarted || loadCompleted) return
      hasStarted = true
      titleActive.value = true
      startLoadingProgress()
    }

    const toggleMusic = () => {
      isMusicEnabled.value = !isMusicEnabled.value
      if (gainNode) gainNode.gain.value = isMusicEnabled.value ? 0.6 : 0
    }
    
    const goToNextAdventure = (event) => {
  const btn = event.currentTarget
  btn.classList.add('ripple')
  setTimeout(() => btn.classList.remove('ripple'), 500)
  // 跳转到AI解读页面
   router.push('/home/art')
}
    
    onMounted(() => {
      window.addEventListener('click', onUserInteraction)
      window.addEventListener('touchstart', onUserInteraction)
    })
    
    // 监听 mainReady 变化
    watch(mainReady, (newVal) => {
      if (newVal) {
        setTimeout(() => {
          startAutoplay()
          // 添加触摸事件
          if (carouselContainer.value) {
            carouselContainer.value.addEventListener('touchstart', handleTouchStart)
            carouselContainer.value.addEventListener('touchend', handleTouchEnd)
          }
        }, 200)
      }
    })
    
    onUnmounted(() => {
      window.removeEventListener('click', onUserInteraction)
      window.removeEventListener('touchstart', onUserInteraction)
      if (progressInterval) clearInterval(progressInterval)
      if (textRotateInterval) clearInterval(textRotateInterval)
      if (autoplayInterval) clearInterval(autoplayInterval)
      if (currentMelodyTimeout) clearTimeout(currentMelodyTimeout)
      if (carouselContainer.value) {
        carouselContainer.value.removeEventListener('touchstart', handleTouchStart)
        carouselContainer.value.removeEventListener('touchend', handleTouchEnd)
      }
      if (audioContext) audioContext.close()
    })
    
    return {
      isLoadingActive,
      titleActive,
      progressPercent,
      mainReady,
      tulouList,
      goToNextAdventure,
      isMusicEnabled,
      toggleMusic,
      rotatingText,
      skipToMain,
      loadCompleted,
      // 轮播图相关
      currentIndex,
      totalSlides,
      trackStyle,
      nextSlide,
      prevSlide,
      goToSlide,
      carouselContainer
    }
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  user-select: none;
}

body {
  overflow: hidden;
  height: 100vh;
  width: 100vw;
  background-color: #000;
  font-family: 'Noto Serif SC', 'Quicksand', 'Inter', serif;
  cursor: grab;
}

/* 全局手型光标 */
.game-cursor,
button,
.explore-btn,
.skip-load-btn,
.music-control,
.carousel-btn,
.dot {
  cursor: grab;
}

.game-cursor:active,
button:active,
.explore-btn:active,
.skip-load-btn:active,
.music-control:active,
.carousel-btn:active,
.dot:active {
  cursor: grabbing;
}

/* 音乐控制按钮 */
.music-control {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 2000;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 215, 120, 0.5);
  transition: all 0.3s ease;
  font-size: 24px;
  color: #ffdd99;
}

.music-control:hover {
  transform: scale(1.1);
  background: rgba(0, 0, 0, 0.8);
  border-color: #ffaa33;
  box-shadow: 0 0 15px rgba(255, 170, 51, 0.5);
}

.music-control.muted {
  color: #aa8866;
  border-color: #886644;
}

/* 加载页面 */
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
  z-index: 1000;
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

.main-container {
  position: fixed;
  top: 0;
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

/* 自定义轮播图样式 */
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

/* 轮播按钮 */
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

/* 指示点 */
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
  .progress-text {
    flex-wrap: wrap;
    gap: 8px;
  }
  .skip-load-btn {
    padding: 0.25rem 1rem;
    font-size: 0.75rem;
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