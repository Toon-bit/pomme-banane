import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDurations, formatDuration } from './durations.ts';

const seconds = (html: string) => findDurations(html).map((d) => d.seconds);

test('trouve les minutes, les heures et les secondes', () => {
  assert.deepEqual(seconds('Cuire <strong>25 min</strong> au four.'), [1500]);
  assert.deepEqual(seconds('Laisser reposer 2 heures.'), [7200]);
  assert.deepEqual(seconds('Mixer 30 secondes.'), [30]);
  assert.deepEqual(seconds('Cuire 10 minutes puis 1 h.'), [600, 3600]);
});

test('comprend 1h30 et les décimales', () => {
  assert.deepEqual(seconds('Mijoter 1h30.'), [5400]);
  assert.deepEqual(seconds('Mijoter 1 h 30 à feu doux.'), [5400]);
  assert.deepEqual(seconds('Compter 1,5 h.'), [5400]);
});

test('prend la durée la plus courte d’un intervalle', () => {
  assert.deepEqual(seconds('Cuire 5 à 10 min.'), [300]);
  assert.deepEqual(seconds('Cuire 20-25 minutes.'), [1200]);
});

test('ignore ce qui n’est pas une durée', () => {
  assert.deepEqual(seconds('Préchauffer le four à 180°C. Ajouter 2 c. à soupe de miso et 3 carottes.'), []);
  assert.deepEqual(seconds('Ajouter 200 ml de lait et 5 g de sel.'), []);
  assert.deepEqual(seconds('Couper en 4 morceaux.'), []);
});

test('ne garde pas deux fois la même durée', () => {
  assert.deepEqual(seconds('Cuire 10 min, retourner, puis encore 10 min.'), [600]);
});

test('affiche les durées simplement', () => {
  assert.equal(formatDuration(1500), '25 min');
  assert.equal(formatDuration(5400), '1 h 30');
  assert.equal(formatDuration(7200), '2 h');
  assert.equal(formatDuration(45), '45 s');
});
