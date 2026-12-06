import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const html = await readFile(new URL('./dist/index.html', import.meta.url), 'utf8');

test('showcase renders initial comparisons and accessible hydrated controls', () => {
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
  const housingInternetRow = getCategoryRow('Housing / Utilities / Internet');

  assert.ok(housingInternetRow, 'Missing the Housing Internet comparison row.');
  for (const amount of ['$65.00', '$780.00', '$0.00', '$80.00', '$960.00']) {
    assert.ok(housingInternetRow.includes(amount), `Missing Housing Internet amount: ${amount}`);
  }

  assert.deepEqual(getComparisonStates(housingInternetRow), [
    'comparison-value--derived',
    'comparison-value--equal',
    'comparison-value--lower',
    'comparison-value--lower',
    'comparison-value--higher',
    'comparison-value--derived',
  ]);

  const rentRow = getCategoryRow('Housing / Rent');
  assert.ok(rentRow, 'Missing the Housing Rent comparison row.');
  const rentControls = [...rentRow.matchAll(/aria-label="Enable Housing \/ Rent in ([^"]+)"/g)];
  assert.deepEqual(rentControls.map(([, budgetName]) => budgetName), [
    'Current home',
    'Lower monthly costs',
    'Move to a higher-cost area',
  ]);
  assert.equal((rentRow.match(/class="category-tag"/g) ?? []).length, 3);
  assert.equal((rentRow.match(/type="checkbox"/g) ?? []).length, 3);
  assert.equal((rentRow.match(/checked=""/g) ?? []).length, 3);

  const internetControlsRow = getCategoryRow('Housing / Utilities / Internet');
  assert.ok(internetControlsRow, 'Missing the Housing Internet category controls.');
  assert.equal((internetControlsRow.match(/type="checkbox"/g) ?? []).length, 2);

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

  assert.match(html, /<astro-island\b/i, 'React comparison should hydrate in the browser.');
  assert.match(html, /<script\b/i, 'Hydration bundle should be included.');
  assert.doesNotMatch(html, /<button\b/i, 'Showcase controls should remain checkboxes.');
});