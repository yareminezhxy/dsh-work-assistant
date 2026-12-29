/**
 * Build a small, deterministic rolling summary from session event records.
 *
 * Pure, local, dependency-free module.
 */

const MAX_CHARS = 1200;
const ITEM_MAX = 180;
const QUOTE_SIDE_MAX = 60;
const MAX_QUOTES = 3;

const SECTION_ORDER = ['goal', 'constraint', 'decision', 'todo', 'quote', 'note'];
const SECTION_LABELS = {
  goal: '目标',
  constraint: '约束',
  decision: '决定',
  todo: '待办',
  quote: '近期原话',
  note: '关键信息',
};

const HEADER_ALIASES = new Map([
  ['目标', 'goal'],
  ['目的', 'goal'],
  ['约束', 'constraint'],
  ['限制', 'constraint'],
  ['要求', 'constraint'],
  ['决定', 'decision'],
  ['决策', 'decision'],
  ['结论', 'decision'],
  ['待办', 'todo'],
  ['下一步', 'todo'],
  ['计划', 'todo'],
  ['近期原话', 'quote'],
  ['原话', 'quote'],
  ['引用', 'quote'],
  ['关键信息', 'note'],
  ['备注', 'note'],
  ['上下文', 'note'],
  ['其他', 'note'],
]);

const GREETING_WORDS = [
  '你好', '您好', '嗨', '哈喽', '早上好', '上午好', '中午好', '下午好',
  '晚上好', '早安', '午安', '晚安', '在吗', '在不在', '谢谢', '多谢',
  '感谢', '谢了', '辛苦了', '好的', '好滴', '好', '嗯', '嗯嗯', '哦',
  '噢', '收到', '明白', '明白了', '知道了', '可以', '行', '没问题',
  '不客气', '请多关照', 'hello', 'hi', 'hey', 'good morning',
  'good afternoon', 'good evening', 'thanks', 'thank you', 'thankyou',
  'ok', 'okay', 'sure', 'great', 'nice to meet you', 'bye', 'goodbye',
];

const GREETING_ONLY_RE = new RegExp(
  `^(?:${GREETING_WORDS.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})+$`,
  'i',
);
const HELPER_GREETING_RE = /^(?:请问)?(?:有什么(?:可以|能)?帮(?:你|您)|我能帮(?:你|您)(?:什么|啥)?|我可以帮(?:你|您)(?:什么|啥)?|需要(?:我)?帮(?:你|您)(?:什么|啥)?|随时(?:可以)?找我|很高兴(?:为你|为您|帮(?:你|您))|祝(?:你|您).{0,8}愉快)$/;

const LEADING_GREETING_RE = new RegExp(
  `^(?:${GREETING_WORDS.filter((w) => w !== 'bye' && w !== 'goodbye')
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|')})(?:[呀啊哦啦吧呢～~，,。.!！?？\\s]*)`,
  'i',
);

const FEISHU_NOTE_LINE_RE = /^(?:[-—–_=]{2,}\s*)?(?:[\[【（(]\s*)?(?:飞书|Lark|Feishu)\s*(?:附加说明|附加信息|附加|补充说明|补充信息|补充|来源说明|转发说明|渠道说明|消息说明|消息附加|元数据|备注说明|备注)/i;
const FEISHU_FROM_RE = /^(?:[-—–_=]{2,}\s*)?(?:来自|由|via)\s*(?:飞书|Lark|Feishu)(?:\s|$|[:：])/i;
const FEISHU_INLINE_NOTE_RE = /(?:[\[【（(]\s*)?(?:飞书|Lark|Feishu)\s*(?:附加说明|附加信息|附加|补充说明|补充信息|补充|来源说明|转发说明|渠道说明|消息说明|消息附加|元数据|备注说明)[^\n]*/gi;
const FEISHU_PREFIX_RE = /^(?:[\[【（(]\s*(?:飞书|Lark|Feishu)\s*[\]】）)]\s*|(?:飞书|Lark|Feishu)\s*(?:消息|通知)?\s*[:：]\s*)/i;

const ATTACHMENT_BRACKET_RE = /\[(?:附件|图片|图像|文件|语音|视频|表情|贴纸|卡片|位置|名片|文件传输|image|img|file|attachment|photo|video|audio|sticker|media)[^\]\n]*\]/gi;
const ATTACHMENT_BRACKET_CN_RE = /【(?:附件|图片|图像|文件|语音|视频|表情|卡片|位置|名片)[^】\n]*】/g;
const ATTACHMENT_PAREN_RE = /（(?:附件|图片|图像|文件|语音|视频|表情|卡片)[^）\n]*）/g;
const ATTACHMENT_LINE_RE = /^(?:附件|附件列表|附上|已上传|上传了?|发送了?|收到附件|附件信息|文件列表)\s*[:：]?/i;

const URL_RE = /\b(?:https?|ftp|file):\/\/[^\s，。；;、）)\]]+/gi;
const WIN_PATH_RE = /\b[A-Za-z]:[\\/][^\s，。；;、）)\]]+/g;
const HOME_PATH_RE = /(?<![\w])~(?:[\\/][^\s，。；;、）)\]]+)+/g;
const UNIX_PATH_RE = /(?<![\w:])[\\/](?:[^\s\\/，。；;、）)\]]+[\\/])+[^\s\\/，。；;、）)\]]*/g;
const ROOT_PATH_RE = /(?<![\w:])\/(?:tmp|etc|var|home|Users|private|opt|usr|bin|sbin|lib|root|data|mnt|srv|proc|dev)(?:\/[^\s，。；;、）)\]]*)?/g;
const REL_PATH_RE = /(?<![\w])(?:\.{1,2}[\\/])(?:[^\s，。；;、）)\]]+[\\/]?)+/g;
const REL_FILE_PATH_RE = /(?<![\w])(?:[\w.-]+[\\/])+[\w.-]+\.(?:js|mjs|cjs|ts|tsx|jsx|py|java|go|rs|rb|php|json|ya?ml|toml|xml|html|css|scss|md|txt|csv|pdf|docx?|xlsx?|pptx?|png|jpe?g|gif|webp|zip|tar|gz|sh|env|ini|log|sql)\b/gi;

const CREDENTIAL_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
  /\b[A-Z][A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|PWD|CREDENTIAL|COOKIE)\s*=\s*(?:"[^"\n]*"|'[^'\n]*'|[^\s，。；;,]+)/gi,
  /\bBearer\s+[A-Za-z0-9._~+\/-]+=*/gi,
  /\b(?:api[\s_-]?key|token|secret|password|密钥|密码)\s+[A-Za-z0-9_\-]{4,}/gi,
  /(?:api[\s_-]?key|apikey|access[\s_-]?key|secret[\s_-]?key|client[\s_-]?secret|private[\s_-]?key|password|passwd|pwd|access[\s_-]?token|refresh[\s_-]?token|auth[\s_-]?token|token|authorization|cookie|credentials?|密码|口令|密钥|秘钥|私钥|令牌|凭证|授权码)\s*(?:[:=：]|是|为)\s*(?:"[^"\n]*"|'[^'\n]*'|[^\s，。；;]+)/gi,
  /(?:api[\s_-]?key|apikey|access[\s_-]?key|secret[\s_-]?key|client[\s_-]?secret|private[\s_-]?key|password|passwd|pwd|access[\s_-]?token|refresh[\s_-]?token|auth[\s_-]?token|token|authorization|cookie|credentials?|密码|口令|密钥|秘钥|私钥|令牌|凭证|授权码)\s*(?:[:=：]|是|为)\s*(?=$|[\s，。；;,.!?！？])/gi,
  /\b(?:sk|pk|rk|ak)-[A-Za-z0-9_-]{4,}\b/gi,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{6,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{6,}\b/g,
  /\bxox[baprs]-[A-Za-z0-9-]{8,}\b/g,
  /\bAKIA[0-9A-Z]{12,}\b/g,
  /\bAIza[0-9A-Za-z_-]{16,}\b/g,
];

function stripControlChars(text) {
  return text
    .replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, ' ')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, '');
}

function stripXmlBlocks(text) {
  let out = text;
  const tags = [
    'thinking', 'reasoning', 'analysis', 'thought',
    'tool_use', 'tool_result', 'tool_output', 'function_call', 'function_result',
    'command', 'command-name', 'command-message', 'command-args', 'local-command',
    'attachment', 'output', 'system',
  ];
  for (const tag of tags) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const paired = new RegExp(`<${escaped}\\b[^>]*>[\\s\\S]*?<\\/${escaped}>`, 'gi');
    out = out.replace(paired, ' ');
  }
  out = out.replace(
    /<\/?(?:thinking|reasoning|analysis|tool_use|tool_result|tool_output|function_call|function_result|attachment|output|system|command(?:-[a-z-]+)?|local-command)\b[^>]*>/gi,
    ' ',
  );
  out = out.replace(/<\|[^|>\n]*\|>/g, ' ');
  out = out.replace(/<(thinking|reasoning|tool_result|tool_output|function_call|command(?:-[a-z-]+)?)\b[^>]*>[\s\S]*$/gi, ' ');
  return out;
}

function cutFeishuNotes(text) {
  const lines = text.split('\n');
  const kept = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (FEISHU_NOTE_LINE_RE.test(trimmed) || FEISHU_FROM_RE.test(trimmed)) break;
    kept.push(line);
  }
  return kept.join('\n').replace(FEISHU_INLINE_NOTE_RE, ' ');
}

function stripAttachments(text) {
  const withoutAttachmentLines = text
    .replace(/(^|\n)[ \t]*(?:\[(?:附件|图片|图像|文件|语音|视频|表情|贴纸|卡片|位置|名片|文件传输|image|img|file|attachment|photo|video|audio|sticker|media)[^\]\n]*\]|【(?:附件|图片|图像|文件|语音|视频|表情|卡片)[^】\n]*】)[^\n]*/gi, '$1');
  return withoutAttachmentLines
    .replace(/!\[[^\]\n]*\]\([^)\n]*\)/g, ' ')
    .replace(/\[[^\]\n]*\]\([^)\n]*\)/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(ATTACHMENT_BRACKET_RE, ' ')
    .replace(ATTACHMENT_BRACKET_CN_RE, ' ')
    .replace(ATTACHMENT_PAREN_RE, ' ');
}

function stripCredentials(text) {
  let out = text;
  for (const pattern of CREDENTIAL_PATTERNS) {
    out = out.replace(pattern, ' ');
  }
  return out;
}

function stripPaths(text) {
  return text
    .replace(URL_RE, ' ')
    .replace(WIN_PATH_RE, ' ')
    .replace(HOME_PATH_RE, ' ')
    .replace(UNIX_PATH_RE, ' ')
    .replace(ROOT_PATH_RE, ' ')
    .replace(REL_PATH_RE, ' ')
    .replace(REL_FILE_PATH_RE, ' ');
}

function isGreetingOnlyText(text) {
  const compact = text.replace(/[\s\p{P}\p{S}]/gu, '');
  if (!compact) return true;
  return GREETING_ONLY_RE.test(compact) || HELPER_GREETING_RE.test(compact);
}

function stripLeadingGreeting(text) {
  let out = text.trim();
  for (let i = 0; i < 6; i += 1) {
    const next = out.replace(LEADING_GREETING_RE, '').trim();
    if (next === out) break;
    if (!next) return '';
    if (isGreetingOnlyText(next)) return '';
    out = next;
  }
  return out;
}

function isCodeLikeLine(line) {
  const t = line.trim();
  if (!t) return false;
  if (/^(?:const|let|var|function|class|import|export|return|if\s*\(|for\s*\(|while\s*\(|switch\s*\(|try\s*\{|catch\s*\(|async\s+function|await\s|def\s+\w+\s*\(|from\s+\w+\s+import|package\s+\w+|public\s+|private\s+|#include\b|#!|SELECT\b|INSERT\b|UPDATE\b|DELETE\b|CREATE\s+TABLE|npm\s+|npx\s+|yarn\s+|pnpm\s+|pip\s+|git\s+|curl\s+|wget\s+|docker\s+|kubectl\s+|node\s+\S+|python\s+\S+)/i.test(t)) {
    return true;
  }
  if (/^[{[]/.test(t) && /[}\]]$/.test(t)) return true;
  if (/^(?:<[A-Za-z][^>]*>|<\/[A-Za-z][^>]*>)$/.test(t)) return true;
  if (/=>|===|!==|&&|\|\||;\s*$/.test(t) && /^[\x00-\x7f\s]+$/.test(t)) return true;
  return false;
}

function shouldDropLine(line) {
  if (!line) return true;
  if (/^(?:(?:文件)?路径|文件|目录|地址|位置|以及|和|及|与|或|并|加上|包括|在|的|是|以下|如下|附|备注|说明|注|\s|[:：])+$/u.test(line)) return true;
  if (FEISHU_NOTE_LINE_RE.test(line) || FEISHU_FROM_RE.test(line)) return true;
  if (/^[-—–_=]{3,}$/.test(line)) return true;
  if (ATTACHMENT_LINE_RE.test(line)) return true;
  if (/^(?:工具输出|工具返回|工具结果|工具调用|工具日志|命令输出|执行输出|执行结果|Tool output|Tool result|Tool call|Function (?:output|result)|stdout|stderr)(?:\s*[:：]|\s|$)/i.test(line)) return true;
  if (/^(?:思考|推理|分析过程|Thinking|Reasoning|Thought)\s*[:：]/i.test(line)) return true;
  if (/^(?:\[(?:tool|thinking|reasoning|control|cmd|command|system)\b[^\]]*\]|🔧|⚙)/i.test(line)) return true;
  if (/^[\/!][A-Za-z][\w-]*(?:\s|$)/.test(line)) return true;
  if (/^\$\s/.test(line)) return true;
  if (/^<\||^\|.*\|>$/.test(line)) return true;
  if (isCodeLikeLine(line)) return true;
  if (isGreetingOnlyText(line)) return true;
  return false;
}

function tidyPunctuation(line) {
  let out = line
    .replace(/\s+/g, ' ')
    .replace(/\s+([，。；;！？!?、,.:：])/g, '$1')
    .replace(/([（(])\s+/g, '$1')
    .replace(/\s+([）)])/g, '$1')
    .trim();
  out = out.replace(/^[，。；;、,:：]+/, '').replace(/[，,；;、]+$/, '').trim();
  return out;
}

function sanitizeText(raw, { firstParagraph = false } = {}) {
  if (typeof raw !== 'string') return '';
  let text = raw.replace(/\r\n?/g, '\n');
  text = stripControlChars(text);
  if (firstParagraph) {
    const paragraphs = text.split(/\n[ \t]*\n+/);
    text = paragraphs.find((p) => p.trim()) || '';
  }
  text = cutFeishuNotes(text);
  text = stripXmlBlocks(text);
  text = text.replace(/```[\s\S]*?(?:```|$)/g, ' ');
  text = text.replace(/~~~[\s\S]*?(?:~~~|$)/g, ' ');
  text = stripCredentials(text);
  text = stripAttachments(text);
  text = stripPaths(text);
  text = stripCredentials(text);

  const lines = [];
  for (const rawLine of text.split('\n')) {
    let line = rawLine.replace(/\t/g, ' ').replace(/[\u00a0\u3000]+/g, ' ').trim();
    if (!line) continue;
    line = line.replace(/^#{1,6}\s+/, '').trim();
    line = line.replace(/^[-*•·]\s+/, '').replace(/^\d+[.)、]\s+/, '').trim();
    line = line.replace(FEISHU_PREFIX_RE, '').trim();
    if (!line) continue;
    if (shouldDropLine(line)) continue;
    line = stripLeadingGreeting(line);
    if (!line || isGreetingOnlyText(line)) continue;
    line = tidyPunctuation(line);
    if (!line || !/[\p{L}\p{N}]/u.test(line)) continue;
    if (shouldDropLine(line)) continue;
    lines.push(line);
  }
  return lines.join('\n').trim();
}

function getContentBlocks(data) {
  if (!data || typeof data !== 'object') return [];
  if (Array.isArray(data.content)) return data.content;
  if (data.message && typeof data.message === 'object') {
    if (Array.isArray(data.message.content)) return data.message.content;
  }
  return [];
}

function getContentString(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.content === 'string') return data.content;
  if (data.message && typeof data.message === 'object') {
    if (typeof data.message.content === 'string') return data.message.content;
    if (typeof data.message === 'string') return data.message;
  }
  return '';
}

function extractUserText(data) {
  const direct = getContentString(data);
  if (direct.trim()) return direct;
  const blocks = getContentBlocks(data);
  for (const block of blocks) {
    if (block && block.type === 'text' && typeof block.text === 'string' && block.text.trim()) {
      return block.text;
    }
  }
  return '';
}

function extractAssistantText(data) {
  const direct = getContentString(data);
  if (direct.trim()) return direct;
  const blocks = getContentBlocks(data);
  if (!blocks.length) return '';
  let lastToolIndex = -1;
  for (let i = 0; i < blocks.length; i += 1) {
    const type = blocks[i] && blocks[i].type;
    if (type === 'tool_use' || type === 'tool_result' || type === 'tool_call' || type === 'function_call' || type === 'function_result') {
      lastToolIndex = i;
    }
  }
  const relevant = blocks.slice(lastToolIndex + 1);
  const texts = relevant
    .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('\n');
  if (texts.trim()) return texts;
  return '';
}

function collectCompletedTurns(records) {
  const list = Array.isArray(records) ? records : [];
  const turns = [];
  let pending = null;

  const flush = () => {
    if (pending && pending.user && pending.assistant) {
      turns.push({ user: pending.user, assistant: pending.assistant });
    }
    pending = null;
  };

  for (const record of list) {
    if (!record || record.type !== 'event' || !record.event || typeof record.event !== 'object') continue;
    const event = record.event;
    if (event.type === 'user/message') {
      const data = event.data;
      if (!data || !data.source || data.source.kind !== 'user') continue;
      const text = extractUserText(data);
      if (!text.trim()) continue;
      flush();
      pending = { user: text, assistant: '' };
    } else if (event.type === 'assistant/message') {
      if (!pending) continue;
      const text = extractAssistantText(event.data);
      pending.assistant = text.trim() ? text : '';
    }
  }
  flush();
  return turns;
}

function isConstraintClause(text) {
  return /约束|限制|要求|必须|务必|一定(?:要)?|不能|不可|不得|禁止|不要|不准|不允许|只能|仅能|仅限|只需|只需要|只用|不超过|不超|至少|最多|最少|避免|无需|不用|不(?:依赖|使用|采用|引入|修改|影响|破坏|改动|联网|读取|泄露|暴露|外传|需要)|别(?:用|做|动|改|加)|勿|保持|只取|仅取|纯本地|无依赖|离线|优先(?:使用|考虑)|统一|固定/.test(text);
}

function isDecisionClause(text) {
  return /决定|确定(?:采用|使用|用|方案|按)|定了|采用|选用|选择|改用|改为|定为|结论|最终(?:方案|决定|选|采用|用)?|就按|按.{0,24}(?:方案|方式|计划|这个|此)|方案(?:是|为)|已经?(?:完成|实现|修复|更新|新增|添加|改好|处理完|生成|整理|创建|修改|删除|确认)|完成了|已生成|已整理|已更新|已修复|已创建|已添加|已修改|已删除|已确认|测试通过|搞定/.test(text);
}

function isTodoClause(text) {
  return /待办|\bTODO\b|下一步|接下来|后续|稍后|回头|别忘|记得|提醒|还需要|还要|仍需|需要继续|继续(?:做|处理|完成|跟进)|待(?:办|完成|确认|补充|处理|跟进|定|查|验证|测试|上线|发布|提交|修复|更新|整理|回复|沟通|评审)|未完成|剩余|剩下|之后要|明天要|下周要|后续要|接下来要|需要你|安排(?:一下|在|到)?|排期|(?:今天|明天|后天|下周|周[一二三四五六日天]|月底|明早|今晚).{0,10}(?:要|需|前|完成|提交|交付|上线|发布|跟进|确认|处理)/i.test(text);
}

function isGoalClause(text) {
  return /目标|目的|想要|想(?:要|做|实现|了解|知道)|希望|需要|帮我|帮忙|请你?|麻烦|实现|完成|创建|开发|修复|优化|整理|总结|分析|设计|生成|写|做|检查|确认|排查|处理|支持|添加|新增|修改|更新|删除|重建|迁移|转换|提取|比较|说明|回答|告诉|列出|给我|如何|怎么|怎样|为什么|是否|能否|可以吗|是什么|有哪些|输出|提供|给出|编写|补|构建|规划|评审|润色|翻译|统计|计算/.test(text);
}

function classifyClause(text, speaker) {
  const t = text.trim();
  if (!t) return null;
  if (isConstraintClause(t)) return 'constraint';
  if (/决定|定了|采用|选用|结论|改用|改为|定为|就按|方案(?:是|为)|最终(?:方案|决定|选|采用|用)/.test(t)) return 'decision';
  if (isTodoClause(t)) return 'todo';
  if (isDecisionClause(t)) return 'decision';
  if (isGoalClause(t)) return 'goal';
  if (speaker === 'user') return 'goal';
  return null;
}

function splitClauses(text) {
  const out = [];
  if (!text) return out;
  for (const rawLine of text.split(/\n+/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const pieces = line.split(/[。！？!?；;，,]+/);
    for (const piece of pieces) {
      let clause = piece
        .replace(/^[-*•·]\s*/, '')
        .replace(/^\d+[.)、]\s*/, '')
        .trim();
      clause = clause.replace(/^(?:另外|此外|然后|同时|还有就是|还有|以及|所以|因此|但是|不过|而且|并且)[，,\s]*/, '').trim();
      clause = stripLeadingGreeting(clause);
      if (!clause) continue;
      if (isGreetingOnlyText(clause)) continue;
      if (!/[\p{L}\p{N}]/u.test(clause)) continue;
      if (shouldDropLine(clause)) continue;
      out.push(clause);
    }
  }
  return out;
}

function fitText(text, max) {
  if (text.length <= max) return text;
  let end = Math.max(1, max - 1);
  if (
    end > 0
    && end < text.length
    && text.charCodeAt(end - 1) >= 0xd800
    && text.charCodeAt(end - 1) <= 0xdbff
    && text.charCodeAt(end) >= 0xdc00
    && text.charCodeAt(end) <= 0xdfff
  ) {
    end -= 1;
  }
  return `${text.slice(0, end)}…`;
}

function makeQuote(text) {
  if (!text) return '';
  let cleaned = text.replace(/\s+/g, ' ').trim();
  cleaned = stripLeadingGreeting(cleaned);
  if (!cleaned || isGreetingOnlyText(cleaned)) return '';
  return fitText(cleaned, QUOTE_SIDE_MAX);
}

function makeQuoteItemFromParts(u, a) {
  if (!u && !a) return '';
  if (u && a) return `用户：“${u}” 助手：“${a}”`;
  if (u) return `用户：“${u}”`;
  return `助手：“${a}”`;
}

function normalizeForDedupe(text, category) {
  let key = text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '');
  if (category !== 'quote') {
    key = key.replace(/^(?:目标|目的|约束|限制|决定|结论|待办|下一步|todo)(?:是|为)?/, '');
  }
  return key;
}

function stripSectionLabel(text, category) {
  if (category === 'quote') return text;
  const labels = {
    goal: ['目标', '目的'],
    constraint: ['约束', '限制', '要求'],
    decision: ['决定', '决策', '结论'],
    todo: ['待办', '下一步', '计划'],
    note: ['关键信息', '备注', '上下文', '其他'],
  }[category];
  if (!labels) return text;
  const escaped = labels.map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = new RegExp(`^(?:(?:新增|当前|新的?|最终)?(?:${escaped}))\\s*(?:[:：]|是|为)\\s*`, 'i');
  const stripped = text.replace(re, '').trim();
  return stripped || text;
}

function createState() {
  const state = {};
  for (const cat of SECTION_ORDER) state[cat] = [];
  return state;
}

function addItem(state, category, text, old = false) {
  if (!text) return;
  const display = stripSectionLabel(text, category);
  const fitted = fitText(display, ITEM_MAX);
  if (!fitted) return;
  const key = normalizeForDedupe(fitted, category);
  if (!key) return;

  const isQuote = category === 'quote';
  const relevantCategories = isQuote ? ['quote'] : SECTION_ORDER.filter((c) => c !== 'quote');
  for (const cat of relevantCategories) {
    const arr = state[cat];
    for (const item of arr) {
      const existingKey = item.key || normalizeForDedupe(item.text, cat);
      if (existingKey === key) return;
    }
  }

  if (isQuote && state.quote.length >= MAX_QUOTES) {
    // Still allow replacement of duplicates above; otherwise keep only recent quotes.
    return;
  }
  state[category].push({ text: fitted, key, old });
}

function splitInlineSectionSegments(line) {
  const headerNames = [...HEADER_ALIASES.keys()].sort((a, b) => b.length - a.length);
  const escaped = headerNames.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const headerRe = new RegExp(`(?:^|[；;，,。]\\s*)(${escaped.join('|')})\\s*[:：]\\s*`, 'g');
  const matches = [];
  let m;
  while ((m = headerRe.exec(line)) !== null) {
    matches.push({ name: m[1], start: m.index, contentStart: headerRe.lastIndex });
  }
  if (!matches.length) return [{ type: 'raw', text: line }];
  const segments = [];
  if (matches[0].start > 0) {
    const prefix = line.slice(0, matches[0].start).trim();
    if (prefix) segments.push({ type: 'raw', text: prefix });
  }
  for (let i = 0; i < matches.length; i += 1) {
    const end = i + 1 < matches.length ? matches[i + 1].start : line.length;
    const content = line.slice(matches[i].contentStart, end).replace(/[；;，,。]\s*$/, '').trim();
    segments.push({ type: 'section', category: HEADER_ALIASES.get(matches[i].name), text: content });
  }
  return segments;
}

function parsePrevious(previous) {
  const state = createState();
  if (typeof previous !== 'string' || !previous.trim()) return state;

  let current = null;
  const maxLines = 300;
  const lines = previous.replace(/\r\n?/g, '\n').split('\n').slice(0, maxLines);

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) {
      current = null;
      continue;
    }
    const bullet = line.match(/^[-*•·]\s+(.*)$/);
    if (bullet) line = bullet[1].trim();
    if (bullet && current === 'quote') {
      const cleaned = sanitizeText(line);
      if (cleaned) addItem(state, 'quote', cleaned, true);
      continue;
    }
    if (
      bullet
      && current
      && !/^(?:目标|目的|约束|限制|要求|决定|决策|结论|待办|下一步|计划|近期原话|原话|引用|关键信息|备注|上下文|其他)\s*[:：]/.test(line)
    ) {
      const cleaned = sanitizeText(line);
      if (cleaned) addItem(state, current, cleaned, true);
      continue;
    }

    const inlineSegments = splitInlineSectionSegments(line);
    const hasSection = inlineSegments.some((s) => s.type === 'section');
    if (hasSection) {
      for (const segment of inlineSegments) {
        if (segment.type === 'section') {
          current = segment.category;
          if (segment.text) {
            const cleaned = sanitizeText(segment.text);
            if (cleaned) {
              if (current === 'quote') addItem(state, 'quote', cleaned, true);
              else addItem(state, current, cleaned, true);
            }
          }
        } else if (segment.text) {
          const cleaned = sanitizeText(segment.text);
          for (const clause of splitClauses(cleaned)) {
            const category = classifyClause(clause, 'user');
            addItem(state, category || 'note', clause, true);
          }
        }
      }
      continue;
    }

    if (bullet && current) {
      const cleaned = sanitizeText(line);
      if (cleaned) {
        if (current === 'quote') addItem(state, 'quote', cleaned, true);
        else addItem(state, current, cleaned, true);
      }
      continue;
    }

    const cleaned = sanitizeText(line);
    if (!cleaned) continue;
    if (current) {
      // A non-bullet line following a header belongs to that section as well.
      addItem(state, current, cleaned, true);
      continue;
    }
    for (const clause of splitClauses(cleaned)) {
      const category = classifyClause(clause, 'user');
      addItem(state, category || 'note', clause, true);
    }
  }
  return state;
}

function collectPreviousQuoteCoverage(state) {
  const keys = new Set();
  for (const category of SECTION_ORDER) {
    for (const item of state[category]) {
      if (category !== 'quote') {
        const key = normalizeForDedupe(item.text, category);
        if (key) keys.add(key);
        continue;
      }
      const partRe = /(?:用户|助手)：“([^”]*)”/g;
      let m;
      while ((m = partRe.exec(item.text)) !== null) {
        const key = normalizeForDedupe(m[1], 'goal');
        if (key) keys.add(key);
      }
    }
  }
  return keys;
}

function isQuotePartCovered(part, coverageKeys) {
  if (!part || !coverageKeys || !coverageKeys.size) return false;
  const key = normalizeForDedupe(part, 'goal');
  if (!key) return true;
  for (const existingKey of coverageKeys) {
    if (existingKey === key) return true;
    if (key.length >= 3 && existingKey.includes(key)) return true;
  }
  return false;
}

function extractFromTurns(turns, previousState) {
  const state = createState();
  const maxTurns = 12;
  const recent = turns.slice(-maxTurns);
  const previousCoverage = collectPreviousQuoteCoverage(previousState);

  for (let i = recent.length - 1; i >= 0; i -= 1) {
    const turn = recent[i];
    const userText = sanitizeText(turn.user, { firstParagraph: true });
    const assistantText = sanitizeText(turn.assistant);
    if (!userText) continue;

    if (userText) {
      for (const clause of splitClauses(userText)) {
        const category = classifyClause(clause, 'user');
        if (category) addItem(state, category, clause, false);
      }
    }
    if (assistantText) {
      for (const clause of splitClauses(assistantText)) {
        const category = classifyClause(clause, 'assistant');
        if (category) addItem(state, category, clause, false);
      }
    }
    let quoteUser = makeQuote(userText);
    let quoteAssistant = makeQuote(assistantText);
    if (isQuotePartCovered(quoteUser, previousCoverage)) quoteUser = '';
    if (isQuotePartCovered(quoteAssistant, previousCoverage)) quoteAssistant = '';
    const quote = makeQuoteItemFromParts(quoteUser, quoteAssistant);
    if (quote) addItem(state, 'quote', quote, false);
  }
  return state;
}

function renderState(state) {
  const blocks = [];
  for (const category of SECTION_ORDER) {
    const items = state[category];
    if (!items.length) continue;
    const lines = items.map((item) => `- ${item.text}`);
    blocks.push(`${SECTION_LABELS[category]}：\n${lines.join('\n')}`);
  }
  return blocks.join('\n');
}

function trimStateToLimit(state) {
  let summary = renderState(state);
  let guard = 0;
  while (summary.length > MAX_CHARS && guard < 500) {
    guard += 1;
    let best = null;
    for (const category of SECTION_ORDER) {
      const arr = state[category];
      for (let i = 1; i < arr.length; i += 1) {
        const score = (arr[i].old ? 1000 : 0) + i * 10 + (category === 'note' ? 5 : 0);
        if (!best || score > best.score) {
          best = { category, index: i, score };
        }
      }
    }
    if (!best) break;
    state[best.category].splice(best.index, 1);
    summary = renderState(state);
  }
  if (summary.length > MAX_CHARS) {
    let end = MAX_CHARS - 1;
    if (end > 0 && /[\uD800-\uDBFF]/.test(summary[end - 1]) && /[\uDC00-\uDFFF]/.test(summary[end])) {
      end -= 1;
    }
    summary = `${summary.slice(0, end)}…`;
  }
  return summary;
}

export function buildRollingSummary(records, previous = '') {
  const rawTurns = collectCompletedTurns(records);
  const previousState = parsePrevious(previous);
  const newState = extractFromTurns(rawTurns, previousState);
  const merged = createState();

  for (const category of SECTION_ORDER) {
    for (const item of newState[category]) {
      addItem(merged, category, item.text, false);
    }
  }
  for (const category of SECTION_ORDER) {
    for (const item of previousState[category]) {
      addItem(merged, category, item.text, true);
    }
  }

  const summary = trimStateToLimit(merged);
  return { summary, turns: rawTurns.length };
}

export default buildRollingSummary;
export { extractAssistantText, extractUserText }
