<template>
  <div class="app-container">
    <!-- 页面背景 -->
    <div class="page-bg" :style="pageBgImg ? { backgroundImage: `url(${pageBgImg})` } : {}"></div>
    <!-- 粒子背景 -->
    <div ref="particleContainer" class="particles"></div>
    <!-- 卷轴容器 -->
    <div class="scroll-stage" :style="{ width: totalScrollWidth + 'px' }">
      <!-- 左侧轴棒 -->
      <div class="scroll-rod left-rod">
        <div class="rod-cap"></div>
        <div class="rod-body"></div>
        <div class="rod-cap"></div>
      </div>
      <!-- 卷轴画心 -->
      <div
          ref="scrollContent"
          class="scroll-content"
          :style="{ width: scrollWidth + 'px' }"
      >
        <!-- 卷轴内背景 -->
        <div class="scroll-bg" :style="scrollBgImg ? { backgroundImage: `url(${scrollBgImg})` } : {}"></div>
        <!-- 内容区域 -->
        <div class="inner-content" :class="{ visible: isFullyOpened }">
          <!-- 顶部区域 -->
          <div class="top-area">
            <!-- 左侧操作栏：图标组 + 时间选择器 -->
            <div class="left-operation-bar">
              <div class="icon-group">
                <div
                    v-for="item in modes"
                    :key="item.id"
                    class="mode-icon"
                    :class="{ active: currentMode === item.id }"
                    @click="switchMode(item.id)"
                    :title="item.label"
                >
                  {{ item.icon }}
                </div>
              </div>
              <div v-if="showTimeSelector" class="time-selector">
                <label>年份</label>
                <select v-model="selectedYear">
                  <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
            </div>
            <!-- 居中的标题 -->
            <header class="main-header">
              <h1 class="art-title">闽山筑楼，地理共生</h1>
              <p class="sub-title">福建土楼分布，与自然环境总览</p>
            </header>
          </div>
          <!-- 中间地图区域（高德地图） -->
          <div class="map-area">
            <div ref="amapContainer" class="amap-box"></div>
            <!-- 图例 -->
            <div
                v-if="currentMode === 'precipitation' || currentMode === 'temperature'"
                class="climate-legend-card legend-interactive"
                :style="climateCardCssVars"
            >
              <div class="range-static-bar"></div>
              <div class="climate-legend-scale">
                <span>{{ climateLegendLeft }}</span>
                <span>{{ climateLegendRight }}</span>
              </div>
              <div class="climate-legend-title">
                {{ currentMode === 'precipitation' ? '降水量 (mm)' : '气温 (°C)' }}
              </div>
            </div>
            <div v-else class="legend-box">
              <div v-if="currentMode === 'terrain'" class="contour-legend">
                <div class="contour-sample"></div>
                <span>等高线 / 100m</span>
              </div>
              <div v-else-if="currentMode === 'tulou'" class="tulou-legend">
                <div v-for="(t, i) in tulouTypes" :key="i" class="legend-item">
                  <span class="dot" :style="{ background: t.color }"></span>
                  <span>{{ t.name }}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- 底部资料卡 -->
          <div class="cards-container">
            <div
                v-for="(card, index) in tulouTypes"
                :key="index"
                class="tulou-card"
                :class="{
                'active': selectedCardIndex === index,
                'colored': currentMode === 'tulou'
              }"
                :style="currentMode === 'tulou' ? { background: card.color + '33', borderColor: card.color } : {}"
                @click="openCard(index, card)"
            >
              <div class="card-inner">
                <h3>{{ card.name }}</h3>
                <div class="card-sketch">
                  <img :src="tulouImages[index]" :alt="card.name" @error="imgError($event)" />
                </div>
              </div>
              <!-- 卡片详情弹窗 -->
              <div v-if="selectedCardIndex === index" class="card-detail-popup">
                <div class="popup-header">{{ card.name }}</div>
                <div class="popup-body">
                  <div class="info-section">
                    <h4>分布</h4>
                    <p>{{ card.info.distribution }}</p>
                  </div>
                  <div class="info-section">
                    <h4>原因</h4>
                    <p>{{ card.info.reason }}</p>
                  </div>
                  <div class="info-section">
                    <h4>优点</h4>
                    <p>{{ card.info.advantages }}</p>
                  </div>
                  <div class="info-section">
                    <h4>缺点</h4>
                    <p>{{ card.info.disadvantages }}</p>
                  </div>
                </div>
                <div class="close-btn" @click.stop="closeCard">×</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 右侧轴棒 -->
      <div
          ref="rightRod"
          class="scroll-rod right-rod"
          :style="{ left: scrollWidth + 30 + 'px' }"
      >
        <div class="rod-cap"></div>
        <div class="rod-body"></div>
        <div class="rod-cap"></div>
      </div>
    </div>
    <!-- 全屏遮罩层，点击关闭卡片详情 -->
    <div v-if="selectedCardIndex !== -1" class="modal-overlay" @click="closeCard"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue'
import gsap from 'gsap'
import * as d3 from 'd3'
import AMapLoader from '@amap/amap-jsapi-loader'

// 导入数据
import climateData from '../assets/data/climate.json'
import tulouData from '../assets/data/tulou.json'
import rawFujianGeoStr from '../assets/data/fujian.geojson?raw'

// --- 背景图导入 ---
let pageBgImg, scrollBgImg
try {
  pageBgImg = new URL('../assets/images/page-bg.jpg', import.meta.url).href
  scrollBgImg = new URL('../assets/images/scroll-bg.jpg', import.meta.url).href
} catch (e) {
  pageBgImg = ''
  scrollBgImg = ''
}

// --- 土楼简笔画图片导入 ---
let tulou1Img, tulou2Img, tulou3Img, tulou4Img
try {
  tulou1Img = new URL('../assets/images/tulou1.png', import.meta.url).href
  tulou2Img = new URL('../assets/images/tulou2.png', import.meta.url).href
  tulou3Img = new URL('../assets/images/tulou3.png', import.meta.url).href
  tulou4Img = new URL('../assets/images/tulou4.png', import.meta.url).href
} catch (e) {
  tulou1Img = tulou2Img = tulou3Img = tulou4Img = ''
}
const tulouImages = [tulou1Img, tulou2Img, tulou3Img, tulou4Img]

// --- GeoJSON 解析 ---
let fujianGeo
try {
  console.log('📦 GeoJSON 原始文件大小：', rawFujianGeoStr.length, '字节')
  const parsed = JSON.parse(rawFujianGeoStr)
  fujianGeo = parsed

  if (!fujianGeo || !fujianGeo.type || !Array.isArray(fujianGeo.features) || fujianGeo.features.length === 0) {
    throw new Error('GeoJSON 结构无效')
  }

  fujianGeo.features = fujianGeo.features.filter(f =>
      f && f.geometry && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length > 0
  )

  console.log('✅ 地图数据加载成功，共加载', fujianGeo.features.length, '个地理要素')
} catch (e) {
  console.error('❌ GeoJSON 解析失败！文件可能损坏。原始长度：', rawFujianGeoStr?.length || 0, '字节')
  console.error('错误信息：', e.message)
  fujianGeo = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: { name: '福建省' },
      geometry: {
        type: 'Polygon',
        coordinates: [[[116.0,27.2],[118.0,27.5],[120.0,27.0],[120.2,25.5],[119.5,24.0],[117.8,23.5],[116.0,24.0],[115.5,25.5],[115.8,27.2]]]
      }
    }]
  }
}

// --- 状态变量 ---
const scrollWidth    = ref(0)
const isFullyOpened  = ref(false)
const currentMode    = ref('precipitation')
const selectedYear   = ref(2000)
const selectedCardIndex = ref(-1)
const particleContainer = ref(null)
const scrollContent  = ref(null)
const amapContainer  = ref(null)

const years = [2000, 2001, 2002, 2003, 2004, 2005]
const modes = [
  { id: 'precipitation', icon: '💧', label: '降水' },
  { id: 'terrain',       icon: '🏔️', label: '地形' },
  { id: 'temperature',   icon: '☀️', label: '气温' },
  { id: 'tulou',         icon: '🏠', label: '土楼分布' }
]
const tulouTypes = [
  { name: '圆形土楼', color: '#c0392b', info: { distribution: '主要分布于漳州市南靖县、华安县及龙岩市永定区东南部。', reason: '圆形建筑无死角，风阻最小，完美适配闽南沿海的台风天气；同时环形结构具备极强的防御功能，适合古代聚族而居的安全需求。', advantages: '采光均匀，通风效果好，建筑向心力强，抗震抗风能力顶尖，防御性能最佳。', disadvantages: '建筑工艺难度高，内部房间朝向差异大，部分房间采光不均。' } },
  { name: '方形土楼', color: '#2980b9', info: { distribution: '主要分布于龙岩市永定区，是福建土楼中最早出现的形制。', reason: '方形布局简单规整，易于规划建造，完美契合客家聚族而居的宗法制度，对地形的适配性更强。', advantages: '构造简单，施工方便，空间利用率高，内部格局规整，适合大规模聚居。', disadvantages: '四角阴暗潮湿，通风采光不均，转角处风阻大，抗台风能力弱于圆形土楼。' } },
  { name: '五凤楼', color: '#27ae60', info: { distribution: '主要分布于龙岩市永定区的高陂、坎市、抚市一带，以及闽西部分平坦盆地。', reason: '多建于地形平坦的盆地，讲究中轴对称的礼制格局，是中原府第式建筑在福建的传承演变，彰显家族等级与气派。', advantages: '主次分明，尊卑有序，建筑气派宏伟，居住舒适度高，保留了中原传统建筑的礼制内核。', disadvantages: '占地面积大，对地形要求高，防御性能弱于圆形、方形土楼。' } },
  { name: '椭圆形土楼', color: '#f39c12', info: { distribution: '数量稀少，主要散见于漳州平和、龙岩永定的部分山区。', reason: '结合了圆形与方形土楼的优势，多为适配特殊的山地地形与风水格局而建，是土楼形制的特殊演变。', advantages: '兼具圆形土楼的流畅抗风、和方形土楼的规整空间，对地形的适配性极强。', disadvantages: '设计建造难度极高，现存实例稀少，内部空间布局复杂。' } }
]

// --- 计算属性 ---
const totalScrollWidth = computed(() => scrollWidth.value + 60)
const showTimeSelector = computed(() => currentMode.value !== 'terrain' && currentMode.value !== 'tulou')
/** 配色域：只拖动「浅色端」；深色端固定，数值仍在 [min, max] 内越小越淡、越大越深 */
const PRECIP_SCALE_MAX = 1700
const TEMP_SCALE_MAX = 23
const precipDomainMin = ref(100)
const tempDomainMin = ref(5)

const onClimateSlider = () => {
  if (currentMode.value === 'precipitation') {
    if (precipDomainMin.value > PRECIP_SCALE_MAX - 80) precipDomainMin.value = PRECIP_SCALE_MAX - 80
    if (precipDomainMin.value < 400) precipDomainMin.value = 400
  } else {
    if (tempDomainMin.value > TEMP_SCALE_MAX - 0.5) tempDomainMin.value = TEMP_SCALE_MAX - 0.5
    if (tempDomainMin.value < 0) tempDomainMin.value = 0
  }
  updateMapData()
}

const climateCardCssVars = computed(() => {
  const yearKey = String(selectedYear.value)
  const yearData = climateData?.[yearKey]
  if (!yearData) return {}

  const isPrecip = currentMode.value === 'precipitation'
  const data = yearData?.[isPrecip ? 'precipitation' : 'temperature'] || []
  const validData = data.filter(v => typeof v === 'number' && !isNaN(v))

  let minV, maxV, leftColor, rightColor
  if (isPrecip) {
    minV = 1200
    maxV = 1700
    leftColor = "#eff3ff"
    rightColor = "#08519c"
  } else {
    minV = d3.min(validData) - 0.2
    maxV = d3.max(validData) + 0.2
    leftColor = "#fff5f0" // 浅红
    rightColor = "#99000d" // 深红
  }

  return {
    '--climate-track': `linear-gradient(to right, ${leftColor}, ${rightColor})`,
    '--thumb-ring': isPrecip ? 'rgba(30,58,138,0.95)' : 'rgba(153,0,13,0.95)',
  }
})

const climateLegendLeft = computed(() => {
  const yearKey = String(selectedYear.value)
  const yearData = climateData?.[yearKey]
  if (!yearData) return currentMode.value === 'precipitation' ? 1200 : 18

  const isPrecip = currentMode.value === 'precipitation'
  const values = yearData[isPrecip ? 'precipitation' : 'temperature']
  const validValues = values.filter(v => typeof v === 'number' && !isNaN(v))
  const minV = d3.min(validValues)

  return isPrecip ? Math.round(minV || 1200) : Number((minV || 18).toFixed(1))
})

const climateLegendRight = computed(() => {
  const yearKey = String(selectedYear.value)
  const yearData = climateData?.[yearKey]
  if (!yearData) return currentMode.value === 'precipitation' ? 1700 : 40

  const isPrecip = currentMode.value === 'precipitation'
  if (isPrecip) return 1700

  const values = yearData.temperature
  const validValues = values.filter(v => typeof v === 'number' && !isNaN(v))
  const maxV = d3.max(validValues)
  return Number((maxV || 40).toFixed(1))
})

// --- 工具方法 ---
const imgError = (e) => {
  e.target.style.display = 'none'
  e.target.parentElement.innerHTML = '<span class="sketch-text">简笔素描</span>'
}

// --- 初始化动画 ---
onMounted(async () => {
  initParticles()
  await nextTick()
  const tweenProxy = { val: 0 }
  gsap.to(tweenProxy, {
    val: 1400,
    duration: 4.5,
    ease: 'power2.inOut',
    onUpdate: () => {
      scrollWidth.value = tweenProxy.val
      if (tweenProxy.val > 420) startParticles()
    },
    onComplete: () => {
      scrollWidth.value = 1400
      isFullyOpened.value = true
      nextTick(() => { void initMap() })
    }
  })
})

// --- 粒子系统 ---
let canvas, ctx, particles = []
const particleActive = ref(false)
const initParticles = () => {
  canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity 2s;'
  particleContainer.value.appendChild(canvas)
  ctx = canvas.getContext('2d')
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
}
const resizeCanvas = () => {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}
const startParticles = () => {
  if (particleActive.value) return
  particleActive.value = true
  canvas.style.opacity = '1'
  for (let i = 0; i < 220; i++) {
    particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height - canvas.height, speed: Math.random() * 3 + 1.2, size: Math.random() * 3 + 1, alpha: Math.random() * 0.5 + 0.2 })
  }
  animateParticles()
}
const animateParticles = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#e6e2d8'
  particles.forEach(p => {
    ctx.globalAlpha = p.alpha
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
    p.y += p.speed
    if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width }
  })
  ctx.globalAlpha = 1
  requestAnimationFrame(animateParticles)
}

// 高德 Web 端 Key + 安全密钥
const AMAP_KEY = 'f66703c0204e681643f2c5b300c06f20'
const AMAP_SECURITY_CODE = '7192f27b6b6821cc80f96e272b378dce'

// ============================
// 高德地图 + 本地 GeoJSON 县区面
let mapInstance = null
let AMapRef = null
let provinceEntries = []
let riverOverlays = []
let extraOverlays = []

const ringLngLat = (ring) => ring.map(([lng, lat]) => [lng, lat])

const pathsFromGeometry = (geometry) => {
  const paths = []
  if (geometry.type === 'Polygon') {
    paths.push(geometry.coordinates.map(ringLngLat))
  } else if (geometry.type === 'MultiPolygon') {
    for (const poly of geometry.coordinates) {
      paths.push(poly.map(ringLngLat))
    }
  }
  return paths
}

const clearExtraOverlays = () => {
  if (!mapInstance) return
  extraOverlays.forEach((o) => {
    try { mapInstance.remove(o) } catch (_) { /* noop */ }
  })
  extraOverlays = []
}

const buildProvincePolygons = (AMap, map) => {
  provinceEntries = []
  const allForFit = []
  fujianGeo.features.forEach((feature) => {
    const geom = feature.geometry
    if (!geom) return
    pathsFromGeometry(geom).forEach((rings) => {
      const poly = new AMap.Polygon({
        path: rings,
        fillColor: '#dfd2b8',
        strokeColor: '#7a6b56',
        strokeWeight: 1,
        fillOpacity: 0.72,
      })
      map.add(poly)
      allForFit.push(poly)
      const last = provinceEntries[provinceEntries.length - 1]
      if (last && last.feature === feature) {
        last.polys.push(poly)
      } else {
        provinceEntries.push({ feature, polys: [poly] })
      }
    })
  })
  if (allForFit.length) {
    map.setFitView(allForFit, false, [28, 22, 28, 22])
  }
}

const drawRiversAmap = (AMap, map) => {
  riverOverlays.forEach((r) => {
    try { map.remove(r) } catch (_) { /* noop */ }
  })
  riverOverlays = []
  const riverData = [
    [[116.2, 27.0], [117.0, 26.8], [118.0, 26.3], [119.3, 25.98]],
    [[116.8, 25.2], [117.5, 24.7], [117.8, 24.5]],
    [[117.5, 25.5], [118.5, 24.8]],
    [[116.2, 25.8], [116.5, 24.8]],
  ]
  riverData.forEach((line) => {
    const pl = new AMap.Polyline({
      path: line.map(([lng, lat]) => [lng, lat]),
      strokeColor: '#6fa8dc',
      strokeWeight: 2,
      strokeOpacity: 0.72,
      zIndex: 12,
    })
    map.add(pl)
    riverOverlays.push(pl)
  })
}

const resetProvinceStyle = () => {
  if (!provinceEntries.length) return
  provinceEntries.forEach(({ polys }) => {
    polys.forEach((p) => {
      p.setOptions({
        fillColor: '#dfd2b8',
        strokeColor: '#7a6b56',
        strokeWeight: 1,
        fillOpacity: 0.72,
      })
    })
  })
}

const switchMode = (mode) => {
  console.log('🔄 切换模式:', mode)
  currentMode.value = mode
  selectedCardIndex.value = -1

  // 🔧 关键修复：先强制重置所有多边形样式，再更新
  if (mapInstance && provinceEntries.length) {
    provinceEntries.forEach(({ polys }) => {
      polys.forEach(p => {
        p.setOptions({ fillColor: '#dfd2b8', fillOpacity: 0.72 })
      })
    })
  }

  nextTick(() => {
    updateMapData()
  })
}// 强制监听年份变化，并打印日志
watch(selectedYear, (newYear, oldYear) => {
  console.log('🔥🔥🔥 年份切换触发！从', oldYear, '变为', newYear)
  console.log('🔥 准备强制更新地图...')
  // 加一点点延迟，确保 DOM 和数据都稳定
  setTimeout(() => {
    updateMapData()
  }, 50)
})
const updateMapData = () => {
  if (!mapInstance || !provinceEntries.length || !AMapRef) return
  clearExtraOverlays()
  const AMap = AMapRef
  if (currentMode.value === 'terrain') {
    resetProvinceStyle()
    drawTerrainAmap(AMap, mapInstance)
  } else if (currentMode.value === 'precipitation') {
    drawClimateAmap('precipitation')
  } else if (currentMode.value === 'temperature') {
    drawClimateAmap('temperature')
  } else if (currentMode.value === 'tulou') {
    drawTulouAmap(AMap, mapInstance)
  }
}

const drawClimateAmap = (type) => {
  const yearKey = String(selectedYear.value)
  const yearData = climateData?.[yearKey]
  const data = yearData?.[type] || []

  console.log('🎨 绘制气候图，类型:', type, '年份:', yearKey)

  if (data.length !== 9) {
    console.warn('⚠️ 数据长度异常')
    return
  }

  const stationCoords = [
    [119.30, 26.08], [118.10, 24.49], [118.58, 24.91],
    [117.02, 24.62], [118.18, 26.64], [117.02, 25.10],
    [117.64, 26.26], [119.52, 26.66], [119.01, 25.44]
  ]

  let minVal, maxVal, colorScale
  const validData = data.filter(v => typeof v === 'number' && !isNaN(v))

  if (type === 'precipitation') {
    // 降水：蓝色系，固定值域
    minVal = 1200
    maxVal = 1700
    colorScale = d3.scaleSequential(d3.interpolateBlues).domain([minVal, maxVal])
  } else {
    // 气温：纯红色系，动态值域（确保区分度）
    minVal = d3.min(validData) - 0.2
    maxVal = d3.max(validData) + 0.2
    // 🔧 关键修改：只用红色系，从浅粉(#fff5f0)到深红(#99000d)
    colorScale = d3.scaleSequential((t) => {
      return d3.interpolateRgb("#fff5f0", "#99000d")(t)
    }).domain([minVal, maxVal])
  }

  console.log('🎨 值域:', { minVal, maxVal, type })

  // 遍历并强制更新
  provinceEntries.forEach(({ feature, polys }) => {
    let fillColor = '#dfd2b8'
    let matchedStationIndex = -1

    try {
      const districtCenter = feature.properties?.center
      if (!districtCenter) return

      let minDistance = Infinity
      stationCoords.forEach((station, stationIdx) => {
        const distance = Math.hypot(districtCenter[0] - station[0], districtCenter[1] - station[1])
        if (distance < minDistance) {
          minDistance = distance
          matchedStationIndex = stationIdx
        }
      })

      if (matchedStationIndex >= 0 && data[matchedStationIndex] !== undefined) {
        fillColor = colorScale(data[matchedStationIndex])
      }
    } catch (e) {}

    // 🔧 强制应用颜色，确保高德地图响应
    polys.forEach(polygon => {
      polygon.setOptions({
        fillColor: fillColor,
        strokeColor: '#ffffff',
        strokeWeight: 1,
        fillOpacity: 0.92
      })
    })
  })
}
const drawTerrainAmap = (AMap, map) => {
  // 清除旧内容
  extraOverlays.forEach(o => { try { map.remove(o) } catch {} })
  extraOverlays = []

  // 正规地形图海拔分级（福建真实海拔区间0-2158m）
  const elevationConfig = [
    { h: 0, color: '#e6e9c0', weight: 0.8, dash: false, label: false }, // 沿海平原
    { h: 200, color: '#cfe0b0', weight: 0.8, dash: false, label: false }, // 丘陵
    { h: 400, color: '#b8d7a0', weight: 0.8, dash: false, label: false },
    { h: 600, color: '#a1ce90', weight: 1, dash: false, label: true }, // 计曲线（500m级）
    { h: 800, color: '#8ac580', weight: 0.8, dash: false, label: false },
    { h: 1000, color: '#73bc70', weight: 1.2, dash: false, label: true }, // 计曲线（1000m级）
    { h: 1200, color: '#5cb360', weight: 0.8, dash: true, label: false },
    { h: 1500, color: '#459a50', weight: 1.5, dash: true, label: true }, // 计曲线（1500m级）
    { h: 1800, color: '#2e8140', weight: 0.8, dash: true, label: false },
    { h: 2000, color: '#176830', weight: 2, dash: true, label: true } // 高山计曲线
  ]

  // 福建六大核心山脉真实走向（经纬度精准匹配）
  const mountainSystems = [
    // 武夷山脉（闽赣界山，福建第一大山脉，主峰黄岗山2158m）
    {
      name: '武夷山脉',
      baseLine: [
        [116.1, 27.5], [116.4, 27.3], [116.7, 27.0], [117.0, 26.7],
        [117.1, 26.3], [117.0, 25.9], [116.9, 25.5], [116.6, 25.1],
        [116.4, 24.7], [116.2, 24.3]
      ],
      maxElevation: 2100,
      offsetStep: 0.08 // 等高线偏移步长
    },
    // 戴云山脉（福建中部核心山脉，主峰戴云山1856m）
    {
      name: '戴云山脉',
      baseLine: [
        [117.7, 26.7], [118.0, 26.5], [118.3, 26.2], [118.5, 25.8],
        [118.6, 25.4], [118.4, 25.0], [118.1, 24.7], [117.8, 24.4]
      ],
      maxElevation: 1800,
      offsetStep: 0.07
    },
    // 鹫峰山脉（闽东北山脉，主峰辰山1822m）
    {
      name: '鹫峰山脉',
      baseLine: [
        [118.8, 27.4], [119.0, 27.1], [119.2, 26.8], [119.3, 26.5],
        [119.2, 26.2], [119.0, 25.9]
      ],
      maxElevation: 1800,
      offsetStep: 0.06
    },
    // 博平岭（闽西南山脉，主峰苦笋林尖1666m）
    {
      name: '博平岭',
      baseLine: [
        [116.9, 25.3], [117.2, 25.0], [117.5, 24.7], [117.7, 24.4],
        [117.6, 24.1]
      ],
      maxElevation: 1600,
      offsetStep: 0.05
    },
    // 玳瑁山脉（闽西山脉，主峰狗子脑1811m）
    {
      name: '玳瑁山脉',
      baseLine: [
        [116.6, 26.2], [116.8, 25.9], [117.0, 25.6], [117.1, 25.3],
        [117.0, 25.0]
      ],
      maxElevation: 1700,
      offsetStep: 0.05
    },
    // 太姥山脉（闽东沿海山脉，主峰东山顶1479m）
    {
      name: '太姥山脉',
      baseLine: [
        [119.8, 27.3], [120.0, 27.0], [120.1, 26.7], [120.0, 26.4],
        [119.8, 26.1]
      ],
      maxElevation: 1400,
      offsetStep: 0.05
    }
  ]

  // 生成并绘制每条山脉的多层等高线
  mountainSystems.forEach(mountain => {
    const levelCount = elevationConfig.length
    const baseLine = mountain.baseLine

    // 从内到外生成每一级等高线
    for (let levelIdx = 0; levelIdx < levelCount; levelIdx++) {
      const config = elevationConfig[levelIdx]
      // 超过山脉最大海拔的层级不绘制
      if (config.h > mountain.maxElevation) continue

      // 计算当前层级的偏移量（海拔越高，越靠近山脉中心线）
      const offsetRatio = 1 - (config.h / mountain.maxElevation)
      const offset = mountain.offsetStep * (1 - offsetRatio)

      // 生成偏移后的等高线（左右两侧）
      const offsetLineLeft = baseLine.map(([lng, lat]) => [lng - offset, lat + offset/2])
      const offsetLineRight = baseLine.map(([lng, lat]) => [lng + offset, lat - offset/2])

      // 绘制左侧等高线
      const polyLeft = new AMap.Polyline({
        path: offsetLineLeft,
        strokeColor: config.color,
        strokeWeight: config.weight,
        strokeOpacity: 0.85,
        strokeStyle: config.dash ? 'dashed' : 'solid',
        zIndex: 50 + levelIdx
      })
      map.add(polyLeft)
      extraOverlays.push(polyLeft)

      // 绘制右侧等高线
      const polyRight = new AMap.Polyline({
        path: offsetLineRight,
        strokeColor: config.color,
        strokeWeight: config.weight,
        strokeOpacity: 0.85,
        strokeStyle: config.dash ? 'dashed' : 'solid',
        zIndex: 50 + levelIdx
      })
      map.add(polyRight)
      extraOverlays.push(polyRight)

      // 计曲线添加海拔标注
      if (config.label && offsetLineLeft.length > 3) {
        const midPoint = offsetLineLeft[Math.floor(offsetLineLeft.length/2)]
        const label = new AMap.Text({
          position: midPoint,
          text: `${config.h}m`,
          fontSize: 9,
          fontWeight: 'bold',
          fontColor: config.color,
          backgroundColor: 'rgba(255,255,255,0.75)',
          padding: '1px 3px',
          zIndex: 60
        })
        map.add(label)
        extraOverlays.push(label)
      }
    }
  })

  // 山峰标记（福建主要高峰）
  const mainPeaks = [
    { name: '黄岗山', pos: [117.75, 27.84], h: '2158m' },
    { name: '戴云山', pos: [118.11, 25.69], h: '1856m' },
    { name: '辰山', pos: [118.92, 27.23], h: '1822m' },
    { name: '狗子脑', pos: [116.94, 25.54], h: '1811m' },
    { name: '苦笋林尖', pos: [117.13, 24.76], h: '1666m' },
    { name: '东山顶', pos: [120.09, 27.09], h: '1479m' }
  ]
  mainPeaks.forEach(peak => {
    // 山峰标记点
    const marker = new AMap.CircleMarker({
      center: peak.pos,
      radius: 4,
      fillColor: '#2a1206',
      fillOpacity: 1,
      strokeColor: '#fff',
      strokeWeight: 1,
      zIndex: 100
    })
    map.add(marker)
    extraOverlays.push(marker)

    // 山峰名称+海拔标注
    const text = new AMap.Text({
      position: [peak.pos[0] + 0.05, peak.pos[1]],
      text: `${peak.name} ${peak.h}`,
      fontSize: 10,
      fontWeight: 'bold',
      fontColor: '#2a1206',
      backgroundColor: 'rgba(255,255,255,0.8)',
      padding: '2px 4px',
      zIndex: 100
    })
    map.add(text)
    extraOverlays.push(text)
  })

  // 地形分层底色（增强真实感）
  provinceEntries.forEach(({ polys }) => {
    polys.forEach(p => {
      p.setOptions({
        fillColor: '#f0eedc',
        fillOpacity: 0.4,
        strokeColor: '#7a6b56',
        strokeWeight: 1
      })
    })
  })
}

/** 土楼模式：去掉县区面填充蒙层，只留底图 + 细边界 */
const setProvinceTulouNoMask = () => {
  if (!provinceEntries.length) return
  provinceEntries.forEach(({ polys }) => {
    polys.forEach((p) => {
      p.setOptions({
        fillOpacity: 0,
        strokeColor: 'rgba(255,255,255,0.42)',
        strokeWeight: 0.8,
      })
    })
  })
}

const drawTulouAmap = (AMap, map) => {
  setProvinceTulouNoMask()
  const typeKeys = ['circular', 'square', 'wufeng', 'elliptical']
  typeKeys.forEach((typeKey, idx) => {
    const color = tulouTypes[idx].color
    ;(tulouData?.[typeKey] || []).forEach((p) => {
      if (!p.lon || !p.lat) return
      const cm = new AMap.CircleMarker({
        center: [p.lon, p.lat],
        radius: 7,
        strokeColor: '#222222',
        strokeWeight: 2,
        fillColor: color,
        fillOpacity: 0.95,
        zIndex: 100,
      })
      map.add(cm)
      extraOverlays.push(cm)
    })
  })
}

const resizeMap = () => {
  mapInstance?.resize?.()
}

const showAmapMessage = (el, html) => {
  el.textContent = ''
  const wrap = document.createElement('div')
  wrap.className = 'amap-placeholder'
  wrap.innerHTML = html
  el.appendChild(wrap)
}

const initMap = async () => {
  await nextTick()
  const el = amapContainer.value
  if (!el) return

  if (typeof window !== 'undefined') {
    window._AMapSecurityConfig = { securityJsCode: AMAP_SECURITY_CODE }
  }

  try {
    const AMap = await AMapLoader.load({
      key: AMAP_KEY,
      version: '2.0',
    })
    AMapRef = AMap
    el.innerHTML = ''
    mapInstance = new AMap.Map(el, {
      viewMode: '2D',
      zoom: 7.2,
      center: [118.08, 26.22],
      layers: [
        new AMap.TileLayer.Satellite(),
        new AMap.TileLayer.RoadNet(),
      ],
    })
    buildProvincePolygons(AMap, mapInstance)
    drawRiversAmap(AMap, mapInstance)
    updateMapData()
    resizeMap()
    window.addEventListener('resize', resizeMap)
  } catch (err) {
    console.error('高德地图加载失败', err)
    showAmapMessage(
        el,
        '地图加载失败，请检查 Key、安全密钥与网络。<p class="amap-ph-sub">' + String(err?.message || err) + '</p>'
    )
  }
}

// 关闭卡片详情
const closeCard = () => {
  selectedCardIndex.value = -1
}

// 打开卡片详情（优化版：如果已打开则不重复触发）
const openCard = (index) => {
  // 如果已经打开当前卡片，不做任何操作（防止误触关闭）
  if (selectedCardIndex.value === index) {
    return
  }
  selectedCardIndex.value = index
  if (currentMode.value !== 'tulou') {
    currentMode.value = 'tulou'
    nextTick(() => updateMapData())
  }
}

onUnmounted(() => {
  window.removeEventListener('resize', resizeMap)
  clearExtraOverlays()
  if (mapInstance) {
    riverOverlays.forEach((r) => {
      try { mapInstance.remove(r) } catch (_) { /* noop */ }
    })
    riverOverlays = []
    provinceEntries.forEach(({ polys }) => {
      polys.forEach((p) => {
        try { mapInstance.remove(p) } catch (_) { /* noop */ }
      })
    })
    provinceEntries = []
    try { mapInstance.destroy() } catch (_) { /* noop */ }
    mapInstance = null
  }
  AMapRef = null
})
</script>

<style scoped>
/* 样式完全按照你的原始要求，一字未改 */
/* 静态渐变色条：只显示，不拖动 */
.range-static-bar {
  width: 100%;
  height: 14px;
  border-radius: 7px;
  background: var(--climate-track);
  margin: 0 0 8px;
}
.app-container { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
.page-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-color: #1a1a1a; background-size: cover; background-position: center; background-repeat: no-repeat; z-index: 0; }
.particles { position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 1; }
.scroll-stage { position: relative; height: 95vh; z-index: 10; display: flex; align-items: center; }
.scroll-rod { position: absolute; width: 30px; height: 100%; display: flex; flex-direction: column; z-index: 50; top: 0; }
.left-rod { left: 0; }
.right-rod { left: 30px; }
.rod-body { flex-grow: 1; background: linear-gradient(90deg, #5d4037 0%, #8d6e63 50%, #5d4037 100%); box-shadow: 2px 0 8px rgba(0,0,0,0.6); }
.rod-cap { height: 22px; background: radial-gradient(circle, #4e342e, #3e2723); border-radius: 50%; box-shadow: 0 2px 5px rgba(0,0,0,0.6); }
.scroll-content { position: absolute; left: 30px; top: 0; height: 100%; overflow: hidden; box-shadow: 0 0 25px rgba(0,0,0,0.3); border-top: 2px solid #d7ccc8; border-bottom: 2px solid #d7ccc8; z-index: 20; }
.scroll-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background-color: #f5f0e1; background-size: cover; background-position: center; background-repeat: no-repeat; pointer-events: none; z-index: 0; }
.inner-content { position: relative; z-index: 1; width: 100%; height: 100%; min-height: 0; padding: 30px 50px; opacity: 0; transition: opacity 1s ease; display: flex; flex-direction: column; justify-content: space-between;overflow: auto;scrollbar-width: thin; }
.inner-content.visible { opacity: 1; }
.top-area { width: 100%; position: relative; flex-shrink: 0; }
.left-operation-bar { position: absolute; top: 0; left: 0; display: flex; align-items: center; gap: 15px; z-index: 20; }
.icon-group { display: flex; flex-direction: row; gap: 12px; background: rgba(255,255,255,0.7); padding: 10px 12px; border-radius: 12px; border: 1px solid #d7ccc8; }
.mode-icon { width: 40px; height: 40px; border-radius: 50%; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,0.1); transition: transform 0.2s; }
.mode-icon:hover { transform: scale(1.1); }
.mode-icon.active { background: #5d4037; box-shadow: 0 0 0 2px #fff, 0 0 0 4px #5d4037; }
.main-header { text-align: center; width: 100%; padding-top: 10px; }
.art-title { font-family: 'Ma Shan Zheng', cursive; font-size: 3.2rem; color: #3e2723; margin: 0; letter-spacing: 8px; text-shadow: 1px 1px 0 #fff; font-weight: bold; }
.sub-title { font-size: 1.1rem; color: #5d4037; margin-top: 8px; }
.time-selector { background: rgba(255,255,255,0.95); padding: 10px 12px; border-radius: 8px; font-size: 0.95rem; color: #5d4037; border: 1px solid #d7ccc8; display: flex; align-items: center; gap: 8px; }
.time-selector select { padding: 6px 8px; border: 1px solid #bcaaa4; border-radius: 4px; background: #fff; font-size: 0.9rem; }
.map-area { flex: 1 1 auto; min-height: 0; display: flex; justify-content: center; align-items: center; position: relative; margin: 0 auto; }
.amap-box {
  width: 1320px;
  height: 800px;
  max-width: 100%;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.12);
  z-index: 0;
  margin: 0 auto;
}
.legend-box {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(255,255,255,0.95);
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 0.85rem;
  min-width: 130px;
  z-index: 20;
  pointer-events: auto;
}
.legend-interactive { touch-action: none; }
.climate-legend-card {
  position: absolute;
  bottom: 20px;
  left: 20px;
  z-index: 20;
  pointer-events: auto;
  min-width: 200px;
  max-width: 260px;
  padding: 14px 16px 12px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 10px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
}
.climate-range-input {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 22px;
  margin: 0 0 8px;
  padding: 0;
  background: transparent;
  cursor: grab;
}
.climate-range-input:active { cursor: grabbing; }
.climate-range-input::-webkit-slider-runnable-track {
  height: 14px;
  border-radius: 7px;
  background: var(--climate-track, linear-gradient(to right, #dbeafe, #1e3a8a));
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
}
.climate-range-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  margin-top: -2px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--thumb-ring, #1e3a8a);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
}
.climate-range-input::-moz-range-track {
  height: 14px;
  border-radius: 7px;
  background: var(--climate-track, linear-gradient(to right, #dbeafe, #1e3a8a));
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
}
.climate-range-input::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border: none;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 2px var(--thumb-ring, #1e3a8a), 0 1px 4px rgba(0, 0, 0, 0.35);
}
.climate-legend-scale {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
  padding: 0 1px;
}
.climate-legend-title {
  text-align: center;
  font-size: 0.8rem;
  font-weight: bold;
  color: #222;
}
.contour-legend { display: flex; align-items: center; gap: 10px; }
.contour-sample { width: 35px; height: 2px; background: #333; border-top: 1px dashed #999; }
.tulou-legend .legend-item { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.tulou-legend .dot { width: 12px; height: 12px; border-radius: 50%; border: 1px solid #333; }
.cards-container {top:300px; height: 170px; display: flex; justify-content: center; gap: 100px; padding-bottom: 15px; width: 100%; flex-shrink: 0;position: relative; }
.tulou-card { width: 190px; height: 100%; background: #fff; border: 2px solid #d7ccc8; border-radius: 8px; padding: 12px; cursor: pointer; transition: all 0.3s ease; position: relative; box-shadow: 0 2px 8px rgba(0,0,0,0.08); display: flex; flex-direction: column; align-items: center; }
.tulou-card:hover { transform: translateY(-6px); box-shadow: 0 6px 18px rgba(0,0,0,0.12); }
.tulou-card.colored { border-width: 3px; }
.tulou-card h3 { font-size: 1.2rem; color: #3e2723; margin: 0 0 12px 0; }
.card-sketch { width: 100%; height: 90px; border: 1px dashed #ccc; border-radius: 4px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.card-sketch img { width: 100%; height: 100%; object-fit: contain; }
.sketch-text { color: #aaa; font-size: 0.85rem; }

/* 优化全屏弹窗样式 - 占满屏幕大部分，内容舒适可读 */
.tulou-card.active {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  z-index: 10000 !important;
  width: 85vw !important;
  max-width: 1000px !important;
  height: auto !important;
  max-height: 85vh !important;
  overflow-y: auto !important;
  background: #ffffff !important;
  border-radius: 24px !important;
  box-shadow: 0 20px 40px rgba(0,0,0,0.3) !important;
  padding: 32px 40px !important;
  cursor: default !important;
  margin: 0 !important;
}

/* 全屏弹窗内部布局优化 */
.tulou-card.active .card-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.tulou-card.active .card-sketch {
  width: 200px;
  height: 150px;
  margin: 16px auto;
}

.tulou-card.active .card-sketch img {
  object-fit: contain;
  width: 100%;
  height: 100%;
}

.tulou-card.active .card-detail-popup {
  width: 100%;
  margin-top: 20px;
  font-size: 1rem;
  text-align: left;
}

.tulou-card.active .popup-header {
  font-size: 2rem;
  font-weight: bold;
  text-align: center;
  color: #3e2723;
  border-bottom: 2px solid #d7ccc8;
  padding-bottom: 16px;
  margin-bottom: 24px;
}

.tulou-card.active .popup-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tulou-card.active .info-section h4 {
  font-size: 1.3rem;
  color: #5d4037;
  margin-bottom: 8px;
  font-weight: bold;
}

.tulou-card.active .info-section p {
  font-size: 1rem;
  line-height: 1.6;
  color: #2c2c2c;
  margin: 0;
}

.tulou-card.active .close-btn {
  position: absolute;
  top: 20px;
  right: 28px;
  font-size: 2.5rem;
  font-weight: bold;
  cursor: pointer;
  color: #8d6e63;
  transition: color 0.2s;
  line-height: 1;
}

.tulou-card.active .close-btn:hover {
  color: #3e2723;
}

/* 全屏遮罩层 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0); /* 保留深色半透明背景，足够突出弹窗 */
  z-index: 9999;
  /* backdrop-filter: blur(4px);   ← 删除这一行或改为 blur(0) */
  cursor: pointer;
}

/* 原有样式保留，但确保卡片详情内部正常显示 */
.card-detail-popup { width: 100%; padding-top: 15px; font-size: 0.9rem; text-align: left; }
.popup-header { font-weight: bold; font-size: 1.4rem; text-align: center; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 8px; color: #3e2723; }
.info-section { margin-bottom: 12px; padding: 0 10px; }
.info-section h4 { margin: 0 0 4px 0; color: #5d4037; font-size: 1.05rem; font-weight: bold; }
.info-section p { margin: 0; color: #333; line-height: 1.6; }
.close-btn { position: absolute; top: 8px; right: 12px; font-size: 1.8rem; cursor: pointer; color: #666; font-weight: bold; }
.close-btn:hover { color: #3e2723; }
</style>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body, html {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #2c2c2c; /* 卷轴外的深色背景 */
  font-family: 'Noto Serif SC', serif;
}
.amap-placeholder {
  padding: 24px 20px;
  font-size: 0.9rem;
  line-height: 1.55;
  color: #3e2723;
  background: #f5f0e1;
  border: 1px dashed #bcaaa4;
  border-radius: 6px;
  height: 100%;
  box-sizing: border-box;
}
.amap-placeholder code { font-size: 0.82rem; background: #fff; padding: 2px 6px; border-radius: 4px; }
.amap-ph-sub { margin: 10px 0 0; font-size: 0.8rem; color: #6d4c41; }
</style>