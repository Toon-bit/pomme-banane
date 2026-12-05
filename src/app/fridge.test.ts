import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Post } from './content.model';
import { matchRecipes } from './fridge.ts';

function recipe(title: string, ingredients: string[]): Post {
  return { title, recipe: { ingredients: [{ name: '', items: ingredients }] } } as unknown as Post;
}

const recipes = [
  recipe('Houmous', ['250 g pois chiches cuits', '1 citron', '2 c. à soupe tahin']),
  recipe('Curry', ['450 g pois chiche', '1 patate douce', '400 g coulis de tomates']),
  recipe('Carrot cake', ['3 carottes râpées', '200 g farine']),
];
const titles = (terms: string[]) => matchRecipes(recipes, terms).map((m) => `${m.post.title} ${m.found.length}`);

test('trouve les singuliers, les pluriels et les accents', () => {
  assert.deepEqual(titles(['carotte']), ['Carrot cake 1']);
  assert.deepEqual(titles(['Tomate']), ['Curry 1']);
  assert.deepEqual(titles(['pois chiches']), ['Houmous 1', 'Curry 1']);
});

test('place d’abord les recettes qui ont le plus d’ingrédients demandés', () => {
  assert.deepEqual(titles(['citron', 'pois chiche']), ['Houmous 2', 'Curry 1']);
});

test('indique ce qui manque', () => {
  const curry = matchRecipes(recipes, ['patate douce', 'citron']).find((m) => m.post.title === 'Curry')!;
  assert.deepEqual([curry.post.title, curry.found, curry.missing], ['Curry', ['patate douce'], ['citron']]);
});

test('ne garde pas les recettes sans aucun ingrédient demandé', () => {
  assert.deepEqual(titles(['chocolat']), []);
  assert.deepEqual(titles([]), []);
});

test('demande tous les mots d’un ingrédient dans la même ligne', () => {
  assert.deepEqual(titles(['patate citron']), []);
});
