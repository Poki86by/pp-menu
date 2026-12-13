const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const menuHtml = fs.readFileSync(path.join(__dirname, '..', 'tg.html'), 'utf8');

test('usage help is a compact, always-available native disclosure with the menu workflow', () => {
  assert.match(menuHtml, /<details id="usageHelp" class="no-print">\s*<summary>❔ Как пользоваться\?<\/summary>/);
  assert.match(menuHtml, /#usageHelp \{ position: fixed;/);
  assert.match(menuHtml, /<li>Настройте состав семьи и параметры меню:/);
  assert.match(menuHtml, /<li>В блоке «3\. Выберите блюда»/);
  assert.match(menuHtml, /<li>Нажмите «СОБРАТЬ МЕНЮ НА НЕДЕЛЮ»/);
  assert.match(menuHtml, /<li>Список покупок и план заготовок появятся ниже автоматически/);
});

test('existing dish filters and menu controls remain available', () => {
  assert.match(menuHtml, /id="filterVeg"/);
  assert.match(menuHtml, /id="filterKids"/);
  assert.match(menuHtml, /id="recipeSearch"/);
  assert.match(menuHtml, /onclick="buildMenu\(\)"/);
  assert.match(menuHtml, /id="shoppingByWeight"/);
  assert.match(menuHtml, /id="prepPlan"/);
});
