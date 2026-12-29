import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRollingSummary } from '../src/host/context/rolling.js';

const user = (seq, text, sourceKind = 'user') => ({
  type: 'event',
  event: {
    seq,
    type: 'user/message',
    data: {
      source: { kind: sourceKind },
      content: Array.isArray(text) ? text : [{ type: 'text', text }],
    },
  },
});

const assistant = (seq, content) => ({
  type: 'event',
  event: {
    seq,
    type: 'assistant/message',
    data: {
      message: {
        content: Array.isArray(content) ? content : [{ type: 'text', text: content }],
      },
    },
  },
});

test('提取完成问答的目标、约束、决定、待办和近期原话', () => {
  const records = [
    user(1, '你好，请帮我整理Q3销售周报。约束：必须纯本地，不要使用网络依赖。'),
    assistant(2, [
      { type: 'thinking', text: '内部思考：这里不应该出现在摘要里' },
      { type: 'text', text: '决定采用方案A。待办：明天前提交周报。' },
    ]),
  ];
  const result = buildRollingSummary(records);
  assert.equal(result.turns, 1);
  assert.equal(typeof result.summary, 'string');
  assert.match(result.summary, /目标/);
  assert.match(result.summary, /整理Q3销售周报/);
  assert.match(result.summary, /约束/);
  assert.match(result.summary, /纯本地/);
  assert.match(result.summary, /决定/);
  assert.match(result.summary, /方案A/);
  assert.match(result.summary, /待办/);
  assert.match(result.summary, /提交周报/);
  assert.match(result.summary, /近期原话/);
  assert.match(result.summary, /用户：“/);
  assert.doesNotMatch(result.summary, /内部思考/);
});

test('用户只取首段文字，不取飞书附加说明', () => {
  const records = [
    user(1, '目标：完成接口迁移。\n\n飞书附加说明：来自群聊，附加内容不应进入摘要'),
    assistant(2, '决定：采用分步迁移。'),
    user(3, [
      { type: 'text', text: '约束：仅本地执行，不改动线上配置' },
      { type: 'text', text: '飞书附加说明：第二个文本块也不应进入摘要' },
    ]),
    assistant(4, '已完成迁移准备。'),
  ];
  const { summary, turns } = buildRollingSummary(records);
  assert.equal(turns, 2);
  assert.match(summary, /接口迁移/);
  assert.match(summary, /仅本地执行/);
  assert.match(summary, /分步迁移/);
  assert.doesNotMatch(summary, /飞书/);
  assert.doesNotMatch(summary, /群聊/);
  assert.doesNotMatch(summary, /第二个文本块/);
});

test('助手只取最终文字，忽略思考与工具输出及非最终消息', () => {
  const records = [
    user(1, '帮我分析构建失败原因'),
    assistant(2, '我先调用工具看一下，这段不是最终文字'),
    assistant(3, [
      { type: 'thinking', text: '思考内容不可见' },
      { type: 'tool_use', name: 'shell', input: { cmd: 'ls' } },
      { type: 'tool_result', content: 'tool-output-secret' },
      { type: 'text', text: '决定：原因是缓存损坏，清理缓存后即可。' },
    ]),
  ];
  const { summary, turns } = buildRollingSummary(records);
  assert.equal(turns, 1);
  assert.match(summary, /缓存损坏/);
  assert.match(summary, /清理缓存/);
  assert.doesNotMatch(summary, /我先调用工具/);
  assert.doesNotMatch(summary, /思考内容/);
  assert.doesNotMatch(summary, /tool-output-secret/);
});

test('过滤附件、代码、敏感凭据、控制命令、路径、工具输出、思考和问候', () => {
  const records = [
    user(1, [
      '你好，请帮我整理发布清单。',
      '目标是完成发布检查。',
      '约束：必须纯本地，不依赖网络。',
      '密码是 hunter2-secret，token=abc123456789，api_key=sk-1234567890abcdef',
      '路径 /Users/alice/secret/project/report.md 和 C:\\Users\\bob\\file.txt',
      '```js',
      'const secret = "do-not-leak";',
      '```',
      '[图片] 截图.png',
      '附件：设计稿.pdf',
      '/reset',
      '工具输出：debug dump',
      '思考：内部推理',
    ].join('\n')),
    assistant(2, [
      '思考：不应出现',
      '工具输出：tool-json-output',
      '决定采用方案A。',
      '待办：明天前提交清单。',
    ].join('\n')),
  ];
  const { summary } = buildRollingSummary(records);
  assert.match(summary, /整理发布清单/);
  assert.match(summary, /发布检查/);
  assert.match(summary, /纯本地/);
  assert.match(summary, /方案A/);
  assert.match(summary, /提交清单/);
  for (const forbidden of [
    'hunter2', 'abc123456789', 'sk-1234567890abcdef', 'Users', 'alice',
    '/reset', '图片', '截图', '设计稿', 'do-not-leak', 'const secret',
    'debug dump', 'tool-json-output', '内部推理', '不应出现', '工具输出',
  ]) {
    assert.ok(!summary.includes(forbidden), `摘要不应包含 ${forbidden}`);
  }
});

test('过滤纯问候与纯控制命令，并且忽略不完整问答', () => {
  const records = [
    user(1, '你好'),
    assistant(2, '你好！有什么可以帮你？'),
    user(3, '/reset'),
    assistant(4, '已重置会话。'),
    user(5, '还有一个没有回答的问题'),
  ];
  const { summary, turns } = buildRollingSummary(records);
  assert.equal(summary, '');
  assert.doesNotMatch(summary, /你好/);
  assert.doesNotMatch(summary, /reset/);
  assert.doesNotMatch(summary, /没有回答的问题/);
  assert.equal(turns, 2);
});

test('增量保留 previous 关键信息并去重', () => {
  const first = buildRollingSummary([
    user(1, '目标：完成登录模块。约束：仅使用本地存储。决定：采用方案A。待办：补充单元测试。'),
    assistant(2, '已完成登录模块初版。'),
  ]);
  assert.match(first.summary, /完成登录模块/);
  assert.match(first.summary, /仅使用本地存储/);

  const second = buildRollingSummary([
    user(3, '目标：完成登录模块。新增目标：优化登录性能。'),
    assistant(4, '决定：采用方案B。待办：明天发布版本。'),
  ], first.summary);

  assert.ok(second.summary.length <= 1200);
  assert.match(second.summary, /完成登录模块/);
  assert.match(second.summary, /仅使用本地存储/);
  assert.match(second.summary, /采用方案A/);
  assert.match(second.summary, /补充单元测试/);
  assert.match(second.summary, /优化登录性能/);
  assert.match(second.summary, /采用方案B/);
  assert.match(second.summary, /明天发布版本/);
  const bulletLines = second.summary.split('\n').filter((line) => line.startsWith('- '));
  assert.equal(bulletLines.filter((line) => line === '- 完成登录模块').length, 1);
  assert.equal(bulletLines.filter((line) => line === '- 采用方案A').length, 1);
  assert.equal(bulletLines.filter((line) => line === '- 补充单元测试').length, 1);
});

test('保留手写的 previous 关键信息并做去重', () => {
  const previous = '目标：完成迁移\n约束：仅本地执行\n决定：采用分步方案\n待办：补充回归测试\n关键信息：旧系统仍保留只读入口\n';
  const { summary } = buildRollingSummary([
    user(1, '目标：完成迁移。新增目标：补充监控。'),
    assistant(2, '待办：补充回归测试。决定：采用分步方案。'),
  ], previous);

  assert.match(summary, /完成迁移/);
  assert.match(summary, /仅本地执行/);
  assert.match(summary, /分步方案/);
  assert.match(summary, /补充回归测试/);
  assert.match(summary, /旧系统仍保留只读入口/);
  assert.match(summary, /补充监控/);
  const bulletLines = summary.split('\n').filter((line) => line.startsWith('- '));
  assert.equal(bulletLines.filter((line) => line === '- 完成迁移').length, 1);
  assert.equal(bulletLines.filter((line) => line === '- 采用分步方案').length, 1);
  assert.equal(bulletLines.filter((line) => line === '- 补充回归测试').length, 1);
});

test('previous 和大量记录下总长度不超过 1200 字符', () => {
  const many = [];
  for (let i = 0; i < 60; i += 1) {
    many.push(
      user(i * 2 + 1, `目标：完成第${i}项很长很长的任务说明，需要保留关键细节并避免冗长描述。`),
      assistant(i * 2 + 2, `决定：采用第${i}套方案，并记录第${i}项约束和后续待办事项。`),
    );
  }
  const longPrevious = '目标：旧目标A\n约束：旧约束B\n决定：旧决定C\n待办：旧待办D\n'.repeat(30);
  const { summary, turns } = buildRollingSummary(many, longPrevious);
  assert.equal(turns, 60);
  assert.ok(summary.length <= 1200, `summary length=${summary.length}`);
  assert.ok(summary.length > 0);
  assert.match(summary, /近期原话/);
});

test('空输入与非法输入返回空摘要且保持上限', () => {
  assert.deepEqual(buildRollingSummary([]), { summary: '', turns: 0 });
  assert.deepEqual(buildRollingSummary(null, ''), { summary: '', turns: 0 });
  const huge = '目标：' + '很长'.repeat(1000);
  const { summary, turns } = buildRollingSummary([], huge);
  assert.equal(turns, 0);
  assert.ok(summary.length <= 1200);
});
