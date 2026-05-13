<template>
  <div class="page-root">
    <!-- 背景图片层（仅图片，无暗色滤镜） -->
    <div class="bg-layer" :style="{ backgroundImage: `url(${bgMain})` }"></div>

    <!-- 顶部导航栏（明亮半透明） -->
    <header class="top-nav">
      <div class="nav-back" @click="$router.back()">
        <span class="back-icon">←</span>
        <span class="back-text">返回展厅</span>
      </div>
      <div class="nav-brand">
        <div class="brand-seal">
          <span>数</span><span>字</span><span>展</span><span>馆</span>
        </div>
        <div class="brand-divider"></div>
        <div class="brand-title">
          <span class="brand-zh">福建异形土楼</span>
          <span class="brand-en">FUJIAN TULOU · DIGITAL MUSEUM</span>
        </div>
      </div>
    </header>
    <div class="header-rule"></div>

    <!-- 主内容区：3D全景 -->
    <main class="main-content">
      <section class="canvas-section">
        <div class="sec-header">
          <div class="sec-label">3D 全景漫游</div>
          <h2 class="sec-title">异形土楼 · 沉浸观察</h2>
          <p class="sec-desc">鼠标拖拽旋转视角 · 滚轮缩放 · 近距离欣赏独特构造</p>
        </div>
        <div class="canvas-wrap">
          <div ref="canvasContainer" class="canvas-el"></div>
        </div>
      </section>
    </main>

    <footer class="page-footer">
      <div class="pf-line"></div>
      <div class="pf-text">福建异形土楼数字展示系统 · FUJIAN TULOU DIGITAL MUSEUM</div>
    </footer>

    <!-- 加载遮罩 -->
    <transition name="fade">
      <div class="loading-overlay" v-if="showLoading">
        <div class="lo-wrap">
          <div class="lo-spinner"></div>
          <div class="lo-text">加载3D模型中...</div>
          <div class="lo-sub">请稍候</div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// 资源路径
const bgMain = '/bg.jpg'
const glbPath = '/yi/7cd79fe898def1f54a2d9bb5bbaee981.glb'

const showLoading = ref(true)
const canvasContainer = ref(null)

let scene, camera, renderer, controls
let animationId = null
let fullModel = null

function initThreeScene() {
  if (!canvasContainer.value) return

  const width = canvasContainer.value.clientWidth
  const height = canvasContainer.value.clientHeight

  // 创建场景（不设置背景色，实现透明）
  scene = new THREE.Scene()
  // 不设置 scene.background，保持透明

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)

  // 渲染器启用透明通道，clearColor 完全透明
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0) // 完全透明
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  canvasContainer.value.appendChild(renderer.domElement)

  // 轨道控制
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.rotateSpeed = 1.0
  controls.zoomSpeed = 1.2
  controls.minDistance = 2
  controls.maxDistance = 35
  controls.target.set(0, 0, 0)

  // 光照系统（保持模型立体感，透明背景下无需背景色）
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85)
  scene.add(ambientLight)
  const mainLight = new THREE.DirectionalLight(0xfff5e6, 1.4)
  mainLight.position.set(5, 12, 8)
  mainLight.castShadow = true
  mainLight.receiveShadow = true
  mainLight.shadow.mapSize.width = 1024
  mainLight.shadow.mapSize.height = 1024
  scene.add(mainLight)
  const fillLight = new THREE.DirectionalLight(0xffd9b5, 0.7)
  fillLight.position.set(-4, 5, -6)
  scene.add(fillLight)
  const backLight = new THREE.PointLight(0xc9aa7a, 0.5)
  backLight.position.set(0, 5, -5)
  scene.add(backLight)

  loadModel()
  animate()
  window.addEventListener('resize', onWindowResize)
}

function loadModel() {
  const loader = new GLTFLoader()
  loader.load(glbPath,
      (gltf) => {
        fullModel = gltf.scene
        scene.add(fullModel)

        const box = new THREE.Box3().setFromObject(fullModel)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z)

        fullModel.position.sub(center)
        const targetSize = 7.5
        const scaleVal = targetSize / maxDim
        fullModel.scale.setScalar(scaleVal)

        const distance = Math.abs(maxDim * scaleVal / 2 / Math.tan(camera.fov * Math.PI / 180 / 2)) * 2.2
        camera.position.set(0, distance * 0.3, distance)
        camera.lookAt(0, 0, 0)
        controls.target.set(0, 0, 0)
        controls.update()

        fullModel.traverse(child => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        showLoading.value = false
      },
      undefined,
      (error) => {
        console.error('模型加载失败:', error)
        showLoading.value = false
        const errDiv = document.createElement('div')
        errDiv.className = 'error-tip'
        errDiv.textContent = '⚠️ 3D模型加载失败，请检查网络或路径'
        if (canvasContainer.value) canvasContainer.value.appendChild(errDiv)
      }
  )
}

function animate() {
  animationId = requestAnimationFrame(animate)
  if (controls) controls.update()
  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

function onWindowResize() {
  if (!canvasContainer.value || !camera || !renderer) return
  const width = canvasContainer.value.clientWidth
  const height = canvasContainer.value.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => {
  nextTick(() => {
    initThreeScene()
  })
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  window.removeEventListener('resize', onWindowResize)
  if (controls) controls.dispose()
  if (renderer) {
    renderer.dispose()
    if (renderer.domElement && canvasContainer.value) {
      canvasContainer.value.removeChild(renderer.domElement)
    }
  }
  if (scene) {
    scene.traverse(obj => {
      if (obj.isMesh) {
        obj.material.dispose()
        if (obj.geometry) obj.geometry.dispose()
      }
    })
  }
})
</script>

<style scoped>
.page-root {
  width: 100%;
  min-height: 100vh;
  background: transparent; /* 让背景图片完全透出 */
  font-family: 'Inter', 'Noto Serif SC', system-ui, sans-serif;
  color: #3e2a1f;
  position: relative;
  z-index: 1;
}

/* 背景图片层 */
.bg-layer {
  position: fixed;
  inset: 0;
  background-size: cover;
  background-position: center;
  z-index: -1;
}
/* 可选柔光层 */
.bg-layer::after {
  content: '';
  position: absolute;
  inset: 0;
  background: rgba(255, 248, 235, 0.28);
  pointer-events: none;
}

.top-nav {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  height: 70px;
  background: rgba(255, 248, 235, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid #e2d5c0;
  z-index: 200;
}
.nav-back {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 14px;
  background: #f0e7db;
  border-radius: 40px;
  transition: 0.2s;
}
.nav-back:hover { background: #e5d5c0; transform: translateX(-2px); }
.back-icon { font-size: 18px; color: #a56b2f; }
.back-text { font-size: 14px; font-weight: 500; color: #6d4c2c; }
.nav-brand { display: flex; align-items: center; gap: 12px; }
.brand-seal { background: #e9dccc; border-radius: 6px; padding: 4px 6px; display: flex; gap: 2px; border: 1px solid #cbae86; }
.brand-seal span { font-size: 10px; font-weight: 600; color: #b4723a; }
.brand-divider { width: 1px; height: 30px; background: #dac29c; }
.brand-zh { font-size: 20px; font-weight: 600; color: #6a3e1a; letter-spacing: 2px; }
.brand-en { font-size: 9px; color: #aa8357; letter-spacing: 1px; }
.header-rule { height: 2px; background: linear-gradient(90deg, #e7d7bf, #cbae86, #e7d7bf); }

.main-content { min-height: calc(100vh - 72px); }

.canvas-section { padding: 0 32px 40px; }
.sec-header { text-align: center; padding: 32px 20px 20px; }
.sec-label { color: #bc8f62; font-size: 13px; letter-spacing: 5px; font-weight: 500; }
.sec-title { font-size: 32px; font-weight: 600; color: #6d3f1c; margin: 8px 0; }
.sec-desc { color: #9a6e46; font-size: 14px; }

/* 画布容器背景透明，让背景图片透出 */
.canvas-wrap {
  border-radius: 24px;
  overflow: hidden;
  background: transparent; /* 透明 */
  border: 1px solid rgba(194, 120, 64, 0.3);
  box-shadow: 0 8px 20px rgba(0,0,0,0.05);
  min-height: 550px;
}
.canvas-el { width: 100%; height: 65vh; min-height: 500px; }

.page-footer {
  margin-top: 20px;
  padding: 20px 32px;
  border-top: 1px solid #e9ddcc;
  text-align: center;
  color: #ad8862;
  font-size: 12px;
  background: rgba(255, 248, 235, 0.8);
  backdrop-filter: blur(4px);
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(248, 242, 232, 0.95);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.lo-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #eedfc8;
  border-top-color: #b76e3a;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.lo-text { margin-top: 20px; font-size: 18px; font-weight: 500; color: #b5713a; }
.lo-sub { font-size: 12px; color: #b68b60; }

.error-tip {
  position: absolute;
  bottom: 20%;
  left: 20%;
  right: 20%;
  background: rgba(0,0,0,0.7);
  color: #ffbc7a;
  padding: 12px 20px;
  border-radius: 40px;
  text-align: center;
  font-size: 14px;
  backdrop-filter: blur(8px);
  z-index: 200;
  pointer-events: none;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (max-width: 700px) {
  .top-nav { padding: 0 16px; }
  .brand-en { display: none; }
  .canvas-el { height: 55vh; }
  .sec-title { font-size: 26px; }
}
</style>