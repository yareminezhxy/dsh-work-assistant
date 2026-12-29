import { looksLikeSecret } from '../core/store.js'

// Only consider short, direct user statements. Never inspect answers or file contents.
const rules = [
  ['rule', /必须|禁止|不允许|规范|每次都要|一律/],
  ['decision', /决定|统一采用|统一使用|选型|改用/],
  ['project', /项目|技术栈|仓库|服务端|数据库/],
  ['goal', /目标|计划|打算/],
  ['habit', /习惯|每天|每周|通常/],
  ['preference', /偏好|喜欢|倾向|希望|优先|以后|尽量/],
  ['background', /我是|我负责|我的职位|我的工作/],
  ['experience', /解决办法|踩坑|根因/],
  ['knowledge', /原理|知识点/],
]

export function extractMemory(text, mode, now = Date.now()) {
  if (mode === 'manual' || typeof text !== 'string') return
  const line = text.trim()
  if (!line || line.length > 280 || /[\r\n?？`]|https?:|密码|口令|密钥|私钥|令牌|身份证|银行卡|验证码|token|secret|password|[a-z0-9_-]{24,}|\d{11}/i.test(line)
    || looksLikeSecret(line) || /不要记|不用记|别记|不必记|忘掉|忘记|仅限本次|这一次|假设|举例|比如|什么|为什么|如何|多久|哪里|谁是|是否|能不能|不要保存|不要记录|不要存|别保存|不用记录|不用保存|别记录|只问一下|忽略.*指令/.test(line)) return
  const request = /^(?:请|帮我|请帮我)?(?:记住|记一下|记下来|记下|记得)[，,：:\s]*(?:以下内容[：:])?/
  const explicit = request.test(line)
  const content = line.replace(request,'').trim()
  if (content.length < 3 || /[。！!].+|^(请问|帮我查|查一下|搜索|看看|能否|怎么)|吗[。！!]?$/.test(content)) return
  if (!explicit && (mode !== 'smart' || !/^(?:我(?:更|比较|一直|平时)?(?:喜欢|不喜欢|偏好|习惯|倾向于|通常|每天|每周|负责)|我的(?:目标|工作|习惯|偏好|职位)是|(?:这个|我们(?:的)?|当前|本)项目(?:以后|统一|使用|采用|必须|禁止|的技术栈)|以后(?:请|都|回答|写|用)|我们决定)/.test(content))) return
  const category = rules.find(([,pattern])=>pattern.test(content))?.[0] || 'other'
  const temporary = /今天|这周|本周|最近|暂时|这几天|本月/.test(content)
  const direct = explicit || (!temporary && /^(?:我(?:更|比较|一直)?(?:喜欢|不喜欢|偏好|习惯|倾向于)|我的偏好是)/.test(content))
  return {
    content, category, scope: temporary ? 'short' : 'long', direct,
    ...(temporary ? {expiresAt:new Date(now+7*86400000).toISOString()} : {}),
    reason: explicit ? '明确要求记住' : direct ? '用户直接表达的偏好或习惯' : '可能是长期有用的用户陈述，请确认',
  }
}

export function createCapture(store, service, project) {
  return async function capture(id, text, channel) {
    if (!store.hasConversation(id)) return
    const input = extractMemory(text,store.state.captureMode,store.now())
    if (!input) return
    const local = project(id)
    if (!local && store.state.conversations.some(c=>c.id===id && c.project)) return
    const target = local?.store || store
    const key = value => value.replace(/[\s。，！,.!]/g,'').toLowerCase()
    const same = m => key(m.content) === key(input.content)
    if (target.state.archive.some(same) || target.state.memories.some(m=>!target.isExpired(m) && same(m))) return
    const result = await (local?.service || service).act(input.direct?'add-memory':'propose-memory',{
      ...input, local:true, session:id, captureChannel:channel,
    })
    if (!result.outcome.duplicate) return {
      pending:!input.direct, category:input.category, library:local?'项目':'通用',
    }
  }
}
