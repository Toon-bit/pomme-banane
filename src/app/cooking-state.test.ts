import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Recipe } from './content.model';
import { checkboxKey, parseState, stepProgress } from './cooking-state.ts';

test('relit un état enregistré', () => {
  const saved = JSON.stringify({ samossa: { started: 1, checked: ['step-0-1'] } });
  assert.deepEqual(parseState(saved), { samossa: { started: 1, checked: ['step-0-1'] } });
});

test('ignore un état absent ou abîmé', () => {
  assert.deepEqual(parseState(null), {});
  assert.deepEqual(parseState('pas du JSON'), {});
  assert.deepEqual(parseState('[1, 2]'), {});
  assert.deepEqual(parseState('{"a": {"started": "hier"}, "b": {"started": 2, "checked": ["x", 3]}}'), {
    b: { started: 2, checked: ['x'] },
  });
});

test('compte les étapes cochées, sans les ingrédients', () => {
  const recipe = { steps: [{ items: ['a', 'b'] }, { items: ['c'] }] } as unknown as Recipe;
  const checked = [checkboxKey('step', 0, 1), checkboxKey('step', 1, 0), checkboxKey('ingredient', 0, 0)];
  assert.deepEqual(stepProgress(recipe, checked), { done: 2, total: 3 });
});
