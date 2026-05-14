/**
 * 轻量级测试运行器
 *
 * 用于 android-ui 的单元测试和集成测试。
 * 零依赖，纯 ESM 模块。
 */

let passed = 0;
let failed = 0;
const failures = [];

export function assert(condition, message) {
  if (condition) {
    passed++;
  } else {
    failed++;
    failures.push({ message, stack: new Error().stack });
    console.error(`  ✗ FAIL: ${message}`);
  }
}

export function assertEqual(actual, expected, message) {
  const ok = actual === expected;
  if (ok) {
    passed++;
  } else {
    failed++;
    failures.push({
      message: `${message}\n       expected: ${JSON.stringify(expected)}\n       actual:   ${JSON.stringify(actual)}`,
      stack: new Error().stack
    });
    console.error(`  ✗ FAIL: ${message}`);
    console.error(`       expected: ${JSON.stringify(expected)}`);
    console.error(`       actual:   ${JSON.stringify(actual)}`);
  }
}

export function assertDeepEqual(actual, expected, message) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed++;
  } else {
    failed++;
    failures.push({
      message: `${message}\n       expected: ${JSON.stringify(expected)}\n       actual:   ${JSON.stringify(actual)}`,
      stack: new Error().stack
    });
    console.error(`  ✗ FAIL: ${message}`);
    console.error(`       expected: ${JSON.stringify(expected)}`);
    console.error(`       actual:   ${JSON.stringify(actual)}`);
  }
}

export function describe(name, fn) {
  console.log(`\n${name}`);
  fn();
}

export function it(name, fn) {
  console.log(`  ${name}`);
  try {
    fn();
  } catch (e) {
    failed++;
    failures.push({ message: name, error: e });
    console.error(`  ✗ ERROR: ${e.message}`);
  }
}

export function summary() {
  console.log('\n' + '='.repeat(50));
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failures.length > 0) {
    console.log('\nFailures:');
    failures.forEach((f, i) => {
      console.log(`\n${i + 1}. ${f.message}`);
    });
  }
  return { passed, failed, failures };
}
