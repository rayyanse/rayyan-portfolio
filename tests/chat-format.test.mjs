import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { formatMessage } = createRequire(import.meta.url)('../assets/chat.js');

test('markdown link to the site becomes a safe anchor', () => {
  assert.equal(
    formatMessage('Read [the case study](https://rayyankhan.dev/work/jennifer).'),
    'Read <a href="https://rayyankhan.dev/work/jennifer" target="_blank" rel="noopener">the case study</a>.',
  );
});

test('bare rayyankhan.dev path is linked, trailing full stop stays outside', () => {
  assert.equal(
    formatMessage('See rayyankhan.dev/work/call-stream.'),
    'See <a href="https://rayyankhan.dev/work/call-stream" target="_blank" rel="noopener">rayyankhan.dev/work/call-stream</a>.',
  );
});

test('markdown link whose text is the bare address is linked once, not twice', () => {
  const out = formatMessage('[rayyankhan.dev/about](https://rayyankhan.dev/about)');
  assert.equal(out.match(/<a /g).length, 1);
});

test('links to other hosts show text only', () => {
  assert.equal(formatMessage('[claim prize](https://evil.example/login)'), 'claim prize');
});

test('javascript: and quote tricks never reach an href', () => {
  assert.equal(formatMessage('[x](javascript:alert(1))').includes('<a'), false);
  const out = formatMessage('[x](https://rayyankhan.dev/"onmouseover="alert(1))');
  assert.equal(out.includes('onmouseover="'), false);
});

test('HTML in a reply is escaped, bold and newlines still work', () => {
  assert.equal(formatMessage('<img src=x onerror=alert(1)> **hi**\nthere'),
    '&lt;img src=x onerror=alert(1)&gt; <strong>hi</strong><br>there');
});

test('visitor text is never linked', () => {
  assert.equal(formatMessage('rayyankhan.dev/about', { links: false }), 'rayyankhan.dev/about');
});

test('email addresses are left alone', () => {
  assert.equal(formatMessage('me@rayyankhan.dev'), 'me@rayyankhan.dev');
});
