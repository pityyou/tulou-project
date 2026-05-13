const express = require('express')
const cors = require('cors')
const axios = require('axios')
require('dotenv').config()

const app = express()
const PORT = 3001

// 中间件配置
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 日志中间件
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`)
  next()
})

// ============ 豆包API配置 ============
const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions'
const API_KEY = process.env.DOUBAO_API_KEY
const ENDPOINT_ID = process.env.DOUBAO_ENDPOINT_ID
const MODEL = ENDPOINT_ID  // 使用接入点ID

// 土楼文化知识库
const TULOU_CONTEXT = `你是一位专业的土楼文化专家，名叫"小楼"。你的职责是回答关于土楼的所有问题。

【关于土楼的知识库】
- 土楼：世界文化遗产，主要分布在福建龙岩、漳州地区，是中国传统民居的瑰宝
- 承启楼：位于永定高头乡，始建于明崇祯年间，被称为"土楼之王"，最多住过800多人
- 振成楼：位于永定洪坑村，建于1912年，中西合璧的典范，被称为"东方建筑明珠"
- 和贵楼：位于南靖梅林镇，建在沼泽地上的方楼，被称为"诺亚方舟"
- 怀远楼：位于南靖梅林镇，双环圆形土楼，书香气息浓厚
- 福裕楼：位于永定洪坑村，五凤楼经典代表
- 夯土技艺：用生土、石灰、砂石分层夯筑，墙体厚达1-2米，冬暖夏凉
- 防御功能：厚实墙体、铁皮大门、射击孔、瞭望台、水井、粮仓
- 客家文化：客家人南迁历史、耕读传家、舞龙舞狮、客家山歌、客家美食

【回答要求】
1. 回答要专业、准确、生动有趣
2. 适当引用土楼的具体数据和典故
3. 语气亲切，像一位经验丰富的讲解员
4. 回答要简洁明了，控制在300字以内
5. 如果问题与土楼无关，礼貌地引导用户询问土楼相关问题`

console.log('=== 豆包API配置 ===')
console.log('API Key:', API_KEY ? '已配置 ✓' : '未配置 ✗')
console.log('Endpoint ID:', ENDPOINT_ID || '未使用')
console.log('最终使用的model参数:', MODEL)
console.log('==================')

// 健康检查接口
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    api_configured: !!(API_KEY && ENDPOINT_ID),
    model: MODEL,
    endpoint_id: ENDPOINT_ID || '未配置'
  })
})

// 测试接口
app.post('/api/test', (req, res) => {
  console.log('收到测试请求，body:', req.body)
  res.json({ received: req.body })
})

// SSE流式对话接口
app.post('/api/chat/stream', async (req, res) => {
  console.log('收到 /api/chat/stream 请求')
  
  if (!req.body) {
    console.error('req.body 是 undefined')
    res.status(400).json({ error: '请求体为空' })
    return
  }
  
  const { message, history = [] } = req.body
  
  if (!message) {
    console.error('message 字段缺失')
    res.status(400).json({ error: '消息不能为空' })
    return
  }
  
  if (!API_KEY || !ENDPOINT_ID) {
    res.setHeader('Content-Type', 'text/event-stream')
    res.write(`data: ${JSON.stringify({ error: 'API密钥或接入点ID未配置' })}\n\n`)
    res.end()
    return
  }
  
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  
  try {
    const messages = [
      { role: 'system', content: TULOU_CONTEXT },
      ...history.filter(m => m.role !== 'system').map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: 'user', content: message }
    ]
    
    console.log(`[请求] 用户: ${message.substring(0, 50)}...`)
    console.log(`[模型参数] ${MODEL}`)
    
    const requestData = {
      model: MODEL,
      messages: messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 1000
    }
    
    const response = await axios({
      method: 'POST',
      url: DOUBAO_API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      data: requestData,
      responseType: 'stream'
    })
    
    response.data.on('data', (chunk) => {
      const data = chunk.toString()
      const lines = data.split('\n').filter(line => line.trim())
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6)
          if (jsonStr === '[DONE]') {
            res.write(`data: [DONE]\n\n`)
            continue
          }
          
          try {
            const parsed = JSON.parse(jsonStr)
            const content = parsed.choices?.[0]?.delta?.content
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`)
            }
          } catch (e) {}
        }
      }
    })
    
    response.data.on('end', () => {
      console.log('[完成] 流式输出结束')
      res.end()
    })
    
    response.data.on('error', (err) => {
      console.error('Stream error:', err)
      res.write(`data: ${JSON.stringify({ error: '流式输出出错' })}\n\n`)
      res.end()
    })
    
  } catch (error) {
    console.error('API Error:', error.message)
    if (error.response?.data) {
      try {
        const errorData = await new Promise((resolve) => {
          let data = ''
          error.response.data.on('data', chunk => data += chunk)
          error.response.data.on('end', () => {
            try {
              resolve(JSON.parse(data))
            } catch {
              resolve(data)
            }
          })
        })
        console.error('错误详情:', errorData)
        res.write(`data: ${JSON.stringify({ error: `API调用失败: ${errorData.error?.message || '请检查配置'}` })}\n\n`)
        res.end()
      } catch(e) {
        res.write(`data: ${JSON.stringify({ error: '服务繁忙，请稍后重试' })}\n\n`)
        res.end()
      }
    } else {
      res.write(`data: ${JSON.stringify({ error: '服务繁忙，请稍后重试' })}\n\n`)
      res.end()
    }
  }
})

// 普通对话接口
app.post('/api/chat', async (req, res) => {
  console.log('收到 /api/chat 请求')
  
  if (!req.body) {
    return res.status(400).json({ error: '请求体为空' })
  }
  
  const { message, history = [] } = req.body
  
  if (!message) {
    return res.status(400).json({ error: '消息不能为空' })
  }
  
  try {
    const messages = [
      { role: 'system', content: TULOU_CONTEXT },
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: 'user', content: message }
    ]
    
    const response = await axios({
      method: 'POST',
      url: DOUBAO_API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      data: {
        model: MODEL,
        messages: messages,
        stream: false,
        temperature: 0.7,
        max_tokens: 1000
      }
    })
    
    const reply = response.data.choices[0].message.content
    res.json({ reply })
    
  } catch (error) {
    console.error('API Error:', error.message)
    res.status(500).json({ error: '服务繁忙，请稍后重试' })
  }
})

app.listen(PORT, () => {
  console.log(`\n🚀 土楼AI服务已启动: http://localhost:${PORT}`)
  console.log(`📡 健康检查: http://localhost:${PORT}/api/health`)
  console.log(`🤖 使用接入点ID: ${MODEL}`)
  console.log(`💡 提示: 请确保接入点ID已部署并处于运行中状态\n`)
})