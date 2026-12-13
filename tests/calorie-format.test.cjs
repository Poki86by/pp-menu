const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const menuHtml = fs.readFileSync(path.join(__dirname, '..', 'tg.html'), 'utf8');
const formatterMatch = menuHtml.match(/function formatKcal\(value\) \{([\s\S]*?)\n\}/);

assert.ok(formatterMatch, 'calorie display formatter should exist');

function formatKcal(value) {
  const context = {};
  vm.runInNewContext(`globalThis.formatKcal = function(value){${formatterMatch[1]}\n};`, context);
  return context.formatKcal(value);
}

test('family recipe calories are rounded to whole kcal in scaled displays', () => {
  assert.ok(menuHtml.includes('на семью: ${formatKcal(r.kcal * mult)} ккал'));
  assert.ok(menuHtml.includes("formatKcal(r.kcal * mult) + ' ккал</span>"));

  assert.equal(formatKcal(240 * 2.64), 634);
  assert.equal(formatKcal(241 * 1.25), 301);
  assert.equal(formatKcal(240), 240);
});
