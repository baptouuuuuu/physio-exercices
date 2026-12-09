import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('each page load requests fresh styles and application code', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script);

  const load = now => {
    const elements = [];
    runInNewContext(script, {
      Date: { now: () => now },
      document: {
        createElement: tag => ({ tag }),
        head: { append: element => elements.push(element) }
      }
    });
    return elements;
  };
  assert.deepEqual(load(123), [
    { tag: 'link', rel: 'stylesheet', href: 'style.css?v=123' },
    { tag: 'script', type: 'module', src: 'app.js?v=123' }
  ]);
  assert.deepEqual(load(456).map(element => element.href || element.src), [
    'style.css?v=456', 'app.js?v=456'
  ]);
});
