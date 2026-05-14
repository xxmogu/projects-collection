/**
 * 输入校验工具原子
 *
 * 提供标准的校验器函数，每个函数校验一个字段。
 * 遵循原子编程：一个函数 = 一个校验规则。
 *
 * 验证失败返回错误信息字符串，成功返回 null。
 */

/**
 * 校验卦象序号 (1-64)
 */
export function validateHexagramIndex(index: number): string | null {
  if (!Number.isInteger(index)) {return '卦象序号必须为整数';}
  if (index < 1 || index > 64) {return '卦象序号必须在 1-64 之间';}
  return null;
}

/**
 * 校验日期格式 (YYYY-MM-DD)
 */
export function validateDateString(dateStr: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return '日期格式必须为 YYYY-MM-DD';
  }
  const d = new Date(dateStr + 'T00:00:00Z');
  if (isNaN(d.getTime())) {return '无效日期';}
  return null;
}

/**
 * 校验卦名
 */
export function validateHexagramName(name: string): string | null {
  if (!name || name.trim().length === 0) {return '卦名不能为空';}
  const validNames = [
    '乾', '坤', '屯', '蒙', '需', '讼', '师', '比',
    '小畜', '履', '泰', '否', '同人', '大有', '谦', '豫',
    '随', '蛊', '临', '观', '噬嗑', '贲', '剥', '复',
    '无妄', '大畜', '颐', '大过', '坎', '离',
    '咸', '恒', '遁', '大壮', '晋', '明夷', '家人', '睽',
    '蹇', '解', '损', '益', '夬', '姤', '萃', '升',
    '困', '井', '革', '鼎', '震', '艮', '渐', '归妹',
    '丰', '旅', '巽', '兑', '涣', '节', '中孚', '小过',
    '既济', '未济',
  ];
  if (!validNames.includes(name.trim())) {return `无效卦名: ${name}`;}
  return null;
}

/**
 * 校验密码强度
 */
export function validatePassword(password: string): string | null {
  if (password.length < 8) {return '密码长度不能少于 8 位';}
  if (password.length > 72) {return '密码长度不能超过 72 位';}
  if (!/[a-z]/.test(password)) {return '密码必须包含小写字母';}
  if (!/[A-Z]/.test(password)) {return '密码必须包含大写字母';}
  if (!/\d/.test(password)) {return '密码必须包含数字';}
  return null;
}

/**
 * 校验邮箱格式
 */
export function validateEmail(email: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return '邮箱格式无效';
  }
  return null;
}

/**
 * 批量校验
 * @returns 校验错误映射 { field: error[] }，空对象表示全部通过
 */
export function validateAll(
  validations: Record<string, string | null>
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const [field, error] of Object.entries(validations)) {
    if (error) {
      errors[field] = [error];
    }
  }
  return errors;
}
