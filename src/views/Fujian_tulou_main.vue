<template>
  <div class="tulou-page">
    <header class="art-header-new">
      <div class="cn-wrapper">
        <span class="char c-1">福</span>
        <span class="char c-2">建</span>
        <span class="char c-3">土</span>
        <span class="char c-4">楼</span>
        <div class="red-seal-art">福</div>
      </div>

      <div class="en-wrapper">
        <div class="v-line-top"></div>
        <div class="en-text">
          <span>F</span><span>U</span><span>J</span><span>I</span><span>A</span><span>N</span>
          <span class="space"></span>
          <span>T</span><span>U</span><span>L</span><span>O</span><span>U</span>
        </div>
        <div class="v-line-bottom"></div>
      </div>
    </header>

    <button class="summary-btn" @click="goToSummary">
      总结
    </button>

    <main class="gallery-section">
      <div
          v-for="item in tulouTypes"
          :key="item.id"
          class="tulou-card"
          @click="triggerFullScreen(item)"
      >
        <div class="image-wrapper">
          <img :src="item.image" :alt="item.name" class="transparent-img">
        </div>
        <div class="tulou-label">{{ item.name }}</div>
      </div>
    </main>

    <footer class="timeline-area">
      <div class="timeline-box">
        <div class="timeline-header">福建土楼分类</div>
        <div class="timeline-main">
          <div
              v-for="(node, index) in timelineData"
              :key="index"
              class="timeline-node"
              @click="openGallery(node)"
          >
            <div class="node-dot"></div>
            <div class="node-content">
              <span class="name">{{ node.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>

    <Transition name="zoom">
      <div v-if="isFullScreen" class="fullscreen-overlay" @click.self="closeFullScreen">
        <div class="fullscreen-content">
          <img :src="activeTulou?.image" class="full-img" @click="confirmNavigation">

          <div class="action-bar">
            <button class="intro-btn" @click.stop="isDescVisible = true">简要介绍</button>
            <div class="nav-hint">点击图片跳转详情</div>
          </div>
        </div>

        <Transition name="slide-up">
          <div v-if="isDescVisible" class="desc-popup" @click.stop>
            <div class="desc-header">
              <h3>{{ activeTulou?.name }}</h3>
              <button class="close-desc-btn" @click="isDescVisible = false">&times;</button>
            </div>
            <div class="desc-body">
              <p>{{ activeTulou?.desc }}</p>
            </div>
          </div>
        </Transition>

        <button class="close-fs" @click="closeFullScreen">&times;</button>
      </div>
    </Transition>

    <Transition name="slide-up">
      <div v-if="isModalOpen" class="modal-mask" @click.self="isModalOpen = false">
        <div class="modal-window">
          <div class="modal-head">
            <h2>{{ selectedNode?.name }} · 历代影像</h2>
            <button class="close-modal" @click="isModalOpen = false">&times;</button>
          </div>

          <div class="modal-body">
            <swiper
                :modules="[Navigation, Pagination]"
                :slides-per-view="1"
                :space-between="30"
                navigation
                :pagination="{ clickable: true }"
                class="mySwiper"
            >
              <swiper-slide v-for="(item, idx) in selectedNode?.gallery" :key="idx">
                <div class="slide-content">
                  <img :src="item.url" class="carousel-img">
                  <div class="hover-desc-overlay">
                    <p>{{ item.desc }}</p>
                  </div>
                </div>
              </swiper-slide>
            </swiper>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
// 引入 Swiper 组件和样式
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const router = useRouter();

// --- 数据定义 ---
const tulouTypes = ref([
  {
    id: 'round',
    name: '圆形土楼',
    image: '/pic/Fujian_tulou_main_pic/cartoon/round_tulou.png',
    desc: '在福建土楼中，圆楼无疑是形式最为独特、最引人注目的类型。这种平面为圆形、规模巨大、对外封闭、对内开敞、大家族聚居的集体住宅世界上绝无仅有。福建圆楼经初步统计总共1300多座，其中内通廊式圆楼500多座，单元式圆楼约800座。绝大多数圆楼的层数为三、四层，直径30~50米。'
  },
  {
    id: 'square',
    name: '方形土楼',
    image: '/pic/Fujian_tulou_main_pic/cartoon/square_tulou.png',
    desc: '在福建土楼中，方楼是数量最多、变化最为丰富的类型。福建方楼总数1200多座。其中内通廊式方楼900多座，单元式方楼约300座。内通廊式方楼绝大多数为方形或长方形平面。单元式方楼常见平面为前面方形，后面两角抹圆，也有少数四角抹圆的方形平面。'
  },
  {
    id: 'wufeng',
    name: '五凤楼',
    image: '/pic/Fujian_tulou_main_pic/cartoon/wufeng_tulou.png',
    desc: '五凤楼，又名“大夫第”、“府第式”、“笔架楼”，是以两厢房、一门楼等细部构造组成的土楼。其在外形上呈现出三凸两凹的形态，仿佛中国古时架毛笔的笔架，因而得名“笔架楼”。五凤楼主要分布于福建西部漳州地区。'
  },
  {
    id: 'alien',
    name: '异形土楼',
    image: '/pic/Fujian_tulou_main_pic/cartoon/alien_tulou.png',
    desc: '福建土楼除了圆楼、方楼这两种基本类型外，还有一些难以归类的变异形式。其数量虽然不多，却极富特色。它们结合地形，布局自由，形式独特，是福建土楼建筑中极其珍贵的部分。'
  },
]);

const timelineData = ref([

  {
    name: '圆形土楼',
    gallery: [
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/圆形（不知名.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent。' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/圆形2.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent。' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/圆形3.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent。' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/圆形4.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent。' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/怀远楼（圆形.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：ZHANG Jie / 版权：© 南靖县文旅局\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: ZHANG Jie / Copyright: © Nanjing County Bureau of Culture, Sports and Tourism' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/怀远楼（圆形2.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：ZHANG Zhijian / 版权：© 南靖县文旅局\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: ZHANG Zhijian / Copyright: © Nanjing County Bureau of Culture, Sports and Tourism' },
      { url: '/pic/Fujian_tulou_main_pic/round_tulou/承启楼（圆形.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Liu Feng / 版权：© UNESCO\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Liu Feng / Copyright: © UNESCO' }
    ]
  },
  {
    name: '方形土楼',
    gallery: [
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/和贵楼内院（方.png',
        desc: '图片来源：《福建土楼建筑》（黄汉民、陈立慕 著，福建科学技术出版社），金柏苓 摄\n' +
            '英文对照：Source: Fujian Tulou Architecture (by Huang Hanmin, Chen Limu, Fujian Science & Technology Publishing House), photographed by Jin Bailing'},
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方2.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方3.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方4.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方形.jpg',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/方形2.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent' },
      { url: '/pic/Fujian_tulou_main_pic/square_tulou/集庆楼（方形.jpg',
        desc: '图片来源：UNESCO World Heritage Centre / 作者：Ko Hon Chiu Vincent / 版权：© Ko Hon Chiu Vincent\n' +
            '英文对照：Source: UNESCO World Heritage Centre / Author: Ko Hon Chiu Vincent / Copyright: © Ko Hon Chiu Vincent' }
    ]
  },
  {
    name: '五凤楼',
    gallery: [
      { url: '/pic/Fujian_tulou_main_pic/wufeng_tulou/五凤楼.jpg',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/wufeng_tulou/五凤楼1.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/wufeng_tulou/五凤楼2.png',
        desc: '图片来源：中国文化遗产研究院 世界文化遗产主题绘声系列 / 作者：中国文化遗产研究院绘声系列创作团队 / 版权：© 中国文化遗产研究院.' },
      { url: '/pic/Fujian_tulou_main_pic/wufeng_tulou/五凤楼3.jpg',
        desc: '图片来源：黄汉民，陈立慕福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' }
    ]
  },
  {
    name: '异形土楼',
    gallery: [
      { url: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼2.jpg',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼3.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼4.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' },
      { url: '/pic/Fujian_tulou_main_pic/alien_tulou/异形土楼5.png',
        desc: '图片来源：黄汉民，陈立慕。福建土楼建筑 [M]. 福州：福建科学技术出版社，2012.' }
    ]
  },
]);

// --- 状态与逻辑 ---
const isFullScreen = ref(false);
const activeTulou = ref(null);
const isModalOpen = ref(false);
const selectedNode = ref(null);
const isDescVisible = ref(false);
const triggerFullScreen = (item) => {
  activeTulou.value = item;
  isFullScreen.value = true;
};

// 2. 修改关闭全屏的方法，确保同时关闭文字弹窗
const closeFullScreen = () => {
  isFullScreen.value = false;
  isDescVisible.value = false; // 重置文字弹窗状态
};

const confirmNavigation = () => {
  isFullScreen.value = false;
  // router.push(`/parameter/${activeTulou.value.id}`); 连接到Tulou_parameter.vue
  //连接到mapo
  if (activeTulou.value) {
    // 把选中的土楼类型带到地图页
    router.push({
      path: '/home/map',
      query: {
        type: activeTulou.value.id
      }
    })
  }
};

const openGallery = (node) => {
  selectedNode.value = node;
  isModalOpen.value = true;
};

// 跳转至总结页面逻辑
const goToSummary = () => {
  // 请将 '/summary' 替换为您实际配置的总结页面路由路径
  router.push('/home/End');
};
</script>

<style scoped>

.tulou-page {
  width: 99vw;
  height: 98vh; /* 锁定视口高度 */
  overflow: hidden; /* 禁止任何滚动 */

  /* 背景图核心配置 */
  background-image: url('/pic/Fujian_tulou_main_pic/fujian_tulou_mainbackground.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  /* 叠加半透明色，确保文字和内容清晰可见 */
  background-color: rgba(252, 250, 243, 0.3);
  background-blend-mode: overlay;

  position: relative;
  display: flex;
  flex-direction: column;
  padding: 40px;
  box-sizing: border-box; /* 防止 padding 撑大容器导致滚动 */
}

/* 标题总容器 */
.art-header-new {
  position: absolute;
  top: 4vh;
  left: 3vw;
  z-index: 100;
  display: flex;
  align-items: flex-start;
  gap: 25px; /* 中英文之间的间距 */
}

/* 中文竖排组 */
.cn-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.char {
  font-family: "华文行楷", "STKaiti", "Kaiti", serif;
  font-size: 5rem;
  color: #1a1a1a;
  line-height: 1.1;
  text-shadow: 2px 2px 5px rgba(0, 0, 0, 0.1);
  user-select: none;
}

/* 模拟图片中的错落感：左右微调 */
.c-1 {
  transform: translateX(-5px);
}

.c-2 {
  transform: translateX(15px) translateY(-5px);
}

.c-3 {
  transform: translateX(-10px) translateY(-10px);
}

.c-4 {
  transform: translateX(5px) translateY(-15px);
}

/* 红印章：放在最后一个字旁边 */
.red-seal-art {
  position: absolute;
  bottom: 10px;
  right: -25px;
  background: #bd2121;
  color: white;
  font-family: "SimSun", serif;
  font-weight: bold;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  box-shadow: 1px 1px 3px rgba(0, 0, 0, 0.2);
  font-size: 1.2rem;
}

/* 英文竖排组 */
.en-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 20px;
}

.v-line-top, .v-line-bottom {
  width: 1px;
  background: #333;
}

.v-line-top {
  height: 40px;
  margin-bottom: 10px;
}

.v-line-bottom {
  height: 80px;
  margin-top: 10px;
}

.en-text {
  writing-mode: vertical-rl;
  font-family: "Georgia", serif;
  font-size: 0.9rem;
  color: #555;
  letter-spacing: 4px;
  text-transform: uppercase;
  display: flex;
  align-items: center;
}

.en-text .space {
  height: 15px;
}

/* 单词间的空隙 */

.gallery-section {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 30px;
  width: 85%; /* 稍微缩小宽度 */
  margin-left: 12vw; /* 为左侧艺术标题留出足够的展示空间 */
  align-items: center;
}

.tulou-card {
  transition: all 0.4s ease;
}

/* 悬停时让卡片稍微向右上方偏移，避免视觉冲突 */
.tulou-card:hover {
  transform: translateY(-10px) translateX(5px);
}

/* =========================================
   新增：右上角总结按钮样式
========================================= */
.summary-btn {
  position: absolute;
  top: 5vh; /* 与左侧标题高度对称 */
  right: 4vw; /* 靠右对齐 */
  z-index: 20;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(8px);
  border: 2px solid #8b4513;
  color: #8b4513;
  padding: 8px 30px;
  font-size: 1.4rem;
  font-family: "STKaiti", "Kaiti", serif; /* 保持中文字体统一 */
  font-weight: bold;
  letter-spacing: 4px; /* 字间距拉开，增加中式排版感 */
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.summary-btn:hover {
  background: #8b4513;
  color: #fff;
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(139, 69, 19, 0.3);
}

.summary-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 10px rgba(139, 69, 19, 0.2);
}

/* 2. 中间卡片展示区 */
.gallery-section {
  flex: 1; /* 自动撑满 header 和 footer 之间的空间 */
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 40px;
  width: 90%;
  max-width: 1400px;
  margin: 0 auto;
  align-items: center; /* 确保卡片垂直居中 */
}

.tulou-card {
  cursor: pointer;
  text-align: center;
}

.image-wrapper {
  height: 40vh; /* 使用 vh 保证图片在任何屏幕下都不会过大 */
  display: flex;
  align-items: center;
  justify-content: center;
}

.transparent-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.15));
  transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.tulou-card:hover .transparent-img {
  transform: scale(1.15);
}

.tulou-label {
  margin-top: 20px;
  font-size: 1.4rem;
  font-weight: bold;
  color: #2c3e50;
  background: rgba(255, 255, 255, 0.4);
  padding: 5px 15px;
  border-radius: 20px;
  display: inline-block;
}

/* 3. 时间轴样式 */
.timeline-area {
  margin-top: auto;
  padding-bottom: 2vh;
}

.timeline-box {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  padding: 20px 60px;
  border-radius: 100px;
  display: flex;
  align-items: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
}

.timeline-header {
  font-weight: bold;
  padding-right: 40px;
  border-right: 2px solid #333;
  color: #8b4513;
}

.timeline-main {
  flex: 1;
  display: flex;
  justify-content: space-around;
  margin-left: 40px;
  position: relative;
}

.timeline-main::before {
  content: '';
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  height: 2px;
  background: #e0e0e0;
}

.timeline-node {
  position: relative;
  cursor: pointer;
  text-align: center;
  z-index: 2;
}

.node-dot {
  width: 20px;
  height: 20px;
  background: #fff;
  border: 4px solid #8b4513;
  border-radius: 50%;
  margin: 0 auto 10px;
  transition: all 0.3s;
}

.timeline-node:hover .node-dot {
  background: #8b4513;
  transform: scale(1.3);
}

/* 4. 全屏放大层 */
.fullscreen-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.95);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
}

.fullscreen-content {
  text-align: center;
  cursor: pointer;
}

/* 全屏描述文字样式 */
.full-desc {
  color: #fcfaf3;
  margin-top: 0;
  max-width: 700px; /* 限制宽度，防止文字排版过长 */
  margin-left: auto;
  margin-right: auto;
  background: rgba(139, 69, 19, 0.2); /* 淡淡的棕色背景 */
  padding: 20px;
  border-radius: 15px;
  backdrop-filter: blur(5px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.full-desc h3 {
  font-family: "STKaiti", "Kaiti", serif;
  font-size: 2rem;
  margin-bottom: 15px;
  color: #e6b800; /* 亮金色标题 */
  letter-spacing: 5px;
}

.full-desc p {
  font-family: "STKaiti", "Kaiti", serif;
  font-size: 1.2rem;
  line-height: 1.6;
  text-align: justify;
  margin: 0;
}

/* 调整原本跳转提示的间距 */
.nav-hint {
  color: rgba(255, 255, 255, 0.6);
  margin-top: 20px;
  font-size: 1rem;
  letter-spacing: 2px;
}

.full-img {
  max-width: 90vw;
  max-height: 80vh;
  object-fit: contain;
  animation: entrance 0.6s ease-out;
}

/* 操作栏样式 */
.action-bar {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

/* “简要介绍”按钮样式 */
.intro-btn {
  background: #8b4513;
  color: #fff;
  border: none;
  padding: 10px 30px;
  border-radius: 25px;
  font-family: "STKaiti", "Kaiti", serif;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
}

.intro-btn:hover {
  background: #a0522d;
  transform: translateY(-2px);
}

/* 自下而上的文字介绍弹窗 */
.desc-popup {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  max-height: 45vh;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-top-left-radius: 30px;
  border-top-right-radius: 30px;
  padding: 35px 50px;
  box-sizing: border-box;
  z-index: 1100;
  box-shadow: 0 -10px 30px rgba(0,0,0,0.5);
}

.desc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px dashed #ccc;
  padding-bottom: 10px;
}

.desc-header h3 {
  margin: 0;
  font-family: "STKaiti", serif;
  font-size: 2rem;
  color: #8b4513;
}

.close-desc-btn {
  background: #eee;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.desc-body p {
  font-family: "STKaiti", serif;
  font-size: 1.3rem;
  line-height: 1.8;
  color: #333;
  text-align: justify;
  margin: 0;
  overflow-y: auto;
  max-height: 30vh;
}

/* 弹窗滑出动画 */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
}

.nav-hint {
  color: #fff;
  margin-top: 30px;
  font-size: 1.2rem;
  letter-spacing: 4px;
  opacity: 0.8;
}

.close-fs {
  position: absolute;
  top: 40px;
  right: 50px;
  background: none;
  border: none;
  color: white;
  font-size: 3rem;
  cursor: pointer;
}

/* =========================================
   5. 弹窗样式调整 (较小尺寸、轮播图支持)
========================================= */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.modal-window {
  background: #fff;
  width: 60vw; /* 缩小宽度 */
  height: 55vh; /* 缩小高度 */
  border-radius: 20px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.modal-head h2 {
  margin: 0;
  font-size: 1.6rem;
  color: #333;
}

.close-modal {
  background: #f0f0f0;
  border: none;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  font-size: 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.3s;
}

.close-modal:hover {
  background: #e0e0e0;
}

.modal-body {
  flex: 1;
  overflow: hidden; /* 让 swiper 控制内部溢出 */
}

/* Swiper 相关样式 */
.mySwiper {
  width: 100%;
  height: 100%;
}

/* 修改原有的 slide-content 增加定位和裁剪 */
.slide-content {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative; /* 关键：为遮罩层提供定位参考 */
  overflow: hidden; /* 关键：隐藏遮罩层在元素外部的部分 */
  border-radius: 10px;
}

/* 原有的 carousel-img 保持不变 */
.carousel-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 10px;
  transition: transform 0.4s ease; /* 可选：给图片加个悬停微放大的效果 */
}

/* 悬停时的文字遮罩层 */
.hover-desc-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: rgba(0, 0, 0, 0.7); /* 半透明黑色背景 */
  color: #fff;
  padding: 15px 20px;
  box-sizing: border-box;
  text-align: center;
  /* 初始状态向下平移 100% 隐藏，或者设置 opacity: 0 */
  transform: translateY(200%);
  transition: transform 1s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.hover-desc-overlay p {
  margin: 0;
  font-size: 1.1rem;
  font-family: "Kaiti", serif; /* 延续你的中式字体风格 */
  letter-spacing: 2px;
  line-height: 1.5;
  white-space: pre-line;
}

/* 鼠标悬停事件触发 */
.slide-content:hover .hover-desc-overlay {
  transform: translateY(0); /* 遮罩层向上滑入 */
}

/* 可选：鼠标悬停时图片稍微放大，增加纵深感 */
.slide-content:hover .carousel-img {
  transform: scale(1.02);
}

/* 覆盖 Swiper 的默认按钮和分页器颜色 */
:deep(.swiper-button-next), :deep(.swiper-button-prev) {
  color: #8b4513;
  transform: scale(0.7); /* 缩小箭头 */
}

:deep(.swiper-pagination-bullet-active) {
  background: #8b4513;
}

/* =========================================
   过渡动画
========================================= */
/* 放大淡入动画 */
@keyframes entrance {
  from {
    transform: scale(0.5);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.zoom-enter-active, .zoom-leave-active {
  transition: opacity 0.5s;
}

.zoom-enter-from, .zoom-leave-to {
  opacity: 0;
}

/* 弹窗由下而上动画 */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-up-enter-from, .slide-up-leave-to {
  opacity: 0;
  transform: translateY(150px); /* 弹窗初始位置偏下 */
}
</style>