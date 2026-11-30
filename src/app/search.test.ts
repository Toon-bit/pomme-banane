import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Post } from './content.model';
import { searchPosts } from './search.ts';

function post(title: string, tags: string[] = [], ingredients: string[] = []): Post {
  return { title, tags, recipe: { ingredients: [{ name: '', items: ingredients }] } } as unknown as Post;
}

const posts = [
  post('Samossa', ['asiatique'], ['3 carottes', '1 c. à soupe miso']),
  post('Carrot cake', ['classique'], ['200 g carottes', '100 g noix']),
  post('Velouté au miso', [], ['1 potimarron']),
  post('Remplacer les œufs'),
];
const titles = (query: string) => searchPosts(posts, query).map((p) => p.title);

test('ignore les accents, les majuscules et le œ', () => {
  assert.deepEqual(titles('VELOUTE'), ['Velouté au miso']);
  assert.deepEqual(titles('oeufs'), ['Remplacer les œufs']);
});

test('cherche aussi dans les tags et les ingrédients', () => {
  assert.deepEqual(titles('asiatique'), ['Samossa']);
  assert.deepEqual(titles('noix'), ['Carrot cake']);
});

test('affiche d’abord les titres correspondants', () => {
  assert.deepEqual(titles('miso'), ['Velouté au miso', 'Samossa']);
});

test('demande que tous les mots soient présents', () => {
  assert.deepEqual(titles('carottes miso'), ['Samossa']);
});

test('ne renvoie rien pour une recherche vide', () => {
  assert.deepEqual(titles('   '), []);
});
