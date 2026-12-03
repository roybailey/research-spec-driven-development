import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const html = await readFile(new URL('./dist/index.html', import.meta.url), 'utf8');

test('static showcase renders its planner comparison and tag totals without hydration', () => {
  for (const budgetName of [
    'Current home',
    'Lower monthly costs',
    'Move to a higher-cost area',
  ]) {
    assert.ok(html.includes(budgetName), `Missing budget heading: ${budgetName}`);
  }

  const rows = html.split('</tr>');
  const getCategoryRow = (path) => rows.find((row) => row.includes(`aria-label="${path}"`));
  const getComparisonStates = (row) =>
    row?.match(/comparison-value--(equal|higher|lower|derived)/g);
  const houseInternetRow = getCategoryRow('House / Utilities / Internet');
  const housingInternetRow = getCategoryRow('Housing / Utilities / Internet');

  assert.ok(houseInternetRow, 'Missing the House Internet comparison row.');
  assert.ok(housingInternetRow, 'Missing the Housing Internet comparison row.');
  for (const amount of ['$65.00', '$780.00', '$0.00']) {
    assert.ok(houseInternetRow.includes(amount), `Missing House Internet amount: ${amount}`);
  }
  for (const amount of ['$0.00', '$80.00', '$960.00']) {
    assert.ok(housingInternetRow.includes(amount), `Missing Housing Internet amount: ${amount}`);
  }

  assert.deepEqual(getComparisonStates(houseInternetRow), [
    'comparison-value--derived',
    'comparison-value--equal',
    'comparison-value--lower',
    'comparison-value--lower',
    'comparison-value--lower',
    'comparison-value--lower',
  ]);
  assert.deepEqual(getComparisonStates(housingInternetRow), [
    'comparison-value--equal',
    'comparison-value--equal',
    'comparison-value--equal',
    'comparison-value--equal',
    'comparison-value--higher',
    'comparison-value--derived',
  ]);

  const tagLegend = html.split('<section class="tag-legend"')[1]?.split('</section>')[0];
  assert.ok(tagLegend, 'Missing the tag totals legend.');

  for (const tag of ['house', 'entertainment']) {
    assert.ok(tagLegend.includes(tag), `Missing dynamically rendered tag: ${tag}`);
  }

  for (const amount of [
    '$1,825.00', '$1,595.00', '$2,360.00', '$21,900.00', '$19,140.00', '$28,320.00',
    '$195.00', '$90.00', '$240.00', '$2,340.00', '$1,080.00', '$2,880.00',
  ]) {
    assert.ok(tagLegend.includes(amount), `Missing tag total: ${amount}`);
  }

  for (const color of ['#b42318', '#067647', '#000', '#667085']) {
    assert.ok(html.includes(color), `Missing comparison style color: ${color}`);
  }

  assert.doesNotMatch(html, /<script\b|astro-island|<button\b|<input\b/i);
});