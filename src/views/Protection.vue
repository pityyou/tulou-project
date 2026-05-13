<template>
  <div class="protection-page">
    <header class="page-header">
      <h2 class="page-title">守护土楼 · 文化传承</h2>
      <p class="page-subtitle">观看保护纪录片，参与答题获取积分奖励</p>
      <div class="points-display">
        <div v-if="userState.userRole !== 'guest'">
          当前积分：<span class="highlight">{{ userState.points }}</span>
        </div>

        <div v-else class="guest-tip">
          登录/注册后答题才可获得积分
        </div>
      </div>
    </header>

    <section class="video-section card-box">
      <video
          ref="videoPlayer"
          class="heritage-video"
          controls
          @ended="handleVideoEnd"
          src="/video/protect.mp4"
          poster="/video/protect.png"
      >
        您的浏览器不支持 HTML5 视频播放。
      </video>
      <div v-if="!isVideoWatched" class="video-tip">
        <i class="icon">💡</i> 请完整观看视频，结束后将自动解锁知识问答。
      </div>
    </section>

    <transition name="fade">
      <section v-if="isVideoWatched" class="quiz-section card-box">
        <div v-if="!isQuizFinished">
          <div class="quiz-header">
            <h3>知识问答 ({{ currentQuestionIndex + 1 }}/{{ quizData.length }})</h3>
            <span class="score-tag">答对 +10 积分</span>
          </div>

          <div class="question-box">
            <p class="question-text">{{ currentQuestion.question }}</p>

            <div class="options-list">
              <label
                  v-for="(option, index) in currentQuestion.options"
                  :key="index"
                  class="option-item"
                  :class="{
                  'selected': selectedOption === index,
                  'correct': showResult && index === currentQuestion.correctAnswer,
                  'wrong': showResult && selectedOption === index && index !== currentQuestion.correctAnswer
                }"
              >
                <input
                    type="radio"
                    :value="index"
                    v-model="selectedOption"
                    :disabled="showResult"
                >
                <span class="option-text">{{ option }}</span>
                <span v-if="showResult && index === currentQuestion.correctAnswer" class="result-icon">✅</span>
                <span v-if="showResult && selectedOption === index && index !== currentQuestion.correctAnswer"
                      class="result-icon">❌</span>
              </label>
            </div>
          </div>

          <div class="action-area">
            <button
                v-if="!showResult"
                class="btn-primary"
                :disabled="selectedOption === null"
                @click="submitAnswer"
            >
              提交答案
            </button>

            <div v-else class="result-feedback">
              <p class="feedback-text" :class="isCurrentAnswerCorrect ? 'text-green' : 'text-red'">
                {{ isCurrentAnswerCorrect ? '回答正确！积分 +10' : '回答错误，再接再厉！' }}
              </p>
              <p class="explanation"><strong>解析：</strong>{{ currentQuestion.explanation }}</p>
              <button class="btn-primary" @click="nextQuestion">
                {{ currentQuestionIndex < quizData.length - 1 ? '下一题' : '完成答题' }}
              </button>
            </div>
          </div>
        </div>

        <div v-else class="quiz-finished">
          <h3>🎉 答题完成！</h3>
          <p>本次答题您共获得了 <strong>{{ earnedPoints }}</strong> 积分。</p>
          <button class="btn-primary" @click="resetQuiz">再次挑战</button>
        </div>
      </section>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
// 引入全局状态
import { userState, addPoints } from '@/store/userStore'; // 请根据你的实际相对路径修改

const earnedPoints = ref(0);
const isVideoWatched = ref(false);
const currentQuestionIndex = ref(0);
const selectedOption = ref(null);
const showResult = ref(false);
const isQuizFinished = ref(false);

// 模拟土楼保护题库数据
const quizData = ref([
  {
    question: '福建土楼被列入《世界遗产名录》的时间是？',
    options: ['2000年', '2008年', '2010年', '2012年'],
    correctAnswer: 1,
    explanation: '福建土楼于2008年在第32届世界遗产大会上被正式列入《世界遗产名录》。'
  },
  {
    question: '土楼最容易发生的安全隐患是？',
    options: ['地震', '火灾', '洪水', '台风'],
    correctAnswer: 1,
    explanation: '土楼多为土木结构，内部使用大量木材，且居民生活用火频繁，火灾是最常见、最危险的安全隐患。'
  },
  {
    question: '土楼的主要建筑材料不包括以下哪种？',
    options: ['生土', '木材', '钢筋混凝土', '鹅卵石'],
    correctAnswer: 2,
    explanation: '土楼是传统生土建筑，主要使用生土、木材、鹅卵石等天然材料，不使用现代钢筋混凝土。'
  },
  {
    question: '修复土楼时应提倡的原则是？',
    options: ['全部翻新重建', '最小干预、修旧如旧', '现代化改造', '随意更换材料'],
    correctAnswer: 1,
    explanation: '文化遗产修复的核心原则是“修旧如旧”，即采用最小干预的方式，保留建筑原貌和历史信息。'
  },
  {
    question: '下列哪种行为有利于土楼保护？',
    options: ['在墙上乱涂乱画', '随意拆改墙体', '规范用电、不私拉电线', '堆放大量易燃物品'],
    correctAnswer: 2,
    explanation: '规范用电、不私拉电线能有效防止因电路老化或短路引发的火灾，是保护土木结构土楼的重要措施。'
  },
  {
    question: '土楼墙体出现裂缝、渗水的主要原因不包括？',
    options: ['雨水冲刷', '地基沉降', '正常风化', '过度粉刷'],
    correctAnswer: 3,
    explanation: '雨水冲刷、地基沉降和自然风化都会导致墙体开裂渗水，而过度粉刷通常不会直接引起结构裂缝和渗水。'
  },
  {
    question: '土楼内为什么要控制游客数量？',
    options: ['影响居民休息', '防止过度拥挤造成结构负担', '方便管理', '提高门票价格'],
    correctAnswer: 1,
    explanation: '控制游客数量的根本原因是防止短时间内过多人员聚集，给古老的木结构和地基带来超出承载能力的负担。'
  },
  {
    question: '保护土楼不仅保护建筑本身，还要保护？',
    options: ['只保护外观', '周边生态与传统文化', '只保护内部装修', '只保护大门和围墙'],
    correctAnswer: 1,
    explanation: '土楼作为世界遗产，其价值涵盖建筑本体、周边自然生态环境以及依附其上的客家传统文化，需整体性保护。'
  },
  {
    question: '土楼保护中，哪种虫害危害最大？',
    options: ['蟑螂', '白蚁', '蚂蚁', '蚊子'],
    correctAnswer: 1,
    explanation: '白蚁会蛀蚀土楼内部的木结构（如梁柱、楼板），严重削弱建筑的结构强度，是危害最大的虫害。'
  },
  {
    question: '以下哪项不属于土楼保护的工作内容？',
    options: ['监测建筑安全', '整治周边环境', '随意改造内部结构', '传承营造技艺'],
    correctAnswer: 2,
    explanation: '随意改造内部结构会破坏土楼的历史原貌和结构安全，属于破坏行为，不在保护工作范畴内。'
  }
]);

// 当前题目计算属性
const currentQuestion = computed(() => quizData.value[currentQuestionIndex.value]);
const isCurrentAnswerCorrect = computed(() => {
  return selectedOption.value === currentQuestion.value.correctAnswer;
});

const handleVideoEnd = () => {
  isVideoWatched.value = true;
};

// 🌟 修改提交答案逻辑，将积分加到全局状态中
const submitAnswer = () => {
  if (selectedOption.value === null) return;

  showResult.value = true;
  if (isCurrentAnswerCorrect.value) {
    // 调用全局方法增加积分
    addPoints(10);
    earnedPoints.value += 10;
  }
};

// 下一题
const nextQuestion = () => {
  if (currentQuestionIndex.value < quizData.value.length - 1) {
    currentQuestionIndex.value++;
    selectedOption.value = null;
    showResult.value = false;
  } else {
    isQuizFinished.value = true;
  }
};

// 重新开始（可选）
const resetQuiz = () => {
  currentQuestionIndex.value = 0;
  selectedOption.value = null;
  showResult.value = false;
  isQuizFinished.value = false;
  earnedPoints.value = 0;
  // 实际项目中可能需要限制重复获取积分
};
</script>

<style scoped>
/* 页面基础样式，保持与之前组件一致的土楼纸质感 */
.protection-page {
  background-color: #fdfaf2;
  min-height: 100vh;
  padding: 40px 10%;
  font-family: "Kaiti", serif;
  color: #5d3a1a;
  box-sizing: border-box;
  background-image:
      linear-gradient(rgba(253, 250, 242, 0.8), rgba(253, 250, 242, 0.8)), /* 蒙版颜色，这里用了米白色以呼应土楼质感 */
      url('/pic/background/c.jpg');

  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
.page-header {
  text-align: center;
  margin-bottom: 40px;
  position: relative;
}

.page-title {
  font-size: 2.2rem;
  color: #8b4513;
  margin: 0 0 10px 0;
}

.page-subtitle {
  color: #888;
  font-size: 1.1rem;
}

.points-display {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: white;
  border: 1px solid #e5d5c5;
  padding: 8px 15px;
  border-radius: 20px;
  font-weight: bold;
  box-shadow: 0 2px 8px rgba(139, 69, 19, 0.05);
}

.points-display span {
  color: #f5222d;
  font-size: 1.2rem;
}

/* 卡片通用样式 */
.card-box {
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
}

/* 视频区域 */
.video-section {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.heritage-video {
  width: 100%;
  max-width: 800px;
  border-radius: 12px;
  outline: none;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.video-tip {
  margin-top: 15px;
  color: #8b4513;
  background: #fdfaf2;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.95rem;
}

/* 答题区域 */
.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px dashed #e5d5c5;
  padding-bottom: 15px;
  margin-bottom: 20px;
}

.quiz-header h3 {
  margin: 0;
  color: #8b4513;
}

.score-tag {
  background: #fff0f0;
  color: #f5222d;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.9rem;
}

.question-text {
  font-size: 1.2rem;
  line-height: 1.6;
  margin-bottom: 20px;
  font-weight: bold;
}

/* 选项样式 */
.options-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 30px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  border: 1px solid #e5d5c5;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.2s;
  background: #fffdf9;
}

.option-item:hover:not(.correct):not(.wrong) {
  border-color: #8b4513;
  background: #fdfaf2;
}

.option-item input[type="radio"] {
  margin-right: 15px;
  cursor: pointer;
}

.option-text {
  flex: 1;
  font-size: 1.05rem;
}

.result-icon {
  margin-left: 10px;
  font-size: 1.2rem;
}

/* 答题状态高亮 */
.option-item.selected {
  border-color: #8b4513;
  background: #fdfaf2;
}

.option-item.correct {
  border-color: #52c41a;
  background: #f6ffed;
}

.option-item.wrong {
  border-color: #f5222d;
  background: #fff1f0;
}

/* 交互区与解析 */
.action-area {
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.btn-primary {
  background: #8b4513;
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 8px;
  font-size: 1.1rem;
  font-family: "Kaiti";
  cursor: pointer;
  transition: 0.3s;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-primary:hover:not(:disabled) {
  background: #6b3410;
}

.result-feedback {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.feedback-text {
  font-size: 1.2rem;
  font-weight: bold;
  margin-top: 0;
}

.text-green {
  color: #52c41a;
}

.text-red {
  color: #f5222d;
}

.explanation {
  color: #555;
  line-height: 1.6;
}

.quiz-finished {
  text-align: center;
  padding: 40px 0;
}

.quiz-finished h3 {
  font-size: 1.8rem;
  color: #8b4513;
}

/* 过渡动画 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>