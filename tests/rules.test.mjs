import test from 'node:test';
import assert from 'node:assert/strict';

import { changeRule } from '../src/host/workspace/rules.mjs';

const CHINESE_CHARACTER = /[\u4e00-\u9fff]/;

function baseRules() {
  return [
    {
      path: '/rules/alpha',
      name: '旧名称',
      instructions: '旧说明',
      enabled: true,
      meta: { order: 1, tags: ['基础'] },
    },
    {
      path: '/rules/beta',
      name: '第二规则',
      instructions: '',
      enabled: false,
      meta: { order: 2, tags: [] },
    },
  ];
}

function cloneRules(rules) {
  return structuredClone(rules);
}

function deepFreeze(value) {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) {
    return value;
  }
  Object.freeze(value);
  for (const key of Reflect.ownKeys(value)) {
    deepFreeze(value[key]);
  }
  return value;
}

function assertInvalid(operation) {
  assert.throws(operation, (error) => {
    assert.ok(error instanceof Error, '应抛出 Error');
    assert.match(error.message, CHINESE_CHARACTER, '错误信息应包含中文');
    return true;
  });
}

test('编辑会 trim 名称与说明，仅更新这两个字段并返回新数组', () => {
  const rules = baseRules();
  const snapshot = cloneRules(rules);

  const result = changeRule(rules, {
    action: 'edit',
    path: '/rules/alpha',
    name: '  新名称  ',
    instructions: '  新说明  ',
    enabled: false,
    extra: '不应写入',
  });

  assert.notStrictEqual(result, rules);
  assert.notStrictEqual(result[0], rules[0]);
  assert.strictEqual(result[1], rules[1]);
  assert.deepEqual(result[0], {
    path: '/rules/alpha',
    name: '新名称',
    instructions: '新说明',
    enabled: true,
    meta: { order: 1, tags: ['基础'] },
  });
  assert.equal('extra' in result[0], false);
  assert.deepEqual(rules, snapshot);
});

test('编辑不修改被冻结的原数组与原规则对象', () => {
  const rules = deepFreeze(baseRules());

  const result = changeRule(rules, {
    action: 'edit',
    path: '/rules/alpha',
    name: ' 新名称 ',
    instructions: ' 新说明 ',
  });

  assert.equal(result[0].name, '新名称');
  assert.equal(result[0].instructions, '新说明');
  assert.equal(result[0].meta, rules[0].meta);
  assert.equal(rules[0].name, '旧名称');
  assert.equal(rules[0].instructions, '旧说明');
  assert.equal(result[1], rules[1]);
});

test('编辑按 trim 后的长度校验上限，并允许说明为空', () => {
  const rules = baseRules();
  const longestName = '名'.repeat(40);
  const longestInstructions = '说'.repeat(800);

  const result = changeRule(rules, {
    action: 'edit',
    path: '/rules/alpha',
    name: `  ${longestName}  `,
    instructions: `\n${longestInstructions}\t`,
  });

  assert.equal(result[0].name, longestName);
  assert.equal(result[0].instructions, longestInstructions);
  assert.equal(result[0].name.length, 40);
  assert.equal(result[0].instructions.length, 800);

  const cleared = changeRule(rules, {
    action: 'edit',
    path: '/rules/alpha',
    name: ' 有效名称 ',
    instructions: ' \n\t ',
  });

  assert.equal(cleared[0].name, '有效名称');
  assert.equal(cleared[0].instructions, '');
  assert.equal(rules[0].instructions, '旧说明');
});

test('编辑拒绝空白名称与超长内容', () => {
  const invalidPayloads = [
    { name: ' \t\n ', instructions: '有效说明' },
    { name: '名'.repeat(41), instructions: '有效说明' },
    { name: ` ${'名'.repeat(41)} `, instructions: '有效说明' },
    { name: '有效名称', instructions: '说'.repeat(801) },
    { name: '有效名称', instructions: ` ${'说'.repeat(801)} ` },
  ];

  for (const payload of invalidPayloads) {
    assertInvalid(() =>
      changeRule(baseRules(), {
        action: 'edit',
        path: '/rules/alpha',
        ...payload,
      }),
    );
  }
});

test('编辑拒绝缺失或非字符串的名称与说明', () => {
  const invalidPayloads = [
    {},
    { name: { value: '有效名称' } },
    { name: '有效名称' },
    { instructions: '有效说明' },
    { name: 123, instructions: '有效说明' },
    { name: null, instructions: '有效说明' },
    { name: ['有效名称'], instructions: '有效说明' },
    { name: '有效名称', instructions: 456 },
    { name: '有效名称', instructions: null },
    { name: '有效名称', instructions: ['有效说明'] },
  ];

  for (const payload of invalidPayloads) {
    assertInvalid(() =>
      changeRule(baseRules(), {
        action: 'edit',
        path: '/rules/alpha',
        ...payload,
      }),
    );
  }
});

test('删除仅在 confirm 严格为 true 时移除规则', () => {
  const rules = deepFreeze(baseRules());

  const result = changeRule(rules, {
    action: 'remove',
    path: '/rules/alpha',
    confirm: true,
    name: 123,
    instructions: null,
  });

  assert.notStrictEqual(result, rules);
  assert.deepEqual(result, [rules[1]]);
  assert.equal(result[0], rules[1]);
  assert.deepEqual(rules, baseRules());

  const onlyRule = deepFreeze([
    { path: '/only', name: '唯一规则', instructions: '' },
  ]);
  const emptyResult = changeRule(onlyRule, {
    action: 'remove',
    path: '/only',
    confirm: true,
  });

  assert.notStrictEqual(emptyResult, onlyRule);
  assert.deepEqual(emptyResult, []);
  assert.equal(onlyRule.length, 1);
  assert.equal(onlyRule[0].name, '唯一规则');
});

test('删除在 confirm 不为 true 时拒绝且不修改原数据', () => {
  const invalidConfirmValues = [false, undefined, null, 'true', 1, 0, {}, []];

  for (const confirm of invalidConfirmValues) {
    const rules = deepFreeze(baseRules());
    const snapshot = cloneRules(rules);

    assertInvalid(() =>
      changeRule(rules, {
        action: 'remove',
        path: '/rules/alpha',
        confirm,
      }),
    );
    assert.deepEqual(rules, snapshot);
  }

  assertInvalid(() =>
    changeRule(deepFreeze(baseRules()), {
      action: 'remove',
      path: '/rules/alpha',
    }),
  );
});

test('按路径精确查找，不存在或不唯一的路径都会抛出错误', () => {
  const rules = deepFreeze(baseRules());
  const snapshot = cloneRules(rules);

  const missingPaths = ['/rules/ALPHA', '/rules/alpha/', '/rules/alpha ', '/missing', ''];
  for (const path of missingPaths) {
    assertInvalid(() =>
      changeRule(rules, {
        action: 'edit',
        path,
        name: '有效名称',
        instructions: '有效说明',
      }),
    );
  }

  assertInvalid(() =>
    changeRule(rules, {
      action: 'remove',
      path: '/missing',
      confirm: true,
    }),
  );

  const spacedPathRules = deepFreeze([
    { path: ' /rules/alpha ', name: '旧名称', instructions: '旧说明' },
  ]);
  const spacedResult = changeRule(spacedPathRules, {
    action: 'edit',
    path: ' /rules/alpha ',
    name: ' 新名称 ',
    instructions: ' 新说明 ',
  });

  assert.equal(spacedResult[0].path, ' /rules/alpha ');
  assert.equal(spacedResult[0].name, '新名称');
  assert.equal(spacedPathRules[0].name, '旧名称');

  const duplicateRules = deepFreeze([
    { path: '/dup', name: '第一条', instructions: '' },
    { path: '/dup', name: '第二条', instructions: '' },
    { path: '/other', name: '第三条', instructions: '' },
  ]);

  assertInvalid(() =>
    changeRule(duplicateRules, {
      action: 'edit',
      path: '/dup',
      name: '新名称',
      instructions: '',
    }),
  );
  assertInvalid(() =>
    changeRule(duplicateRules, {
      action: 'remove',
      path: '/dup',
      confirm: true,
    }),
  );

  assert.deepEqual(rules, snapshot);
  assert.equal(duplicateRules.length, 3);
  assert.equal(duplicateRules[0].name, '第一条');
});

test('非法规则列表、非法指令与不支持的操作都会抛出中文错误', () => {
  const validInput = {
    action: 'edit',
    path: '/rules/alpha',
    name: '有效名称',
    instructions: '有效说明',
  };
  const invalidRulesLists = [null, undefined, {}, 'rules', 42, true];

  for (const rules of invalidRulesLists) {
    assertInvalid(() => changeRule(rules, validInput));
  }

  const invalidRuleEntries = [
    [null],
    [undefined],
    ['/rules/alpha'],
    [{}],
    [{ path: '' }],
    [{ path: 123 }],
    [{ path: '/rules/alpha' }, null],
    [{ path: '/rules/alpha' }, { name: '缺少路径', instructions: '' }],
  ];

  for (const rules of invalidRuleEntries) {
    assertInvalid(() => changeRule(rules, validInput));
  }

  const invalidInputs = [
    null,
    undefined,
    [],
    'edit',
    42,
    {},
    { action: 'edit', path: '/rules/alpha' },
    { path: '/rules/alpha', name: '有效名称', instructions: '有效说明' },
    { action: '', path: '/rules/alpha', name: '有效名称', instructions: '有效说明' },
    { action: 'EDIT', path: '/rules/alpha', name: '有效名称', instructions: '有效说明' },
    { action: 'delete', path: '/rules/alpha', name: '有效名称', instructions: '有效说明' },
    { action: 'edit', name: '有效名称', instructions: '有效说明' },
    { action: 'edit', path: 123, name: '有效名称', instructions: '有效说明' },
    { action: 'edit', path: [], name: '有效名称', instructions: '有效说明' },
    { action: 'remove', path: '', confirm: true },
    { action: 'remove', path: null, confirm: true },
  ];

  for (const input of invalidInputs) {
    assertInvalid(() => changeRule(baseRules(), input));
  }
});
