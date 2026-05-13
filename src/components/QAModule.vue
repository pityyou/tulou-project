<template>
  <div class="qa-module">
    <!-- 对话历史记录区 -->
    <div class="chat-history" ref="chatHistoryRef">
      <div v-for="(msg, idx) in messages" :key="idx" class="message-item">
        <div class="message-avatar" :class="msg.role">
          {{ msg.role === 'user' ? '👤' : '🤖' }}
        </div>
        <div class="message-content">
          <div class="message-role">{{ msg.role === 'user' ? '我' : 'AI小楼' }}</div>
          <div class="message-text">
            <!-- 流式输出时显示闪烁光标 -->
            <span v-if="msg.isStreaming">{{ msg.content }}<span class="cursor-blink">▊</span></span>
            <span v-else>{{ msg.content }}</span>
          </div>
          <!-- 复制按钮 -->
          <button v-if="msg.role === 'bot' && !msg.isStreaming && msg.content" class="copy-btn" @click="copyText(msg.content)">
            📋 复制
          </button>
        </div>
      </div>
      <!-- AI思考动画 -->
      <div v-if="isThinking" class="message-item">
        <div class="message-avatar bot">🤖</div>
        <div class="message-content">
          <div class="message-role">AI小楼</div>
          <div class="thinking-indicator">
            <span class="dot"></span>
            <span class="dot"></span>
            <span class="dot"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- 快捷提问区 -->
    <div class="quick-questions">
      <button 
        v-for="q in quickQuestions" 
        :key="q"
        class="quick-btn"
        @click="sendQuickQuestion(q)"
        :disabled="isThinking"
      >
        {{ q }}
      </button>
    </div>

    <!-- 输入发送区 -->
    <div class="input-area">
      <input 
        type="text" 
        v-model="inputText" 
        @keyup.enter="sendMessage"
        :disabled="isThinking"
        placeholder="输入您的问题..."
        class="chat-input"
      />
      <button class="voice-btn" @click="startVoiceInput" :class="{ recording: isRecording }" :disabled="isThinking">
        🎤
      </button>
      <button class="send-btn" @click="sendMessage" :disabled="isThinking">
        {{ isThinking ? '思考中...' : '发送' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const messages = ref([
  { 
    role: 'bot', 
    content: '您好！我是土楼文化AI助手"小楼"，已接入AI大模型。请问您想了解关于土楼的什么知识呢？',
    isStreaming: false 
  }
])
const inputText = ref('')
const isThinking = ref(false)
const isRecording = ref(false)
const chatHistoryRef = ref(null)
let abortController = null

const quickQuestions = [
  '土楼建造历史？',
  '夯土技艺是什么？',
  '土楼为什么是圆形？',
  '土楼有哪些类型？',
  '土楼怎么防御敌人？',
  '土楼的排水系统？'
]

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (chatHistoryRef.value) {
    chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
  }
}

// 复制文本
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    alert('✅ 已复制到剪贴板')
  } catch (err) {
    console.error('复制失败:', err)
  }
}

// 发送消息（通过 Netlify Function 代理豆包 API）
const sendMessageStream = async (userMessage) => {
  // 取消之前的请求
  if (abortController) {
    abortController.abort()
  }
  abortController = new AbortController()

  // 添加用户消息
  messages.value.push({ role: 'user', content: userMessage, isStreaming: false })
  await scrollToBottom()

  // 添加空的AI消息占位
  const aiMessageIndex = messages.value.length
  messages.value.push({ role: 'bot', content: '', isStreaming: true })
  await scrollToBottom()

  isThinking.value = true

  try {
    // 构建历史消息
    const history = messages.value
      .filter(m => !m.isStreaming)
      .slice(0, -1)
      .map(m => ({ role: m.role, content: m.content }))

    console.log('发送请求到 Netlify Function:', userMessage)

    // 调用 Netlify Function
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: userMessage,
        history: history
      }),
      signal: abortController.signal
    })

    const data = await response.json()

    if (data.content) {
      messages.value[aiMessageIndex].content = data.content
    } else if (data.error) {
      messages.value[aiMessageIndex].content = `抱歉，${data.error}`
    } else {
      messages.value[aiMessageIndex].content = '抱歉，未能获取到回复，请重试'
    }

    messages.value[aiMessageIndex].isStreaming = false
    isThinking.value = false
    await scrollToBottom()
    console.log('回复完成，内容长度:', data.content?.length || 0)

  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('请求已取消')
    } else {
      console.error('发送失败:', error)
      messages.value[aiMessageIndex].content = '抱歉，网络连接失败，请稍后重试'
      messages.value[aiMessageIndex].isStreaming = false
      isThinking.value = false
      await scrollToBottom()
    }
  }

  isThinking.value = false
  abortController = null
}

// 发送消息
const sendMessage = async () => {
  if (!inputText.value.trim() || isThinking.value) return
  
  const userQuestion = inputText.value
  inputText.value = ''
  await sendMessageStream(userQuestion)
}

// 快捷提问
const sendQuickQuestion = async (question) => {
  if (isThinking.value) return
  inputText.value = question
  await sendMessage()
}

// 语音输入
const startVoiceInput = () => {
  if (isThinking.value) return
  
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    alert('您的浏览器不支持语音输入，请使用文字输入')
    return
  }
  
  isRecording.value = true
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN'
  recognition.continuous = false
  recognition.interimResults = false
  
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript
    inputText.value = transcript
    isRecording.value = false
    sendMessage()
  }
  
  recognition.onerror = () => {
    isRecording.value = false
    alert('语音识别失败，请重试')
  }
  
  recognition.onend = () => {
    isRecording.value = false
  }
  
  recognition.start()
}
</script>

<style scoped>
.qa-module {
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  padding: 1.5rem;
  min-height: 500px;
}

.chat-history {
  height: 400px;
  overflow-y: auto;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  margin-bottom: 1rem;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 1rem;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
}

.message-avatar.user {
  background: rgba(228, 188, 124, 0.3);
}

.message-avatar.bot {
  background: linear-gradient(135deg, #e4bc7c, #d4a55a);
}

.message-content {
  flex: 1;
}

.message-role {
  font-size: 0.8rem;
  color: rgba(236, 217, 180, 0.7);
  margin-bottom: 4px;
}

.message-text {
  background: rgba(255, 255, 255, 0.08);
  padding: 10px 14px;
  border-radius: 12px;
  line-height: 1.6;
  color: #ecd9b4;
  white-space: pre-wrap;
  word-break: break-word;
}

.cursor-blink {
  animation: blink 0.8s infinite;
  color: #ffaa33;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.copy-btn {
  margin-top: 6px;
  background: rgba(228, 188, 124, 0.2);
  border: none;
  border-radius: 16px;
  padding: 4px 10px;
  font-size: 0.7rem;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.copy-btn:hover {
  background: rgba(228, 188, 124, 0.4);
}

.thinking-indicator {
  display: flex;
  gap: 6px;
  padding: 10px 14px;
}

.thinking-indicator .dot {
  width: 8px;
  height: 8px;
  background: #e4bc7c;
  border-radius: 50%;
  animation: thinking 1.4s infinite ease-in-out;
}

.thinking-indicator .dot:nth-child(1) { animation-delay: 0s; }
.thinking-indicator .dot:nth-child(2) { animation-delay: 0.2s; }
.thinking-indicator .dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes thinking {
  0%, 60%, 100% {
    transform: scale(0.8);
    opacity: 0.4;
  }
  30% {
    transform: scale(1.2);
    opacity: 1;
  }
}

.quick-questions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.quick-btn {
  background: rgba(228, 188, 124, 0.15);
  border: 1px solid rgba(228, 188, 124, 0.3);
  padding: 0.5rem 1rem;
  border-radius: 30px;
  font-size: 0.85rem;
  color: #ecd9b4;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-btn:hover:not(:disabled) {
  background: rgba(228, 188, 124, 0.3);
  transform: translateY(-2px);
}

.quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-area {
  display: flex;
  gap: 0.8rem;
  align-items: center;
}

.chat-input {
  flex: 1;
  padding: 0.8rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(228, 188, 124, 0.3);
  border-radius: 30px;
  color: #ecd9b4;
  font-size: 0.9rem;
  outline: none;
}

.chat-input:focus {
  border-color: #e4bc7c;
}

.chat-input:disabled {
  opacity: 0.6;
}

.voice-btn, .send-btn {
  padding: 0.8rem 1.2rem;
  background: linear-gradient(135deg, #e4bc7c, #d4a55a);
  border: none;
  border-radius: 30px;
  color: #2c2418;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.voice-btn:disabled, .send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.voice-btn.recording {
  background: #ff6666;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.voice-btn:hover:not(:disabled), .send-btn:hover:not(:disabled) {
  transform: scale(1.05);
}
</style>