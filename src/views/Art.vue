<template>
  <div class="art-page">
    <div class="bg-image-layer"></div>   <!-- 添加这里 -->
    <div class="bg-texture"></div>
    <button class="back-btn" @click="goBack">
      <span>🏮</span> 返回
    </button>


    <div class="art-container">
      <header class="art-header">
        <h1 class="art-main-title">
          <span class="title-char">土</span>
          <span class="title-char">楼</span>
          <span class="title-char">之</span>
          <span class="title-char">美</span>
        </h1>
        <div class="subtitle-en">THE ART OF EARTH BUILDINGS</div>
        <div class="ornamental-line"></div>
      </header>

      <div class="nav-tabs">
        <button
            v-for="tab in tabs"
            :key="tab.key"
            class="tab-btn"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
        >
          <span class="tab-icon">{{ tab.icon }}</span>
          <span class="tab-label">{{ tab.label }}</span>
        </button>
      </div>

      <div class="content-wrapper">
        <transition name="fade-slide" mode="out-in">
          <div :key="activeTab">
            <!-- 描述面板 -->
            <div v-if="activeTab === 'description'" class="panel desc-panel">
              <div class="desc-card">
                <div class="desc-intro">
                  <h2>世界文化遗产 · 东方古城堡</h2>
                  <p class="text_01">福建土楼，是<span class="highlight-text">2008年列入《世界遗产名录》</span>的珍贵文化瑰宝，
                    被誉为“东方血缘伦理关系与聚族而居传统的活化石”
                  </p>
                  <p class="text_01">
                    它由46座建于15至20世纪的夯土民居组成，绵延120余公里，散落于闽西南的青山绿水间。
                    以圆形、方形为代表的土楼，既是坚不可摧的防御堡垒，也是数百族人共同生活的大型社区。
                    厚重夯土墙、宽大屋檐与内通廊式布局，将宗族秩序、生活智慧与防御需求融为一体，在山水之间写下了人与自然和谐共生的建筑史诗。
                    </p>
                  <p class="text_01">
                    这里不仅是中国传统民居的杰出典范，更是世界建筑史上独一无二的人居奇迹。
                  </p>
                </div>
                <div class="desc-grid">
                  <div class="desc-item">
                    <div class="item-icon">
<!--                      <img src="/pic/Fujian_tulou_main_pic/cartoon/round_tulou.png" alt="some_text" width="205" height="190">-->
                    </div>
                    <h3>夯土智慧</h3>
                    <p>层层夯筑，坚固如石，历经数百年风雨依然屹立。</p>
                  </div>
                  <div class="desc-item">
                    <div class="item-icon">
<!--                      <img src="/pic/Fujian_tulou_main_pic/cartoon/round_tulou.png" alt="some_text" width="205" height="190">-->
                    </div>
                    <h3>圆形哲学</h3>
                    <p>天圆地方，和谐圆满，折射客家人团结互助的精神。</p>
                  </div>
                  <div class="desc-item">
                    <div class="item-icon"></div>
                    <h3>耕读传家</h3>
                    <p>楼内学堂、祠堂俱全，诗礼簪缨，代代相承。</p>
                  </div>
                  <div class="desc-item">
                    <div class="item-icon"></div>
                    <h3>聚族而居</h3>
                    <p>一座土楼就是一个家族王国，同宗共祖，守望相助。</p>
                  </div>
                </div>
                <div class="desc-quote">
                  “世界上最美的民居建筑之一” —— 联合国教科文组织
                </div>
              </div>
            </div>

            <!-- 画廊面板 -->
            <div v-if="activeTab === 'gallery'" class="panel gallery-panel">
              <div class="gallery-grid">
                <div
                    v-for="(img, idx) in galleryImages"
                    :key="idx"
                    class="gallery-item"
                    @click="openLightbox(idx)"
                >
                  <img :src="img.src" :alt="img.title" loading="lazy" />
                  <div class="gallery-overlay">
                    <span class="overlay-text">{{ img.title }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 视频面板：两个本地视频，含简介和版权申明 -->
            <div v-if="activeTab === 'video'" class="panel video-panel">
              <div class="video-grid">
                <!-- 视频 a：南靖田螺坑土楼群 -->
                <div class="video-card">
                  <h3> 南靖土楼 · 四菜一汤</h3>
                  <div class="video-wrapper">
                    <video controls>
                      <source src="/video/a.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="video-description">
                    <p><strong>简介：</strong>楼里见天，“天是方圆”；楼外看楼，“四菜一汤”。</p>
                    <p class="copyright">
                      <strong>版权申明：</strong>本次作品中南靖田螺坑土楼群航拍纪实影像，引自风光摄影博主「裕见」2025年10月发布的福建土楼实拍作品。
                      影像版权归原拍摄作者所有，本次仅用于大学生计算机设计大赛遗产文化数字化创新展示，无任何商业用途。
                    </p>
                  </div>
                </div>
                <!-- 视频 b：承启楼（大鱼海棠取景地） -->
                <div class="video-card">
                  <h3> 承启楼 · 大鱼海棠梦境</h3>
                  <div class="video-wrapper">
                    <video controls>
                      <source src="/video/b.mp4" type="video/mp4" />
                    </video>
                  </div>
                  <div class="video-description">
                    <p>
                      <strong>简介：</strong>在客家土楼的天空，大鱼从梦中游过。承启楼这座“土楼之王”位于福建永定县，
                      它是动画电影《大鱼海棠》的取景地，也是客家土楼中内通廊式圆楼的典型代表之一。
                      这种由客家聚居文化形成的独特建筑，因其独特的造型与福建神秘的文化气氛，已经成为中式浪漫的一个重要象征。
                    </p>
                    <p class="copyright">
                      <strong>版权申明：</strong>本次作品中承启楼实景参考影像，引自官方文旅科普账号「中国国家地理景观」发布的永定客家土楼纪实短片。
                      影像版权归原发布方所有，本次仅用于大学生计算机设计大赛遗产文化数字化创新展示，无任何商业用途。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- 简易灯箱 -->
    <div v-if="lightboxVisible" class="lightbox" @click="closeLightbox">
      <img :src="lightboxSrc" class="lightbox-img" />
      <button class="lightbox-close" @click.stop="closeLightbox">✕</button>
      <div class="lightbox-caption">{{ lightboxCaption }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const tabs = [
  { key: 'description', label: '描 述', icon: '' },
  { key: 'gallery', label: '画 廊', icon: '' },
  { key: 'video', label: '视 频', icon: '' }
];

const activeTab = ref('description');

const galleryImages = ref([
  {src: '/承启楼.jpg', title: '承启楼 · 楼王'},
  {src: '/和贵楼.jpg', title: '和贵楼 · 沼泽浮楼'},
  {src: '/怀远楼.jpg', title: '怀远楼 · 书香双环'},
  {src: '/福裕楼.png', title: '福裕楼 · 五凤腾飞'},
  {src: '/pic/Fujian_tulou_main_pic/round_tulou/圆形2.jpg', title: '土楼晨曦'},
  {src: '/pic/Fujian_tulou_main_pic/round_tulou/圆形4.jpg', title: '土楼生活'},
  {src: '/pic/Fujian_tulou_main_pic/square_tulou/集庆楼（方形.jpg', title: '方形土楼'},
  {src: '/pic/Fujian_tulou_main_pic/alien_tulou/异形楼3.png', title: '土楼群落'},
  {src: '/pic/art/a.jpg', title: '庆祝秋收(一)'},
  {src: '/pic/art/b.jpg', title: '庆祝秋收(二)'},
  {src: '/pic/art/c.jpg', title: '中心祖堂(一)'},
  {src: '/pic/art/d.jpg', title: '中心祖堂(二)'},
  {src: '/pic/art/e.jpg', title: '日照土楼'},
  {src: '/pic/art/f.jpg', title: '悠悠乡中'},
  {src: '/pic/art/g.jpg', title: '列日之下(一)'},
  {src: '/pic/art/h.jpg', title: '列日之下(二)'},
]);

const lightboxVisible = ref(false);
const lightboxSrc = ref('');
const lightboxCaption = ref('');

const openLightbox = (idx) => {
  lightboxSrc.value = galleryImages.value[idx].src;
  lightboxCaption.value = galleryImages.value[idx].title;
  lightboxVisible.value = true;
  document.body.style.overflow = 'hidden'; // 禁止背景滚动
};

const closeLightbox = () => {
  lightboxVisible.value = false;
  document.body.style.overflow = 'auto'; // 恢复滚动
};

const goBack = () => {
  router.back();
};

// 页面滚动修复：组件挂载时允许滚动，卸载时恢复原样
const originalOverflow = ref('');

onMounted(() => {
  originalOverflow.value = document.body.style.overflow || '';
  document.body.style.overflow = 'auto';
});

onUnmounted(() => {
  document.body.style.overflow = originalOverflow.value;
});
</script>

<style scoped>
/* 整体页面风格，与项目保持一致的中式复古韵味 */
.art-page {
  min-height: 100vh;
  background: linear-gradient(145deg, #fef5e7 0%, #f1e5d2 100%);
  position: relative;
  padding: 2rem 1.5rem;
  font-family: 'Noto Serif SC', 'Quicksand', 'Inter', serif;
}

/* 新增样式 */
.bg-image-layer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('/pic/tulou_parameter/background.jpeg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  opacity: 0.3;
  z-index: 0;
  pointer-events: none;
}

/* 背景纹理（宣纸效果） */
.bg-texture {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" opacity="0.05"><path d="M30 10 L10 30 M50 5 L5 50 M80 2 L2 80 M120 1 L1 120 M160 3 L3 160 M190 10 L10 190" stroke="%238b5a2b" stroke-width="0.8" fill="none"/><circle cx="40" cy="40" r="2" fill="%238b5a2b"/><circle cx="140" cy="60" r="2" fill="%238b5a2b"/><circle cx="80" cy="140" r="2" fill="%238b5a2b"/></svg>');
  background-repeat: repeat;
  pointer-events: none;
  z-index: 0;
}

.art-container {
  max-width: 1280px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}

/* 返回按钮 */
.back-btn {
  position: fixed;
  top: 20px;
  left: 20px;
  z-index: 100;
  background: rgba(139, 69, 19, 0.85);
  backdrop-filter: blur(8px);
  border: none;
  color: #ffefcf;
  padding: 8px 20px;
  border-radius: 40px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
  font-family: inherit;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.back-btn:hover {
  background: #a0522d;
  transform: translateY(-2px);
}

/* 头部艺术字 */
.art-header {
  text-align: center;
  margin-bottom: 2rem;
}

.art-main-title {
  font-size: 4rem;
  font-weight: 800;
  letter-spacing: 0.3em;
  margin: 0;
  background: linear-gradient(135deg, #b5651e, #d49c6c, #e7b27d);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.title-char {
  display: inline-block;
  transition: transform 0.3s;
}

.title-char:hover {
  transform: translateY(-5px);
}

.subtitle-en {
  font-size: 0.85rem;
  letter-spacing: 6px;
  color: #9b7b5c;
  margin-top: 0.5rem;
}

.ornamental-line {
  width: 80px;
  height: 2px;
  background: #d4a373;
  margin: 1rem auto 0;
}

/* 导航栏 */
.nav-tabs {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin: 2rem 0 2rem;
  background: rgba(255, 248, 235, 0.7);
  backdrop-filter: blur(4px);
  padding: 0.7rem 2rem;
  border-radius: 60px;
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
  border: 1px solid rgba(210, 150, 70, 0.3);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.tab-btn {
  background: transparent;
  border: none;
  padding: 0.6rem 1.8rem;
  font-size: 1.2rem;
  font-weight: 600;
  border-radius: 40px;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b4c2c;
  font-family: inherit;
}

.tab-icon {
  font-size: 1.3rem;
}

.tab-btn.active {
  background: #c58940;
  color: white;
  box-shadow: 0 6px 14px rgba(185, 110, 30, 0.3);
  transform: translateY(-2px);
}

.tab-btn:not(.active):hover {
  background: #e9cfaa;
  transform: translateY(-2px);
}

/* 内容容器 */
.content-wrapper {
  background: rgba(255, 251, 240, 0.85);
  border-radius: 48px;
  padding: 2rem;
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 230, 0.9);
}

/* 过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

/* 描述面板 */
.desc-card {
  background: #fffef7;
  border-radius: 32px;
  padding: 2rem;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.03);
}

.desc-intro h2 {
  font-size: 1.8rem;
  color: #b55b1c;
  border-left: 5px solid #e7b56e;
  padding-left: 1rem;
  margin-bottom: 1rem;
}

.desc-intro p {
  line-height: 1.8;
  color: #3e2e21;
  font-size: 1.05rem;
  margin-bottom: 1rem;
}

.desc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.8rem;
  margin: 2rem 0;
}

.desc-item {
  text-align: center;
  padding: 1rem;
  background: #fdf3e4;
  border-radius: 24px;
  transition: all 0.3s;
}

.desc-item:hover {
  transform: translateY(-5px);
  background: #fff0df;
}

.item-icon {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.desc-item h3 {
  font-size: 1.3rem;
  margin-bottom: 0.5rem;
  color: #aa6f3c;
}

.desc-item p {
  font-size: 0.9rem;
  line-height: 1.5;
  color: #5c4a34;
}

.desc-quote {
  text-align: center;
  font-style: italic;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px dashed #e2caa6;
  color: #b68b54;
  font-size: 0.95rem;
}

/* 画廊网格 */
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.8rem;
}

.gallery-item {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  cursor: pointer;
  aspect-ratio: 4 / 3;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s ease;
}

.gallery-item:hover {
  transform: scale(1.02);
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.4s;
}

.gallery-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.7) 0%, transparent);
  padding: 1rem;
  text-align: center;
  transform: translateY(0);
  transition: 0.2s;
}

.overlay-text {
  color: white;
  font-weight: 500;
  font-size: 1rem;
  letter-spacing: 1px;
}

.gallery-item:hover .gallery-overlay {
  background: linear-gradient(0deg, rgba(100, 60, 20, 0.85) 0%, transparent);
}

/* 视频面板 */
.video-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2rem;
}

.video-card {
  background: #fffaf0;
  border-radius: 28px;
  padding: 1.2rem;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s;
}

.video-card:hover {
  transform: translateY(-4px);
}

.video-card h3 {
  font-size: 1.3rem;
  margin-bottom: 1rem;
  color: #b55b1c;
  text-align: center;
}

.video-wrapper {
  position: relative;
  width: 100%;
  padding-bottom: 56.25%;
  height: 0;
  border-radius: 20px;
  overflow: hidden;
  background: #000;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.2);
}

.video-wrapper iframe,
.video-wrapper video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.video-description {
  margin-top: 12px;
  text-align: left;
  font-size: 0.85rem;
  color: #4a3724;
  line-height: 1.5;
}

.video-description p {
  margin: 8px 0;
}

.copyright {
  font-size: 0.75rem;
  color: #886e4c;
  background: #fef5e7;
  padding: 6px 8px;
  border-radius: 12px;
  border-left: 3px solid #d4a373;
}

/* 灯箱 */
.lightbox {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  cursor: pointer;
  backdrop-filter: blur(8px);
}

.lightbox-img {
  max-width: 85%;
  max-height: 85%;
  object-fit: contain;
  border-radius: 12px;
  box-shadow: 0 0 40px rgba(0, 0, 0, 0.5);
}

.lightbox-close {
  position: absolute;
  top: 30px;
  right: 40px;
  background: rgba(255, 255, 240, 0.2);
  border: none;
  font-size: 2rem;
  color: white;
  cursor: pointer;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  backdrop-filter: blur(8px);
  transition: all 0.2s;
}

.lightbox-close:hover {
  background: rgba(255, 80, 40, 0.8);
  transform: scale(1.05);
}

.lightbox-caption {
  position: absolute;
  bottom: 30px;
  left: 0;
  right: 0;
  text-align: center;
  color: #ffefcf;
  font-size: 1rem;
  background: rgba(0, 0, 0, 0.5);
  padding: 8px;
  border-radius: 30px;
  width: fit-content;
  margin: 0 auto;
}

/* 响应式 */
@media (max-width: 768px) {
  .art-page {
    padding: 1rem;
  }

  .art-main-title {
    font-size: 2.5rem;
    letter-spacing: 0.2em;
  }

  .nav-tabs {
    gap: 0.5rem;
    padding: 0.5rem 1rem;
  }

  .tab-btn {
    padding: 0.4rem 1rem;
    font-size: 1rem;
  }

  .content-wrapper {
    padding: 1rem;
  }

  .desc-grid {
    grid-template-columns: 1fr;
  }

  .gallery-grid {
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  }

  .video-grid {
    grid-template-columns: 1fr;
  }

  .back-btn {
    top: 10px;
    left: 10px;
    padding: 5px 12px;
    font-size: 0.8rem;
  }

  .video-description {
    font-size: 0.75rem;
  }
}

.text_01 {
  text-indent: 2em;  /* 2em 表示缩进当前字体大小的两倍，刚好两个汉字宽度 */
  margin-bottom: -2324px;
}
/* 高亮样式：暖棕色加粗 */
.highlight-text {
  color: #b5651e;
  font-weight: 700;
}
</style>