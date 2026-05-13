<template>
  <div class="ai-interpretation">
    <!-- 页面标题区 -->
    <div class="page-header">
      <h1 class="page-title">AI智能土楼解读</h1>
      <p class="page-subtitle">一键解锁土楼建筑、历史、民俗全维度知识</p>
      <div class="header-bg"></div>
    </div>

    <!-- 功能切换标签栏 -->
    <div class="tab-bar">
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'qa' }"
        @click="activeTab = 'qa'"
      >
        <span class="tab-icon">💬</span>
        智能问答
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'graph' }"
        @click="activeTab = 'graph'"
      >
        <span class="tab-icon">🕸️</span>
        知识图谱
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'voice' }"
        @click="activeTab = 'voice'"
      >
        <span class="tab-icon">🎙️</span>
        语音讲解
      </button>
    </div>

    <!-- 功能面板区 -->
    <div class="panel-container">
      <!-- 智能问答模块 -->
      <QAModule v-if="activeTab === 'qa'" />
      
      <!-- 知识图谱模块 -->
      <KnowledgeGraphModule v-if="activeTab === 'graph'" />
      
      <!-- 语音讲解模块 -->
      <VoiceGuideModule v-if="activeTab === 'voice'" />
    </div>

    <!-- 底部区域 -->
    <div class="page-footer">
      <button class="back-to-top" @click="scrollToTop">↑ 返回顶部</button>
      <div class="footer-info">
        <p>土楼秘境 · 闽南传奇</p>
      </div>
      <button class="share-btn" @click="sharePage">📤 一键分享</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import QAModule from '../components/QAModule.vue'
import KnowledgeGraphModule from '../components/KnowledgeGraphModule.vue'
import VoiceGuideModule from '../components/VoiceGuideModule.vue'

const activeTab = ref('qa')

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const sharePage = () => {
  if (navigator.share) {
    navigator.share({
      title: '土楼秘境 - AI智能解读',
      text: '探索土楼建筑、历史、民俗全维度知识',
      url: window.location.href
    })
  } else {
    alert('点击右上角菜单分享本页面')
  }
}
</script>

<style scoped>
.ai-interpretation {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e2a1a 0%, #2c2418 50%, #1a1410 100%);
  padding-bottom: 60px;
}

/* 页面标题区 */
.page-header {
  text-align: center;
  padding: 3rem 2rem;
  position: relative;
  overflow: hidden;
}

.page-title {
  font-size: clamp(2rem, 5vw, 3.5rem);
  font-weight: 800;
  background: linear-gradient(135deg, #f7eac5, #e4bc7c, #d4a55a);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  margin-bottom: 1rem;
}

.page-subtitle {
  font-size: 1rem;
  color: #ecd9b4;
  letter-spacing: 2px;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('/tulou-line.svg') no-repeat center;
  background-size: contain;
  opacity: 0.05;
  pointer-events: none;
}

/* 标签栏 */
.tab-bar {
  display: flex;
  justify-content: center;
  gap: 1rem;
  padding: 1rem 2rem;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  margin: 0 2rem 2rem;
  border-radius: 60px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0.8rem 2rem;
  background: transparent;
  border: none;
  border-radius: 40px;
  font-size: 1rem;
  font-weight: 600;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-icon {
  font-size: 1.2rem;
}

.tab-btn:hover {
  background: rgba(255, 200, 100, 0.2);
  color: #ffdd99;
}

.tab-btn.active {
  background: linear-gradient(135deg, #e4bc7c, #d4a55a);
  color: #2c2418;
  box-shadow: 0 4px 15px rgba(228, 188, 124, 0.3);
}

/* 面板容器 */
.panel-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* 底部 */
.page-footer {
  margin-top: 3rem;
  padding: 2rem;
  text-align: center;
  border-top: 1px solid rgba(255, 215, 120, 0.2);
}

.back-to-top {
  background: rgba(228, 188, 124, 0.2);
  border: 1px solid rgba(228, 188, 124, 0.5);
  padding: 0.5rem 1.5rem;
  border-radius: 30px;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
}

.back-to-top:hover {
  background: #e4bc7c;
  color: #2c2418;
}

.footer-info {
  margin: 1rem 0;
  font-size: 0.8rem;
  color: rgba(236, 217, 180, 0.6);
}

.share-btn {
  background: transparent;
  border: 1px solid rgba(228, 188, 124, 0.5);
  padding: 0.5rem 1.5rem;
  border-radius: 30px;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.share-btn:hover {
  background: rgba(228, 188, 124, 0.2);
}

@media (max-width: 768px) {
  .tab-bar {
    margin: 0 1rem 1rem;
    gap: 0.5rem;
  }
  .tab-btn {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }
  .panel-container {
    padding: 0 1rem;
  }
}
</style>