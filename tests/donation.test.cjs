const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const donationUrl = 'https://t.me/pp_zagotovki_bot?start=donate';
const menuHtml = fs.readFileSync(path.join(__dirname, '..', 'tg.html'), 'utf8');
const landingHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const handlerMatch = menuHtml.match(/<script id="donation-handler">([\s\S]*?)<\/script>/);

assert.ok(handlerMatch, 'donation handler script should exist');

function clickDonation(webApp) {
  let clickHandler;
  let prevented = false;
  const warnings = [];
  const button = {
    href: donationUrl,
    addEventListener(type, handler) {
      assert.equal(type, 'click');
      clickHandler = handler;
    }
  };

  vm.runInNewContext(handlerMatch[1], {
    window: { Telegram: webApp ? { WebApp: webApp } : undefined },
    document: { getElementById: id => id === 'donateButton' ? button : null },
    console: { warn: (...args) => warnings.push(args) }
  });

  clickHandler({ preventDefault() { prevented = true; } });
  return { prevented, warnings };
}

test('menu and landing donation links use the bot deep link', () => {
  assert.ok(menuHtml.includes(`id="donateButton" href="${donationUrl}"`));
  assert.ok(landingHtml.includes(`href="${donationUrl}"`));
});

test('Telegram Web App opens the donation deep link and prevents the default only on success', () => {
  let openedUrl;
  const result = clickDonation({
    initData: 'signed-init-data',
    openTelegramLink(url) { openedUrl = url; }
  });

  assert.equal(openedUrl, donationUrl);
  assert.equal(result.prevented, true);
});

test('browser fallback remains available when the Telegram API is absent', () => {
  const result = clickDonation(null);
  assert.equal(result.prevented, false);
});

test('browser fallback remains available when openTelegramLink is missing', () => {
  const result = clickDonation({ initData: 'signed-init-data' });
  assert.equal(result.prevented, false);
});

test('browser fallback remains available when openTelegramLink throws', () => {
  const result = clickDonation({
    initData: 'signed-init-data',
    openTelegramLink() { throw new Error('unavailable'); }
  });

  assert.equal(result.prevented, false);
  assert.equal(result.warnings.length, 1);
});
