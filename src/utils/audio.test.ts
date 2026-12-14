import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSpeechText } from './audio';

test('normalizeSpeechText speaks letter once without example word in singleLetterOnly mode', () => {
  assert.equal(normalizeSpeechText('D, as in dog', true), 'D');
  assert.equal(normalizeSpeechText('D, duh, dog', true), 'D');
  assert.equal(normalizeSpeechText('D. dog', true), 'D');
  assert.equal(normalizeSpeechText('D d', true), 'D');
  assert.equal(normalizeSpeechText('d', true), 'D');
  assert.equal(
    normalizeSpeechText('Find the matching letter for D. D, as in dog', true),
    'Find the matching letter for D'
  );
  assert.equal(
    normalizeSpeechText('Find the matching letter for D', true),
    'Find the matching letter for D'
  );
});

test('normalizeSpeechText keeps multi-word prompts intact outside singleLetterOnly mode', () => {
  assert.equal(normalizeSpeechText('Tap the blue ball', false), 'Tap the blue ball');
  assert.equal(normalizeSpeechText('D d', false), 'D');
});
