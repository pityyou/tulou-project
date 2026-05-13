<template>
  <div class="graph-module">
    <!-- 搜索框 -->
    <div class="search-area">
      <input 
        type="text" 
        v-model="searchKeyword" 
        @keyup.enter="searchNode"
        placeholder="搜索知识节点..."
        class="graph-search"
      />
      <button @click="searchNode" class="search-btn">🔍 搜索</button>
    </div>

    <!-- 图谱展示区 -->
    <div class="graph-container" ref="graphContainer">
      <canvas ref="graphCanvas" @click="handleCanvasClick" @wheel="handleWheel"></canvas>
      <div v-if="selectedNode" class="node-detail">
        <h4>{{ selectedNode.name }}</h4>
        <p>{{ selectedNode.detail }}</p>
        <button @click="selectedNode = null">关闭</button>
      </div>
    </div>

    <!-- 操作提示 -->
    <div class="graph-controls">
      <button @click="zoomIn">🔍+ 放大</button>
      <button @click="zoomOut">🔍- 缩小</button>
      <button @click="resetView">⟳ 重置</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const graphCanvas = ref(null)
const graphContainer = ref(null)
const searchKeyword = ref('')
const selectedNode = ref(null)
let ctx = null
let nodes = []
let edges = []
let scale = 1
let offsetX = 0, offsetY = 0
let isDragging = false
let dragStartX = 0, dragStartY = 0

// 知识图谱数据
const graphData = {
  nodes: [
    { id: 0, name: '土楼', x: 400, y: 250, detail: '世界文化遗产，中国传统民居的瑰宝，主要分布在福建、广东、江西三省。' },
    { id: 1, name: '建筑', x: 200, y: 150, detail: '土楼建筑以生土为主要材料，采用夯筑技术，造型独特，功能完善。' },
    { id: 2, name: '历史', x: 600, y: 150, detail: '土楼起源于唐宋，成熟于明清，是客家人南迁的历史见证。' },
    { id: 3, name: '民俗', x: 200, y: 380, detail: '土楼内保留着丰富的客家民俗文化，如舞龙、客家山歌等。' },
    { id: 4, name: '非遗', x: 600, y: 380, detail: '土楼营造技艺被列入国家级非物质文化遗产名录。' },
    { id: 5, name: '文旅', x: 400, y: 480, detail: '福建土楼已成为热门旅游目的地，年接待游客数百万。' },
    { id: 6, name: '夯土技艺', x: 100, y: 80, detail: '用生土、石灰、砂石分层夯实，墙体坚固耐用。' },
    { id: 7, name: '防御体系', x: 700, y: 80, detail: '厚墙、铁门、射击孔、瞭望台构成完整防御系统。' },
    { id: 8, name: '客家文化', x: 100, y: 450, detail: '客家民系独特的生活方式、语言、饮食、节庆文化。' }
  ],
  edges: [
    { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 },
    { from: 0, to: 4 }, { from: 0, to: 5 }, { from: 1, to: 6 },
    { from: 1, to: 7 }, { from: 2, to: 7 }, { from: 3, to: 8 }
  ]
}

const initGraph = () => {
  nodes = JSON.parse(JSON.stringify(graphData.nodes))
  edges = JSON.parse(JSON.stringify(graphData.edges))
  drawGraph()
}

const drawGraph = () => {
  if (!graphCanvas.value) return
  
  const container = graphContainer.value
  const canvas = graphCanvas.value
  canvas.width = container.clientWidth
  canvas.height = 400
  
  ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  // 保存状态
  ctx.save()
  ctx.translate(offsetX, offsetY)
  ctx.scale(scale, scale)
  
  // 绘制连线
  edges.forEach(edge => {
    const fromNode = nodes.find(n => n.id === edge.from)
    const toNode = nodes.find(n => n.id === edge.to)
    if (fromNode && toNode) {
      ctx.beginPath()
      ctx.moveTo(fromNode.x, fromNode.y)
      ctx.lineTo(toNode.x, toNode.y)
      ctx.strokeStyle = 'rgba(228, 188, 124, 0.5)'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  })
  
  // 绘制节点
  nodes.forEach(node => {
    ctx.beginPath()
    ctx.arc(node.x, node.y, 25, 0, Math.PI * 2)
    ctx.fillStyle = selectedNode.value?.id === node.id ? '#ffaa33' : 'rgba(228, 188, 124, 0.8)'
    ctx.fill()
    ctx.strokeStyle = '#2c2418'
    ctx.lineWidth = 2
    ctx.stroke()
    
    ctx.fillStyle = '#2c2418'
    ctx.font = 'bold 12px "Noto Serif SC"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(node.name, node.x, node.y)
  })
  
  ctx.restore()
}

const handleCanvasClick = (e) => {
  const rect = graphCanvas.value.getBoundingClientRect()
  const x = (e.clientX - rect.left - offsetX) / scale
  const y = (e.clientY - rect.top - offsetY) / scale
  
  const clickedNode = nodes.find(node => {
    const dx = node.x - x
    const dy = node.y - y
    return Math.sqrt(dx * dx + dy * dy) < 25
  })
  
  if (clickedNode) {
    selectedNode.value = clickedNode
  } else {
    selectedNode.value = null
  }
}

const handleWheel = (e) => {
  e.preventDefault()
  const delta = e.deltaY > 0 ? 0.9 : 1.1
  scale = Math.min(Math.max(scale * delta, 0.5), 2)
  drawGraph()
}

const zoomIn = () => {
  scale = Math.min(scale + 0.1, 2)
  drawGraph()
}

const zoomOut = () => {
  scale = Math.max(scale - 0.1, 0.5)
  drawGraph()
}

const resetView = () => {
  scale = 1
  offsetX = 0
  offsetY = 0
  drawGraph()
}

const searchNode = () => {
  if (!searchKeyword.value) return
  const found = nodes.find(n => n.name.includes(searchKeyword.value))
  if (found) {
    selectedNode.value = found
    // 居中显示
    const container = graphContainer.value
    offsetX = container.clientWidth / 2 - found.x * scale
    offsetY = 200 - found.y * scale
    drawGraph()
  } else {
    alert('未找到相关节点')
  }
}

let isPanning = false
let panStartX = 0, panStartY = 0

const handleMouseDown = (e) => {
  isPanning = true
  panStartX = e.clientX - offsetX
  panStartY = e.clientY - offsetY
  graphCanvas.value.style.cursor = 'grabbing'
}

const handleMouseMove = (e) => {
  if (!isPanning) return
  offsetX = e.clientX - panStartX
  offsetY = e.clientY - panStartY
  drawGraph()
}

const handleMouseUp = () => {
  isPanning = false
  graphCanvas.value.style.cursor = 'grab'
}

onMounted(() => {
  initGraph()
  const canvas = graphCanvas.value
  canvas.addEventListener('mousedown', handleMouseDown)
  canvas.addEventListener('mousemove', handleMouseMove)
  canvas.addEventListener('mouseup', handleMouseUp)
  canvas.addEventListener('mouseleave', handleMouseUp)
  canvas.style.cursor = 'grab'
})

onUnmounted(() => {
  const canvas = graphCanvas.value
  if (canvas) {
    canvas.removeEventListener('mousedown', handleMouseDown)
    canvas.removeEventListener('mousemove', handleMouseMove)
    canvas.removeEventListener('mouseup', handleMouseUp)
  }
})
</script>

<style scoped>
.graph-module {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  padding: 1.5rem;
}

.search-area {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.graph-search {
  flex: 1;
  padding: 0.8rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(228, 188, 124, 0.3);
  border-radius: 30px;
  color: #ecd9b4;
  outline: none;
}

.search-btn {
  padding: 0.8rem 1.5rem;
  background: linear-gradient(135deg, #e4bc7c, #d4a55a);
  border: none;
  border-radius: 30px;
  color: #2c2418;
  font-weight: bold;
  cursor: pointer;
}

.graph-container {
  position: relative;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.graph-container canvas {
  width: 100%;
  height: 400px;
  display: block;
  cursor: grab;
}

.node-detail {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(30, 20, 10, 0.95);
  backdrop-filter: blur(10px);
  padding: 1rem;
  border-radius: 12px;
  max-width: 300px;
  border-left: 3px solid #e4bc7c;
}

.node-detail h4 {
  color: #ffdd99;
  margin-bottom: 0.5rem;
}

.node-detail p {
  color: #ecd9b4;
  font-size: 0.85rem;
  line-height: 1.4;
}

.node-detail button {
  margin-top: 0.5rem;
  padding: 0.3rem 1rem;
  background: rgba(228, 188, 124, 0.3);
  border: none;
  border-radius: 20px;
  color: #ecd9b4;
  cursor: pointer;
}

.graph-controls {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.graph-controls button {
  padding: 0.5rem 1rem;
  background: rgba(228, 188, 124, 0.2);
  border: 1px solid rgba(228, 188, 124, 0.3);
  border-radius: 30px;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.graph-controls button:hover {
  background: rgba(228, 188, 124, 0.4);
}
</style>