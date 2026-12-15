import {
  BADGE_DEFINITIONS,
  LETTERS_DATA,
  LISTENING_SCENARIOS,
  RHYME_PAIRS,
  SENTENCE_PROMPTS,
  SPELLING_WORDS,
  VOCAB_ITEMS,
} from '../data/curriculum';
import {
  ChoiceOption,
  ChoiceQuestion,
  GameSettings,
  LetterItem,
  ProgressState,
  RoundQuestion,
  SentencePrompt,
  SentenceQuestion,
  SpellingQuestion,
  SpellingWord,
  StationId,
  VocabItem,
} from '../types/game';

export const QUESTIONS_PER_ROUND = 6;

export const DEFAULT_SETTINGS: GameSettings = {
  speechEnabled: true,
  sfxEnabled: true,
  accent: 'en-US',
  showHebrewCues: true,
  difficulty: 'easy',
  letterGroup: 'all',
  customLetters: ['A', 'B', 'C', 'D', 'M', 'P', 'S', 'T'],
  enabledCategories: ['animals', 'colors', 'school', 'numbers', 'actions'],
};

export const DEFAULT_PROGRESS: ProgressState = {
  totalStars: 0,
  starBalance: 0,
  studentName: '',
  stations: {
    letters: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    phonology: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    vocabulary: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    listening: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    spelling: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    sentences: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
    mix: { roundsCompleted: 0, bestStars: 0, totalStars: 0 },
  },
  masteredLetters: [],
  masteredWords: [],
  unlockedBadges: [],
  pet: {
    species: 'dragon',
    petName: 'Pip',
    ownedItems: ['bg-meadow'],
    equipped: {
      background: 'bg-meadow',
    },
    care: {
      happiness: 75,
      treatsGiven: 0,
      playCount: 0,
      lastFreeTreatDate: null,
      unlockedTricks: ['wave'],
    },
    room: {
      ownedItems: ['poster-abc', 'rug-leaf'],
      equipped: {
        poster: 'poster-abc',
        rug: 'rug-leaf',
      },
    },
  },
  dailyReward: {
    streak: 0,
    lastClaimDate: null,
    claimedCycleDays: [],
  },
  arcade: {
    tracedLetters: [],
    bestCombo: 0,
    bubblesPopped: 0,
    arcadeStars: 0,
    arcadeRoundsPlayed: 0,
    trainRoundsPlayed: 0,
    memoryRoundsPlayed: 0,
    rocketRoundsPlayed: 0,
    rocketWordsBlended: 0,
  },
  missions: {
    dateKey: '',
    roundsToday: 0,
    starsEarnedToday: 0,
    tracesToday: 0,
    bubblesPoppedToday: 0,
    trainSolvedToday: 0,
    memoryMatchedToday: 0,
    rocketSolvedToday: 0,
    chestClaimedToday: false,
  },
  themes: {
    unlockedThemeIds: ['meadow'],
    activeThemeId: 'meadow',
  },
  stories: {
    completedStoryIds: [],
    totalStoriesRead: 0,
  },
};

// Deterministic Mulberry32 PRNG when seed is provided
export function createRng(seed?: number): () => number {
  if (seed === undefined) {
    return () => Math.random();
  }
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getFilteredLetters(settings: GameSettings): LetterItem[] {
  if (settings.letterGroup === 'all') {
    return LETTERS_DATA;
  }
  if (settings.letterGroup === 'custom') {
    const picked = LETTERS_DATA.filter((item) =>
      settings.customLetters.includes(item.upper)
    );
    return picked.length >= 4 ? picked : LETTERS_DATA.slice(0, 8);
  }
  return LETTERS_DATA.filter((item) => item.group === settings.letterGroup);
}

export function getFilteredVocab(settings: GameSettings): VocabItem[] {
  const cats =
    settings.enabledCategories.length > 0
      ? settings.enabledCategories
      : ['animals', 'colors', 'school', 'numbers', 'actions'];
  const filtered = VOCAB_ITEMS.filter((item) => cats.includes(item.category));
  return filtered.length >= 4 ? filtered : VOCAB_ITEMS;
}

function optionCountForDifficulty(settings: GameSettings): number {
  return settings.difficulty === 'challenge' ? 6 : 4;
}

function buildLettersQuestion(
  target: LetterItem,
  pool: LetterItem[],
  variant: 'match-case' | 'hear-letter',
  optionCount: number,
  rng: () => number,
  index: number
): ChoiceQuestion {
  const distractors = shuffleArray(
    LETTERS_DATA.filter((l) => l.upper !== target.upper),
    rng
  ).slice(0, Math.max(3, optionCount - 1));

  // Prefer pool distractors when available for pedagogical contrast
  const poolDistractors = shuffleArray(
    pool.filter((l) => l.upper !== target.upper),
    rng
  );
  const chosenDistractors =
    poolDistractors.length >= optionCount - 1
      ? poolDistractors.slice(0, optionCount - 1)
      : distractors;

  if (variant === 'match-case') {
    const askUpperToLower = index % 2 === 0;
    const promptLetter = askUpperToLower ? target.upper : target.lower;
    const options: ChoiceOption[] = shuffleArray(
      [target, ...chosenDistractors].map((item) => ({
        id: item.upper,
        primaryText: askUpperToLower ? item.lower : item.upper,
        speakOnTap: item.upper,
      })),
      rng
    );

    return {
      kind: 'choice',
      id: `letters-case-${target.upper}-${index}`,
      sourceStation: 'letters',
      subtype: 'match-case',
      promptTitle: askUpperToLower
        ? `Find the small letter for "${target.upper}"`
        : `Find the big letter for "${target.lower}"`,
      hebrewCue: askUpperToLower
        ? `מצאו את האות הקטנה של ${target.upper}`
        : `מצאו את האות הגדולה של ${target.lower}`,
      speechText: `Find the matching letter for ${target.upper}`,
      slowSpeechText: target.upper,
      echoTarget: target.upper,
      speakPrompt: {
        targetLetter: target.upper,
        phoneme: target.phoneme,
        anchorWord: target.anchorWord,
        anchorVisualId: target.anchorVisualId,
        promptCue: `Say "${target.upper}" or "${target.anchorWord}"`,
        hebrewCue: `אמרו בקול "${target.upper}" או "${target.anchorWord}"`,
      },
      displayLetter: promptLetter,
      options,
      correctOptionId: target.upper,
      hintText: `${target.upper} and ${target.lower} go together — like "${target.anchorWord}"! (${target.hebrewHint})`,
      masteryToken: { type: 'letter', value: target.upper },
    };
  }

  // 'hear-letter'
  const options: ChoiceOption[] = shuffleArray(
    [target, ...chosenDistractors].map((item) => ({
      id: item.upper,
      primaryText: `${item.upper} ${item.lower}`,
      secondaryText: item.anchorWord,
      speakOnTap: item.upper,
    })),
    rng
  );

  return {
    kind: 'choice',
    id: `letters-hear-${target.upper}-${index}`,
    sourceStation: 'letters',
    subtype: 'hear-letter',
    promptTitle: 'Listen and pick the letter',
    hebrewCue: 'הקשיבו לצליל ובחרו את האות',
    speechText: target.upper,
    slowSpeechText: `${target.upper}, as in ${target.anchorWord}`,
    echoTarget: target.upper,
    speakPrompt: {
      targetLetter: target.upper,
      phoneme: target.phoneme,
      anchorWord: target.anchorWord,
      anchorVisualId: target.anchorVisualId,
      promptCue: `Say "${target.upper}" (${target.phoneme}) or "${target.anchorWord}"`,
      hebrewCue: `אמרו בקול את האות ${target.upper} או המילה "${target.anchorWord}"`,
    },
    options,
    correctOptionId: target.upper,
    hintText: `Listen for the sound ${target.phoneme} as in "${target.anchorWord}". ${target.hebrewHint}`,
    masteryToken: { type: 'letter', value: target.upper },
  };
}

function buildPhonologyQuestion(
  letterPool: LetterItem[],
  vocabPool: VocabItem[],
  optionCount: number,
  rng: () => number,
  index: number
): ChoiceQuestion {
  const useRhyme = index % 3 === 2;

  if (useRhyme) {
    const rhyme = RHYME_PAIRS[index % RHYME_PAIRS.length];
    const distractors = shuffleArray(
      VOCAB_ITEMS.filter(
        (v) => v.word !== rhyme.wordA && v.word !== rhyme.wordB && v.rhymeFamily !== `-${rhyme.wordA.slice(1)}`
      ),
      rng
    ).slice(0, Math.max(3, optionCount - 1));

    const targetOption: ChoiceOption = {
      id: rhyme.wordB,
      primaryText: rhyme.wordB,
      visualId: rhyme.visualB,
    };

    const options = shuffleArray(
      [
        targetOption,
        ...distractors.map((d) => ({
          id: d.word,
          primaryText: d.word,
          visualId: d.visualId,
        })),
      ],
      rng
    );

    return {
      kind: 'choice',
      id: `phonology-rhyme-${rhyme.wordA}-${index}`,
      sourceStation: 'phonology',
      subtype: 'rhyme-pair',
      promptTitle: `Which word rhymes with "${rhyme.wordA}"?`,
      hebrewCue: `איזו מילה מתחרזת עם ${rhyme.wordA}?`,
      speechText: `Which word rhymes with ${rhyme.wordA}?`,
      slowSpeechText: `${rhyme.wordA}... Listen for the ending sound.`,
      echoTarget: rhyme.wordA,
      speakPrompt: {
        anchorWord: rhyme.wordB,
        anchorVisualId: rhyme.visualB,
        extraAcceptedWords: [rhyme.wordA],
        promptCue: `Say the rhyme pair: "${rhyme.wordA}" and "${rhyme.wordB}"`,
        hebrewCue: `אמרו בקול את מילת החרוז "${rhyme.wordB}"`,
      },
      displayVisualId: rhyme.visualA,
      displayWord: rhyme.wordA,
      options,
      correctOptionId: rhyme.wordB,
      hintText: `"${rhyme.wordA}" and "${rhyme.wordB}" end with the same sound! (${rhyme.hebrewHint})`,
      masteryToken: { type: 'word', value: rhyme.wordB },
    };
  }

  // Initial sound match: hear/see the letter sound and pick the picture that starts with it
  const validCandidates = vocabPool.filter((v) =>
    letterPool.some((l) => l.upper === v.initialLetter)
  );
  const pool = validCandidates.length >= 2 ? validCandidates : VOCAB_ITEMS;
  const target = pool[Math.floor(rng() * pool.length)];
  const letterInfo =
    LETTERS_DATA.find((l) => l.upper === target.initialLetter) ?? LETTERS_DATA[0];

  const distractors = shuffleArray(
    VOCAB_ITEMS.filter((v) => v.initialLetter !== target.initialLetter),
    rng
  ).slice(0, Math.max(3, optionCount - 1));

  const options: ChoiceOption[] = shuffleArray(
    [target, ...distractors].map((v) => ({
      id: v.id,
      primaryText: v.word,
      visualId: v.visualId,
    })),
    rng
  );

  return {
    kind: 'choice',
    id: `phonology-initial-${target.id}-${index}`,
    sourceStation: 'phonology',
    subtype: 'initial-sound',
    promptTitle: `Which picture starts with the "${letterInfo.upper}" sound ${letterInfo.phoneme}?`,
    hebrewCue: `איזו תמונה מתחילה בצליל של האות ${letterInfo.upper}?`,
    speechText: `Which word starts with the ${letterInfo.upper} sound?`,
    slowSpeechText: `${letterInfo.upper}, as in ${letterInfo.anchorWord}`,
    echoTarget: target.word,
    speakPrompt: {
      targetLetter: letterInfo.upper,
      phoneme: letterInfo.phoneme,
      anchorWord: target.word,
      anchorVisualId: target.visualId,
      extraAcceptedWords: [letterInfo.anchorWord],
      promptCue: `Say "${letterInfo.upper}" (${letterInfo.phoneme}) or "${target.word}"`,
      hebrewCue: `אמרו בקול את הצליל ${letterInfo.upper} או את המילה "${target.word}"`,
    },
    displayLetter: `${letterInfo.upper} ${letterInfo.lower}`,
    options,
    correctOptionId: target.id,
    hintText: `Say "${target.word}" slowly — it starts with ${letterInfo.upper}! (${letterInfo.hebrewHint})`,
    masteryToken: { type: 'letter', value: letterInfo.upper },
  };
}

function buildVocabularyQuestion(
  target: VocabItem,
  vocabPool: VocabItem[],
  optionCount: number,
  rng: () => number,
  index: number
): ChoiceQuestion {
  const sameOrAll = vocabPool.filter((v) => v.id !== target.id);
  const distractors = shuffleArray(sameOrAll, rng).slice(
    0,
    Math.max(3, optionCount - 1)
  );
  const wordToPic = index % 2 === 0;

  if (wordToPic) {
    const options: ChoiceOption[] = shuffleArray(
      [target, ...distractors].map((v) => ({
        id: v.id,
        visualId: v.visualId,
        secondaryText: v.category === 'numbers' ? v.word : undefined,
      })),
      rng
    );

    return {
      kind: 'choice',
      id: `vocab-w2p-${target.id}-${index}`,
      sourceStation: 'vocabulary',
      subtype: 'vocab-word-to-pic',
      promptTitle: `Tap the picture for "${target.word}"`,
      hebrewCue: `לחצו על התמונה שמתאימה למילה ${target.word}`,
      speechText: target.word,
      slowSpeechText: target.word,
      echoTarget: target.word,
      displayWord: target.word,
      options,
      correctOptionId: target.id,
      hintText: `"${target.word}" means ${target.hebrewLabel}!`,
      masteryToken: { type: 'word', value: target.word },
    };
  }

  const options: ChoiceOption[] = shuffleArray(
    [target, ...distractors].map((v) => ({
      id: v.id,
      primaryText: v.word,
    })),
    rng
  );

  return {
    kind: 'choice',
    id: `vocab-p2w-${target.id}-${index}`,
    sourceStation: 'vocabulary',
    subtype: 'vocab-pic-to-word',
    promptTitle: 'What is this in English?',
    hebrewCue: 'איך אומרים את זה באנגלית?',
    speechText: target.word,
    slowSpeechText: target.word,
    echoTarget: target.word,
    displayVisualId: target.visualId,
    options,
    correctOptionId: target.id,
    hintText: `Starts with "${target.initialLetter}" — ${target.hebrewLabel}.`,
    masteryToken: { type: 'word', value: target.word },
  };
}

function buildListeningQuestion(
  scenarioIndex: number,
  optionCount: number,
  rng: () => number
): ChoiceQuestion {
  const scenario = LISTENING_SCENARIOS[scenarioIndex % LISTENING_SCENARIOS.length];
  let options: ChoiceOption[] = scenario.options.map((o) => ({
    id: o.id,
    visualId: o.visualId,
    colorHex: o.colorHex,
    size: o.size,
    secondaryText: o.label,
  }));

  if (optionCount > 4) {
    const extraVocab = shuffleArray(
      VOCAB_ITEMS.filter(
        (v) => !scenario.options.some((o) => o.visualId === v.visualId)
      ),
      rng
    ).slice(0, 2);
    options = [
      ...options,
      ...extraVocab.map((v) => ({
        id: `extra-${v.id}`,
        visualId: v.visualId,
        secondaryText: v.word,
      })),
    ];
  }

  return {
    kind: 'choice',
    id: `listen-${scenario.id}-${scenarioIndex}`,
    sourceStation: 'listening',
    subtype: 'listen-pick',
    promptTitle: 'Listen carefully and pick the right picture',
    hebrewCue: scenario.hebrewHint,
    speechText: scenario.promptText,
    slowSpeechText: scenario.promptText,
    options: shuffleArray(options, rng),
    correctOptionId: scenario.correctOptionId,
    hintText: `Listen again: "${scenario.promptText}" (${scenario.hebrewHint})`,
    masteryToken: { type: 'word', value: scenario.correctOptionId },
  };
}

function buildSpellingQuestion(
  item: SpellingWord,
  settings: GameSettings,
  rng: () => number,
  index: number
): SpellingQuestion {
  const letters = item.word.toLowerCase().split('');
  const prefilledIndices =
    settings.difficulty === 'easy'
      ? [0] // Scaffold first letter in Easy mode
      : [];

  const neededLetters = letters.filter((_, idx) => !prefilledIndices.includes(idx));
  const extraCount = settings.difficulty === 'challenge' ? 4 : 3;
  const bankLetters = shuffleArray(
    [...neededLetters, ...item.distractors.slice(0, extraCount)],
    rng
  );

  return {
    kind: 'spelling',
    id: `spell-${item.id}-${index}`,
    sourceStation: 'spelling',
    promptTitle: 'Listen and build the word',
    hebrewCue: `הרכיבו את המילה באנגלית: ${item.hebrewLabel}`,
    speechText: item.word,
    echoTarget: item.word,
    targetWord: item.word.toLowerCase(),
    visualId: item.visualId,
    prefilledIndices,
    letterBank: bankLetters,
    hintText: `Starts with "${letters[0].toUpperCase()}" and ends with "${letters[letters.length - 1].toUpperCase()}" (${item.hebrewLabel}).`,
    masteryToken: { type: 'word', value: item.word },
  };
}

function buildSentenceQuestion(
  item: SentencePrompt,
  settings: GameSettings,
  rng: () => number,
  index: number
): SentenceQuestion {
  const fullSentence = `${item.words.join(' ')}.`;
  const extraDistractors =
    settings.difficulty === 'challenge' ? item.distractors.slice(0, 1) : [];
  const wordBank = shuffleArray([...item.words, ...extraDistractors], rng);

  return {
    kind: 'sentence',
    id: `sent-${item.id}-${index}`,
    sourceStation: 'sentences',
    promptTitle: 'Put the words in order to make the sentence',
    hebrewCue: `סדרו את המילים למשפט באנגלית: ${item.hebrewTranslation}`,
    speechText: fullSentence,
    slowSpeechText: item.words.join(', '),
    echoTarget: item.words.join(' '),
    targetWords: [...item.words],
    wordBank,
    visualIds: item.visualIds,
    colorHex: item.colorHex,
    hintText: `Starts with "${item.words[0]}" and ends with "${item.words[item.words.length - 1]}" (${item.hebrewTranslation}).`,
    masteryToken: { type: 'word', value: item.masteryWord },
  };
}

export function generateRoundQuestions(
  station: StationId,
  settings: GameSettings,
  seed?: number
): RoundQuestion[] {
  const rng = createRng(seed);
  const optionCount = optionCountForDifficulty(settings);
  const letterPool = shuffleArray(getFilteredLetters(settings), rng);
  const vocabPool = shuffleArray(getFilteredVocab(settings), rng);
  const scenarioOrder = shuffleArray(
    LISTENING_SCENARIOS.map((_, i) => i),
    rng
  );
  const spellingPool = shuffleArray(
    SPELLING_WORDS.filter((w) =>
      settings.enabledCategories.includes(w.category)
    ),
    rng
  );
  const usableSpelling =
    spellingPool.length >= QUESTIONS_PER_ROUND ? spellingPool : shuffleArray(SPELLING_WORDS, rng);

  const questions: RoundQuestion[] = [];

  if (station === 'letters') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      const target = letterPool[i % letterPool.length];
      const variant = i % 2 === 0 ? 'match-case' : 'hear-letter';
      questions.push(
        buildLettersQuestion(target, letterPool, variant, optionCount, rng, i)
      );
    }
    return questions;
  }

  if (station === 'phonology') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      questions.push(
        buildPhonologyQuestion(letterPool, vocabPool, optionCount, rng, i)
      );
    }
    return questions;
  }

  if (station === 'vocabulary') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      const target = vocabPool[i % vocabPool.length];
      questions.push(
        buildVocabularyQuestion(target, vocabPool, optionCount, rng, i)
      );
    }
    return questions;
  }

  if (station === 'listening') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      questions.push(
        buildListeningQuestion(scenarioOrder[i % scenarioOrder.length], optionCount, rng)
      );
    }
    return questions;
  }

  if (station === 'spelling') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      const item = usableSpelling[i % usableSpelling.length];
      questions.push(buildSpellingQuestion(item, settings, rng, i));
    }
    return questions;
  }

  const sentencePool = shuffleArray(SENTENCE_PROMPTS, rng);
  if (station === 'sentences') {
    for (let i = 0; i < QUESTIONS_PER_ROUND; i++) {
      const item = sentencePool[i % sentencePool.length];
      questions.push(buildSentenceQuestion(item, settings, rng, i));
    }
    return questions;
  }

  // 'mix': balanced adventure across all stations!
  questions.push(
    buildLettersQuestion(letterPool[0], letterPool, 'match-case', optionCount, rng, 0),
    buildPhonologyQuestion(letterPool, vocabPool, optionCount, rng, 1),
    buildVocabularyQuestion(vocabPool[0], vocabPool, optionCount, rng, 2),
    buildListeningQuestion(scenarioOrder[0], optionCount, rng),
    buildSpellingQuestion(usableSpelling[0], settings, rng, 4),
    buildSentenceQuestion(sentencePool[0], settings, rng, 5)
  );
  return questions;
}

export function evaluateChoiceAnswer(
  question: ChoiceQuestion,
  selectedOptionId: string
): { isCorrect: boolean } {
  return { isCorrect: question.correctOptionId === selectedOptionId };
}

export function evaluateSpellingAttempt(
  targetWord: string,
  enteredLetters: (string | null)[]
): { isComplete: boolean; isCorrect: boolean; wrongIndices: number[] } {
  const targetChars = targetWord.toLowerCase().split('');
  const isComplete =
    enteredLetters.length === targetChars.length &&
    enteredLetters.every((ch) => typeof ch === 'string' && ch.length === 1);

  if (!isComplete) {
    return { isComplete: false, isCorrect: false, wrongIndices: [] };
  }

  const wrongIndices: number[] = [];
  targetChars.forEach((char, idx) => {
    if ((enteredLetters[idx] ?? '').toLowerCase() !== char) {
      wrongIndices.push(idx);
    }
  });

  return {
    isComplete: true,
    isCorrect: wrongIndices.length === 0,
    wrongIndices,
  };
}

export function evaluateSentenceAttempt(
  targetWords: string[],
  enteredWords: (string | null)[]
): { isComplete: boolean; isCorrect: boolean; wrongIndices: number[] } {
  const isComplete =
    enteredWords.length === targetWords.length &&
    enteredWords.every((w) => typeof w === 'string' && w.trim().length > 0);

  if (!isComplete) {
    return { isComplete: false, isCorrect: false, wrongIndices: [] };
  }

  const wrongIndices: number[] = [];
  targetWords.forEach((word, idx) => {
    if ((enteredWords[idx] ?? '').trim().toLowerCase() !== word.toLowerCase()) {
      wrongIndices.push(idx);
    }
  });

  return {
    isComplete: true,
    isCorrect: wrongIndices.length === 0,
    wrongIndices,
  };
}

export function calculateRoundStars(
  firstTryCount: number,
  totalQuestions: number
): number {
  if (totalQuestions <= 0) return 1;
  const ratio = firstTryCount / totalQuestions;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1; // Always encouraging — finishing earns at least 1 star!
}

export function computeUnlockedBadges(progress: ProgressState): string[] {
  const unlocked = new Set(progress.unlockedBadges);
  const totalRounds = Object.values(progress.stations).reduce(
    (sum, s) => sum + s.roundsCompleted,
    0
  );

  if (totalRounds >= 1) unlocked.add('first-flight');
  if (progress.stations.letters.bestStars >= 3) unlocked.add('letter-explorer');
  if (progress.stations.phonology.bestStars >= 2) unlocked.add('sound-detective');
  if (progress.masteredWords.length >= 8) unlocked.add('word-collector');
  if (progress.stations.spelling.roundsCompleted >= 1) unlocked.add('spelling-builder');
  if (progress.totalStars >= 15) unlocked.add('island-champion');
  if ((progress.arcade?.tracedLetters.length ?? 0) >= 5) {
    unlocked.add('letter-artist');
  }
  if ((progress.arcade?.bestCombo ?? 0) >= 5) {
    unlocked.add('bubble-champion');
  }
  if ((progress.arcade?.trainRoundsPlayed ?? 0) >= 1) {
    unlocked.add('train-conductor');
  }
  if ((progress.arcade?.memoryRoundsPlayed ?? 0) >= 1) {
    unlocked.add('memory-master');
  }
  if ((progress.arcade?.rocketRoundsPlayed ?? 0) >= 1) {
    unlocked.add('phonics-astronaut');
  }
  const customRoomCount = (progress.pet?.room?.ownedItems ?? []).filter(
    (id) => id !== 'poster-abc' && id !== 'rug-leaf'
  ).length;
  if (customRoomCount >= 2) {
    unlocked.add('room-designer');
  }
  if ((progress.stations.sentences?.roundsCompleted ?? 0) >= 1) {
    unlocked.add('sentence-builder');
  }

  return BADGE_DEFINITIONS.map((b) => b.id).filter((id) => unlocked.has(id));
}

export function applyRoundResultToProgress(
  prev: ProgressState,
  station: StationId,
  earnedStars: number,
  masteredTokens: { type: 'letter' | 'word'; value: string }[],
  bonusStars = 0
): { nextProgress: ProgressState; newlyUnlockedBadges: string[] } {
  const totalEarned = earnedStars + Math.max(0, bonusStars);
  const prevStation = prev.stations[station] ?? {
    roundsCompleted: 0,
    bestStars: 0,
    totalStars: 0,
  };
  const nextStation = {
    roundsCompleted: prevStation.roundsCompleted + 1,
    bestStars: Math.max(prevStation.bestStars, earnedStars),
    totalStars: prevStation.totalStars + totalEarned,
  };

  const lettersSet = new Set(prev.masteredLetters);
  const wordsSet = new Set(prev.masteredWords);
  for (const token of masteredTokens) {
    if (token.type === 'letter') {
      lettersSet.add(token.value);
    } else {
      wordsSet.add(token.value);
    }
  }

  const draft: ProgressState = {
    ...prev,
    totalStars: prev.totalStars + totalEarned,
    starBalance: prev.starBalance + totalEarned,
    studentName: prev.studentName,
    stations: {
      ...prev.stations,
      [station]: nextStation,
    },
    masteredLetters: Array.from(lettersSet),
    masteredWords: Array.from(wordsSet),
    unlockedBadges: prev.unlockedBadges,
    pet: prev.pet,
    dailyReward: prev.dailyReward,
    arcade: prev.arcade,
    missions: prev.missions,
    themes: prev.themes,
  };

  const allBadges = computeUnlockedBadges(draft);
  const newlyUnlockedBadges = allBadges.filter(
    (id) => !prev.unlockedBadges.includes(id)
  );

  return {
    nextProgress: {
      ...draft,
      unlockedBadges: allBadges,
    },
    newlyUnlockedBadges,
  };
}

export function applyArcadeResultToProgress(
  prev: ProgressState,
  payload: {
    earnedStars: number;
    tracedKeys?: string[];
    masteredLetters?: string[];
    masteredWords?: string[];
    bubblesPoppedDelta?: number;
    comboAchieved?: number;
    roundCompleted?: boolean;
    trainRoundsDelta?: number;
    memoryRoundsDelta?: number;
    rocketRoundsDelta?: number;
    rocketWordsDelta?: number;
  }
): { nextProgress: ProgressState; newlyUnlockedBadges: string[] } {
  const prevArcade = prev.arcade ?? DEFAULT_PROGRESS.arcade;
  const tracedSet = new Set(prevArcade.tracedLetters);
  for (const key of payload.tracedKeys ?? []) {
    tracedSet.add(key);
  }

  const masteredSet = new Set(prev.masteredLetters);
  for (const letter of payload.masteredLetters ?? []) {
    masteredSet.add(letter.toUpperCase());
  }

  const wordsSet = new Set(prev.masteredWords);
  for (const word of payload.masteredWords ?? []) {
    wordsSet.add(word.toLowerCase());
  }

  const starsToAdd = Math.max(0, payload.earnedStars);
  const nextArcade = {
    tracedLetters: Array.from(tracedSet),
    bestCombo: Math.max(prevArcade.bestCombo, payload.comboAchieved ?? 0),
    bubblesPopped: prevArcade.bubblesPopped + (payload.bubblesPoppedDelta ?? 0),
    arcadeStars: prevArcade.arcadeStars + starsToAdd,
    arcadeRoundsPlayed:
      prevArcade.arcadeRoundsPlayed + (payload.roundCompleted ? 1 : 0),
    trainRoundsPlayed:
      (prevArcade.trainRoundsPlayed ?? 0) + (payload.trainRoundsDelta ?? 0),
    memoryRoundsPlayed:
      (prevArcade.memoryRoundsPlayed ?? 0) + (payload.memoryRoundsDelta ?? 0),
    rocketRoundsPlayed:
      (prevArcade.rocketRoundsPlayed ?? 0) + (payload.rocketRoundsDelta ?? 0),
    rocketWordsBlended:
      (prevArcade.rocketWordsBlended ?? 0) + (payload.rocketWordsDelta ?? 0),
  };

  const draft: ProgressState = {
    ...prev,
    totalStars: prev.totalStars + starsToAdd,
    starBalance: prev.starBalance + starsToAdd,
    masteredLetters: Array.from(masteredSet),
    masteredWords: Array.from(wordsSet),
    arcade: nextArcade,
  };

  const allBadges = computeUnlockedBadges(draft);
  const newlyUnlockedBadges = allBadges.filter(
    (id) => !prev.unlockedBadges.includes(id)
  );

  return {
    nextProgress: {
      ...draft,
      unlockedBadges: allBadges,
    },
    newlyUnlockedBadges,
  };
}

export const CLASSROOM_MATCH_ROUNDS = 5;

export function generateClassroomRound(
  settings: GameSettings,
  seed?: number
): ChoiceQuestion[] {
  const rng = createRng(seed);
  const letterPool = shuffleArray(getFilteredLetters(settings), rng);
  const vocabPool = shuffleArray(getFilteredVocab(settings), rng);
  const scenarioOrder = shuffleArray(
    LISTENING_SCENARIOS.map((_, i) => i),
    rng
  );

  return [
    buildLettersQuestion(letterPool[0], letterPool, 'hear-letter', 4, rng, 0),
    buildVocabularyQuestion(vocabPool[0], vocabPool, 4, rng, 0),
    buildListeningQuestion(scenarioOrder[0], 4, rng),
    buildLettersQuestion(letterPool[1 % letterPool.length], letterPool, 'match-case', 4, rng, 2),
    buildVocabularyQuestion(vocabPool[1 % vocabPool.length], vocabPool, 4, rng, 2),
  ];
}
