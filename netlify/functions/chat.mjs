// 豆包 API 代理 - Netlify Function
const DOUBAO_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';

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
5. 如果问题与土楼无关，礼貌地引导用户询问土楼相关问题`;

export default async (req) => {
  // 只允许 POST
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: '请使用 POST 请求' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: '请求格式错误' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const { message, history = [] } = body;

  if (!message) {
    return new Response(JSON.stringify({ error: '消息不能为空' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const API_KEY = process.env.DOUBAO_API_KEY;
  const ENDPOINT_ID = process.env.DOUBAO_ENDPOINT_ID;

  if (!API_KEY || !ENDPOINT_ID) {
    return new Response(
      JSON.stringify({ error: 'API 密钥或接入点 ID 未配置，请在 Netlify 环境变量中设置 DOUBAO_API_KEY 和 DOUBAO_ENDPOINT_ID' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const messages = [
      { role: 'system', content: TULOU_CONTEXT },
      ...history
        .filter((m) => m.role !== 'system')
        .map((msg) => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
        })),
      { role: 'user', content: message },
    ];

    const response = await fetch(DOUBAO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: ENDPOINT_ID,
        messages,
        stream: false,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      return new Response(
        JSON.stringify({ error: errData.error?.message || `API 返回错误 (${response.status})` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return new Response(
        JSON.stringify({ error: 'AI 未返回有效内容，请重试' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ content: reply }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: '服务繁忙，请稍后重试' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
