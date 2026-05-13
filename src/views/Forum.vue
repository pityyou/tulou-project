<template>
  <div class="forum-page">
    <header class="forum-header">
      <div class="header-text">
        <h2 class="forum-title">土楼茶座 · 交流论坛</h2>
        <p class="forum-subtitle">在此分享你的土楼记忆与文创心得</p>
      </div>
      <button class="btn-create" @click="showCreateModal = true">我要留言</button>
    </header>

    <div class="filter-bar">
      <span
          v-for="tag in categories"
          :key="tag"
          :class="{ active: activeCategory === tag }"
          class="cat-tag"
          @click="activeCategory = tag"
      >
        {{ tag }}
      </span>
    </div>

    <main class="post-container">
      <div
          v-for="post in filteredPosts"
          :key="post.id"
          class="post-card"
          @click="openPost(post)"
      >
        <div class="post-content">
          <div class="post-info-row">
            <span class="post-tag"># {{ post.category }}</span>
            <span class="post-time">{{ post.time }}</span>
          </div>
          <h3 class="post-title">{{ post.title }}</h3>
          <p class="post-excerpt">{{ post.content.substring(0, 80) }}...</p>

          <div class="post-user">
            <div class="user-info-left">
              <span class="user-avatar">👤</span>
              <span class="user-name">{{ post.author }}</span>
            </div>

            <div class="post-stats">
              <span class="stat-item" @click.stop="handleLike(post)">
                <i class="heart-icon">❤️</i>
                <span class="stat-number">{{ post.likes }}</span>
              </span>
              <span class="stat-item">
                <i class="chat-icon">💬</i>
                <span class="stat-number">{{ post.comments.length }}</span>
              </span>
            </div>
          </div>
        </div>

        <div v-if="post.image" class="post-image">
          <img :src="post.image" alt="封面图">
        </div>
      </div>
    </main>

    <transition name="fade">
      <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
        <div class="modal-box create-box">
          <header class="modal-header">
            <h3>撰写新帖</h3>
            <button class="close-icon" @click="showCreateModal = false">✕</button>
          </header>
          <div class="form-body">
            <input v-model="newPost.title" placeholder="标题（吸引人的标题能获得更多赞哦）" type="text">
            <select v-model="newPost.category">
              <option v-for="c in categories.slice(1)" :key="c" :value="c">{{ c }}</option>
            </select>
            <textarea v-model="newPost.content" placeholder="分享你的故事..."></textarea>
            <button class="btn-submit" @click="handlePostSubmit">确认发布</button>
          </div>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="showDetailModal" class="modal-overlay" @click.self="showDetailModal = false">
        <div class="modal-box detail-box">
          <button class="close-icon" @click="showDetailModal = false">✕</button>

          <article class="post-article">
            <span class="detail-cat">{{ selectedPost.category }}</span>
            <h2 class="detail-title">{{ selectedPost.title }}</h2>
            <div class="article-meta">
              <span>作者：{{ selectedPost.author }}</span> | <span>时间：{{ selectedPost.time }}</span>
            </div>

            <div class="article-content">
              <p v-for="(para, index) in selectedPost.content.split('\n')" :key="index">
                {{ para }}
              </p>
            </div>

            <div v-if="selectedPost.image" class="detail-image-box">
              <img :src="selectedPost.image" alt="插图">
            </div>

            <section class="comment-area">
              <div class="interaction-bar">
                <button class="btn-like" @click="handleLike(selectedPost)">
                  ❤️ 赞 ({{ selectedPost.likes }})
                </button>
                <span class="comment-count">共 {{ selectedPost.comments.length }} 条讨论</span>
              </div>

              <div class="comment-input-box">
                <textarea
                    v-model="tempComment"
                    placeholder="写下你的想法... (按 Ctrl + Enter 快捷发送)"
                    @keyup.enter.ctrl="handleAddComment"
                ></textarea>
                <button class="btn-send" @click="handleAddComment">提交留言</button>
              </div>

              <div class="comment-list">
                <div v-for="(c, i) in selectedPost.comments" :key="i" class="comment-item">
                  <div class="comment-user">
                    <strong>{{ c.user }}</strong>
                    <span>{{ c.time }}</span>
                  </div>
                  <p class="comment-text">{{ c.text }}</p>
                </div>
                <div v-if="selectedPost.comments.length === 0" class="empty-comment">
                  暂无留言，快来抢沙发吧！
                </div>
              </div>
            </section>
          </article>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
// 1. 补全导入
import { computed, ref, onMounted } from 'vue';
import {addPoints, userState} from '@/store/userStore';
import { initialDiscussions } from '@/data/ForumData';

const categories = ['全部', '旅行日志', '文创晒单', '土楼历史', '寻根问祖'];
const activeCategory = ref('全部');
const showCreateModal = ref(false);
const showDetailModal = ref(false);
const selectedPost = ref(null);
const tempComment = ref('');


const posts = ref([]);

const saveToLocal = () => {
  localStorage.setItem('tulou_discussions', JSON.stringify(posts.value));
};

onMounted(() => {
  const savedData = localStorage.getItem('tulou_discussions');
  if (savedData) {
    posts.value = JSON.parse(savedData);
  } else {
    // 第一次使用时，克隆一份初始数据
    posts.value = JSON.parse(JSON.stringify(initialDiscussions));
    saveToLocal();
  }
});

const filteredPosts = computed(() => {
  if (activeCategory.value === '全部') return posts.value;
  return posts.value.filter(p => p.category === activeCategory.value);
});

const openPost = (post) => {
  selectedPost.value = post;
  tempComment.value = '';
  showDetailModal.value = true;
};

//  发布新帖：存入数组并同步本地
const handlePostSubmit = () => {
  if (!newPost.value.title || !newPost.value.content) {
    alert("请填写完整的标题和内容");
    return;
  }

  const postData = {
    id: Date.now(),
    category: newPost.value.category,
    title: newPost.value.title,
    content: newPost.value.content,
    author: userState.userName || '当前用户',
    time: new Date().toLocaleDateString(),
    likes: 0,
    comments: []
  };

  posts.value.unshift(postData);
  saveToLocal(); // 保存

  // 触发积分奖励逻辑
  if (typeof addPoints === 'function') {
    addPoints(10);
  }

  showCreateModal.value = false;
  newPost.value = {title: '', category: '旅行日志', content: ''};
};

// 4. 点赞：同步本地
const handleLike = (post) => {
  post.likes++;
  saveToLocal(); // 保存点赞状态
};

// 5. 评论：同步本地
const handleAddComment = () => {
  if (!tempComment.value.trim()) return;

  const now = new Date();
  const timeString = `${now.getMonth() + 1}-${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

  selectedPost.value.comments.push({
    user: userState.userName || "当前用户",
    text: tempComment.value,
    time: timeString
  });

  saveToLocal(); // 保存评论内容
  tempComment.value = "";
};

const newPost = ref({title: '', category: '旅行日志', content: ''});
</script>

<style scoped>

.forum-page {
  min-height: 100vh;
  padding: 40px 10%;
  font-family: "Kaiti", serif;
  color: #5d3a1a;
  box-sizing: border-box;
  background-image:
      linear-gradient(rgba(253, 250, 242, 0.7), rgba(253, 250, 242, 0.7)), /* 70% 不透明度的米色蒙版 */
      url('/pic/background/b.jpeg');

  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}

.forum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #e5d5c5;
  padding-bottom: 25px;
  margin-bottom: 30px;
}

.forum-title {
  font-size: 2.2rem;
  color: #8b4513;
  margin: 0 0 5px 0;
}

.forum-subtitle {
  margin: 0;
  color: #888;
}

.btn-create {
  background: #8b4513;
  color: white;
  border: none;
  padding: 12px 25px;
  border-radius: 8px;
  cursor: pointer;
  font-family: "Kaiti";
  font-weight: bold;
  font-size: 1.1rem;
  transition: 0.3s;
}

.btn-create:hover {
  background: #6b3410;
}

/* ==================== 标签导航 ==================== */
.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
}

.cat-tag {
  padding: 8px 20px;
  background: #eee;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: 0.3s;
}

.cat-tag.active {
  background: #8b4513;
  color: white;
}

/* ==================== 帖子卡片 ==================== */
.post-card {
  background: white;
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 20px;
  display: flex;
  gap: 30px;
  cursor: pointer;
  transition: 0.3s;
  box-shadow: 0 4px 15px rgba(139, 69, 19, 0.05);
  border: 1px solid rgba(139, 69, 19, 0.1);
}

.post-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(139, 69, 19, 0.1);
}

.post-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.post-tag {
  color: #8b4513;
  font-weight: bold;
  font-size: 0.9rem;
}

.post-time {
  color: #aaa;
  font-size: 0.85rem;
  margin-left: 10px;
}

.post-title {
  margin: 12px 0;
  font-size: 1.25rem;
  color: #333;
  line-height: 1.4;
}

.post-excerpt {
  color: #666;
  line-height: 1.6;
  margin-bottom: 15px;
  flex: 1;
}

/* 底部互动区：左侧头像名字，右侧点赞评论 */
.post-user {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px dashed #efe6d5;
  font-size: 0.95rem;
  color: #888;
}

.user-info-left {
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 36px;
  height: 36px;
  background: #f5f0e6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 1.2rem;
  flex-shrink: 0;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
}

.user-name {
  margin: 0;
  font-weight: bold;
  color: #8b4513;
}

.post-stats {
  display: flex;
  gap: 20px;
  align-items: center;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.heart-icon {
  color: #f5222d;
  font-size: 1rem;
  font-style: normal;
}

.chat-icon {
  color: #888;
  font-size: 1rem;
  font-style: normal;
}

.stat-number {
  color: #5d3a1a;
  font-weight: bold;
}

.post-image {
  width: 140px;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #fffdf9;
  box-shadow: 0 4px 10px rgba(139, 69, 19, 0.1);
  flex-shrink: 0;
}

.post-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ==================== 弹窗通用样式 ==================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(139, 69, 19, 0.25);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5000;
}

.modal-box {
  background: #fdfaf2;
  border-radius: 20px;
  padding: 40px;
  position: relative;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  border: 1px solid #e5d5c5;
}

.close-icon {
  position: absolute;
  right: 25px;
  top: 25px;
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

/* 发帖弹窗 */
.create-box {
  width: 550px;
}

.form-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.form-body input, .form-body select, .form-body textarea {
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-family: "Kaiti";
  font-size: 1rem;
}

.form-body textarea {
  height: 180px;
  resize: none;
}

.btn-submit {
  background: #8b4513;
  color: white;
  border: none;
  padding: 15px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.1rem;
}

/* ==================== 详情与留言区弹窗 ==================== */
.detail-box {
  width: 850px;
  max-height: 85vh;
  overflow-y: auto;
}

.detail-cat {
  background: #8b4513;
  color: white;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 0.8rem;
}

.detail-title {
  margin: 15px 0;
  color: #5d3a1a;
  font-size: 1.8rem;
}

.article-meta {
  font-size: 0.9rem;
  color: #999;
  margin-bottom: 25px;
  border-bottom: 1px dashed #ddd;
  padding-bottom: 15px;
}

.article-content {
  line-height: 1.8;
  font-size: 1.1rem;
  color: #444;
  margin-bottom: 30px;
}

.detail-image-box img {
  max-width: 100%;
  border-radius: 12px;
  margin-bottom: 20px;
}

/* 互动与留言区 */
.comment-area {
  margin-top: 40px;
  border-top: 2px solid #e5d5c5;
  padding-top: 30px;
}

.interaction-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.btn-like {
  background: white;
  border: 1px solid #8b4513;
  color: #8b4513;
  padding: 8px 20px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 1rem;
  transition: 0.2s;
}

.btn-like:hover {
  background: #8b4513;
  color: white;
}

.comment-count {
  color: #888;
}

.comment-input-box {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 40px;
}

.comment-input-box textarea {
  width: 100%;
  height: 90px;
  padding: 15px;
  border: 1px solid #e5d5c5;
  border-radius: 8px;
  background: white;
  font-family: "Kaiti";
  resize: none;
  box-sizing: border-box;
}

.btn-send {
  align-self: flex-end;
  background: #8b4513;
  color: white;
  border: none;
  padding: 10px 25px;
  border-radius: 6px;
  cursor: pointer;
}

.comment-list {
  display: flex;
  flex-direction: column;
}

.comment-item {
  border-bottom: 1px solid #f0f0f0;
  padding: 20px 0;
}

.comment-user {
  display: flex;
  justify-content: space-between;
  font-size: 0.95rem;
  color: #8b4513;
  margin-bottom: 10px;
}

.comment-user span {
  color: #aaa;
  font-size: 0.85rem;
}

.comment-text {
  margin: 0;
  color: #555;
  line-height: 1.6;
}

.empty-comment {
  text-align: center;
  color: #aaa;
  padding: 30px 0;
}

/* 过渡动画 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>