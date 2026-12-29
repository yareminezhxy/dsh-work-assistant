const MAX_NAME_LENGTH = 40;
const MAX_INSTRUCTIONS_LENGTH = 800;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateRules(rules) {
  if (!Array.isArray(rules)) {
    throw new Error('规则列表必须是数组');
  }

  for (let index = 0; index < rules.length; index += 1) {
    const rule = rules[index];
    if (!isRecord(rule)) {
      throw new Error(`第 ${index + 1} 项规则必须是对象`);
    }
    if (typeof rule.path !== 'string' || rule.path.length === 0) {
      throw new Error(`第 ${index + 1} 项规则的路径必须是非空字符串`);
    }
  }
}

function validateInput(input) {
  if (!isRecord(input)) {
    throw new Error('变更指令必须是对象');
  }
  if (input.action !== 'edit' && input.action !== 'remove') {
    throw new Error('操作类型只能是编辑或删除');
  }
  if (typeof input.path !== 'string' || input.path.length === 0) {
    throw new Error('规则路径必须是非空字符串');
  }
}

function findUniqueRuleIndex(rules, path) {
  let matchedIndex = -1;

  for (let index = 0; index < rules.length; index += 1) {
    if (rules[index].path !== path) {
      continue;
    }
    if (matchedIndex !== -1) {
      throw new Error('相同路径的规则不唯一');
    }
    matchedIndex = index;
  }

  if (matchedIndex === -1) {
    throw new Error('未找到指定路径的规则');
  }

  return matchedIndex;
}

function normalizeText(value, label) {
  if (typeof value !== 'string') {
    throw new Error(`${label}必须是字符串`);
  }
  return value.trim();
}

function editRule(rules, index, input) {
  const name = normalizeText(input.name, '规则名称');
  const instructions = normalizeText(input.instructions, '规则说明');

  if (name.length === 0) {
    throw new Error('规则名称不能为空');
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new Error(`规则名称不能超过${MAX_NAME_LENGTH}个字符`);
  }
  if (instructions.length > MAX_INSTRUCTIONS_LENGTH) {
    throw new Error(`规则说明不能超过${MAX_INSTRUCTIONS_LENGTH}个字符`);
  }

  const nextRules = rules.slice();
  nextRules[index] = { ...rules[index], name, instructions };
  return nextRules;
}

/**
 * 按路径编辑或删除规则，返回新数组，不修改原数组及原规则对象。
 *
 * @param {Array<Record<string, unknown>>} rules 规则列表
 * @param {Record<string, unknown>} input 变更指令
 * @returns {Array<Record<string, unknown>>} 变更后的新规则列表
 */
export function changeRule(rules, input) {
  validateRules(rules);
  validateInput(input);

  const index = findUniqueRuleIndex(rules, input.path);

  if (input.action === 'edit') {
    return editRule(rules, index, input);
  }

  if (input.confirm !== true) {
    throw new Error('删除规则必须明确确认');
  }

  return rules.filter((_, ruleIndex) => ruleIndex !== index);
}
