import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, generateRoundQuestions } from './engine';
import { evaluatePhonicsSpeech } from './phonicsSpeech';

test('evaluatePhonicsSpeech matches direct letters, phonetic homophones, and anchor words', () => {
  const bTarget = {
    targetLetter: 'B',
    phoneme: '/b/',
    anchorWord: 'ball',
    promptCue: 'Say "B" or "ball"',
    hebrewCue: 'אמרו "B" או "ball"',
  };

  assert.equal(evaluatePhonicsSpeech(['B'], bTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['bee'], bTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['Ball!'], bTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['the word is ball'], bTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['elephant'], bTarget).matched, false);
  assert.equal(evaluatePhonicsSpeech(['   '], bTarget).matched, false);

  const wTarget = {
    targetLetter: 'W',
    phoneme: '/w/',
    anchorWord: 'water',
    promptCue: 'Say "W" or "water"',
    hebrewCue: 'אמרו "W" או "water"',
  };
  assert.equal(evaluatePhonicsSpeech(['double u'], wTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['letter double you'], wTarget).matched, true);

  const zTarget = {
    targetLetter: 'Z',
    phoneme: '/z/',
    anchorWord: 'zebra',
    promptCue: 'Say "Z" or "zebra"',
    hebrewCue: 'אמרו "Z" או "zebra"',
  };
  assert.equal(evaluatePhonicsSpeech(['zed'], zTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['zee'], zTarget).matched, true);
});

test('evaluatePhonicsSpeech supports rhyme extraAcceptedWords in phonology prompts', () => {
  const rhymeTarget = {
    anchorWord: 'hat',
    extraAcceptedWords: ['cat', 'bat'],
    promptCue: 'Say "hat" or "cat"',
    hebrewCue: 'אמרו "hat" או "cat"',
  };

  assert.equal(evaluatePhonicsSpeech(['cat'], rhymeTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['hat'], rhymeTarget).matched, true);
  assert.equal(evaluatePhonicsSpeech(['dog'], rhymeTarget).matched, false);
});

test('letters and phonology rounds attach speakPrompt metadata to every question', () => {
  for (const station of ['letters', 'phonology'] as const) {
    const round = generateRoundQuestions(station, DEFAULT_SETTINGS, 42);
    assert.equal(round.length, 6);
    for (const q of round) {
      assert.equal(q.kind, 'choice');
      assert.ok(q.speakPrompt, `Missing speakPrompt on ${station} question ${q.id}`);
      assert.ok(q.speakPrompt.anchorWord.length > 0);
      assert.ok(q.speakPrompt.promptCue.length > 0);
      assert.ok(q.speakPrompt.hebrewCue.length > 0);
    }
  }
});
