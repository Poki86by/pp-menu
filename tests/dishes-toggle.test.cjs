const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const menuHtml = fs.readFileSync(path.join(__dirname, '..', 'tg.html'), 'utf8');
const toggleMatch = menuHtml.match(/window\.toggleCollapsiblePanel = function\(panel\)\{([\s\S]*?)\n\};/);

assert.ok(toggleMatch, 'collapsible panel toggle handler should exist');

function createPanel(collapsed) {
  const button = {
    expanded: String(!collapsed),
    textContent: collapsed ? 'Показать блюда' : 'Скрыть блюда',
    setAttribute(name, value) {
      assert.equal(name, 'aria-expanded');
      this.expanded = value;
    }
  };
  return {
    button,
    classList: {
      toggle(name) {
        assert.equal(name, 'collapsed');
        collapsed = !collapsed;
        return collapsed;
      }
    },
    querySelector(selector) {
      assert.equal(selector, '.panel-toggle');
      return button;
    }
  };
}

function toggle(panel) {
  const window = {};
  vm.runInNewContext(`window.toggleCollapsiblePanel = function(panel){${toggleMatch[1]}\n};`, { window });
  window.toggleCollapsiblePanel(panel);
}

test('dish section exposes an accessible show/hide button', () => {
  assert.match(menuHtml, /<div class="panel no-print collapsible collapsed no-arrow">\s*<h2>3\. Выберите блюда/);
  assert.match(menuHtml, /<h2>3\. Выберите блюда <button type="button" class="panel-toggle" aria-expanded="false" aria-controls="dishPanelBody">Показать блюда<\/button><\/h2>/);
  assert.match(menuHtml, /<div class="panel-body" id="dishPanelBody">/);
  assert.match(menuHtml, /\.panel\.collapsible\.no-arrow > h2::after \{ content: none; \}/);
  assert.match(menuHtml, /\.panel\.collapsible h2::after \{ content:/);
});

test('dish section toggle updates its label and expanded state in both directions', () => {
  const panel = createPanel(true);

  toggle(panel);
  assert.equal(panel.button.expanded, 'true');
  assert.equal(panel.button.textContent, 'Скрыть блюда');

  toggle(panel);
  assert.equal(panel.button.expanded, 'false');
  assert.equal(panel.button.textContent, 'Показать блюда');
});
