import test from 'node:test';

test('compiled public entry imports in Node.js', async () => {
  await import('../dist/index.js');
});