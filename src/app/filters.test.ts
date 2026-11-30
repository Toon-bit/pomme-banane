import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Post } from './content.model';
import { filterPosts, type Filters } from './filters.ts';

function post(title: string, categories: string[], prepMinutes: number | null, cookMinutes: number | null): Post {
  return { title, categories, recipe: { prepMinutes, cookMinutes } } as unknown as Post;
}

const posts = [
  post('Salade', ['entrees', 'sans-gluten'], 15, null),
  post('Gratin', ['plats', 'sans-gluten'], 20, 40),
  post('Gâteau', ['desserts'], 10, 20),
  post('Temps inconnu', ['desserts'], null, 10),
];
const titles = (filters: Partial<Filters>) =>
  filterPosts(posts, { category: '', glutenFree: false, maxMinutes: 0, ...filters }).map((p) => p.title);

test('affiche tout sans filtre', () => {
  assert.equal(titles({}).length, 4);
});

test('filtre par catégorie et sans gluten', () => {
  assert.deepEqual(titles({ category: 'desserts' }), ['Gâteau', 'Temps inconnu']);
  assert.deepEqual(titles({ glutenFree: true }), ['Salade', 'Gratin']);
});

test('additionne la préparation et la cuisson, limite comprise', () => {
  assert.deepEqual(titles({ maxMinutes: 30 }), ['Salade', 'Gâteau']);
  assert.deepEqual(titles({ maxMinutes: 15 }), ['Salade']);
});

test('combine les filtres', () => {
  assert.deepEqual(titles({ category: 'plats', glutenFree: true, maxMinutes: 60 }), ['Gratin']);
  assert.deepEqual(titles({ category: 'plats', maxMinutes: 30 }), []);
});
