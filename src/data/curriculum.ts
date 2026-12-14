import {
  BadgeDefinition,
  LetterItem,
  ListeningScenario,
  SpellingWord,
  StationId,
  VocabCategory,
  VocabItem,
} from '../types/game';

export const STATION_META: Record<
  StationId,
  {
    id: StationId;
    title: string;
    hebrewCue: string;
    shortDesc: string;
    accentColor: string;
    surfaceBg: string;
  }
> = {
  letters: {
    id: 'letters',
    title: 'Letters & Sounds',
    hebrewCue: 'אותיות וצלילים',
    shortDesc: 'Match A–Z letters and hear their sounds',
    accentColor: '#0D9488',
    surfaceBg: '#CCFBF1',
  },
  phonology: {
    id: 'phonology',
    title: 'Sound Detective',
    hebrewCue: 'בלש הצלילים',
    shortDesc: 'Spot starting sounds and fun rhymes',
    accentColor: '#D97706',
    surfaceBg: '#FEF3C7',
  },
  vocabulary: {
    id: 'vocabulary',
    title: 'Word Match',
    hebrewCue: 'התאמת מילים',
    shortDesc: 'Animals, colors, numbers & school words',
    accentColor: '#0284C7',
    surfaceBg: '#E0F2FE',
  },
  listening: {
    id: 'listening',
    title: 'Listen & Pick',
    hebrewCue: 'הקשב ובחר',
    shortDesc: 'Hear English words and follow clues',
    accentColor: '#7C3AED',
    surfaceBg: '#EDE9FE',
  },
  spelling: {
    id: 'spelling',
    title: 'Word Builder',
    hebrewCue: 'בונה המילים',
    shortDesc: 'Build short words with letter tiles',
    accentColor: '#E11D48',
    surfaceBg: '#FFE4E6',
  },
  mix: {
    id: 'mix',
    title: 'Mix & Play',
    hebrewCue: 'מיקס הרפתקאות',
    shortDesc: 'A surprise mix from every island station',
    accentColor: '#059669',
    surfaceBg: '#D1FAE5',
  },
};

export const LETTERS_DATA: LetterItem[] = [
  { upper: 'A', lower: 'a', group: 'group1', phoneme: '/æ/', speechCue: 'A, as in apple', anchorWord: 'apple', anchorVisualId: 'apple', hebrewHint: 'צליל אַ כמו ב-apple' },
  { upper: 'B', lower: 'b', group: 'group1', phoneme: '/b/', speechCue: 'B, as in ball', anchorWord: 'ball', anchorVisualId: 'ball', hebrewHint: 'צליל בּ כמו ב-ball' },
  { upper: 'C', lower: 'c', group: 'group1', phoneme: '/k/', speechCue: 'C, as in cat', anchorWord: 'cat', anchorVisualId: 'cat', hebrewHint: 'צליל ק כמו ב-cat' },
  { upper: 'D', lower: 'd', group: 'group1', phoneme: '/d/', speechCue: 'D, as in dog', anchorWord: 'dog', anchorVisualId: 'dog', hebrewHint: 'צליל ד כמו ב-dog' },
  { upper: 'M', lower: 'm', group: 'group1', phoneme: '/m/', speechCue: 'M, as in map', anchorWord: 'map', anchorVisualId: 'map', hebrewHint: 'צליל מ כמו ב-map' },
  { upper: 'P', lower: 'p', group: 'group1', phoneme: '/p/', speechCue: 'P, as in pen', anchorWord: 'pen', anchorVisualId: 'pen', hebrewHint: 'צליל פּ דגושה כמו ב-pen' },
  { upper: 'S', lower: 's', group: 'group1', phoneme: '/s/', speechCue: 'S, as in sun', anchorWord: 'sun', anchorVisualId: 'sun', hebrewHint: 'צליל ס כמו ב-sun' },
  { upper: 'T', lower: 't', group: 'group1', phoneme: '/t/', speechCue: 'T, as in ten', anchorWord: 'ten', anchorVisualId: 'ten', hebrewHint: 'צליל ט כמו ב-ten' },

  { upper: 'E', lower: 'e', group: 'group2', phoneme: '/ɛ/', speechCue: 'E, as in egg', anchorWord: 'egg', anchorVisualId: 'egg', hebrewHint: 'צליל אֶ כמו ב-egg' },
  { upper: 'F', lower: 'f', group: 'group2', phoneme: '/f/', speechCue: 'F, as in fish', anchorWord: 'fish', anchorVisualId: 'fish', hebrewHint: 'צליל פֿ כמו ב-fish' },
  { upper: 'G', lower: 'g', group: 'group2', phoneme: '/g/', speechCue: 'G, as in green', anchorWord: 'green', anchorVisualId: 'green', hebrewHint: 'צליל ג כמו ב-green' },
  { upper: 'H', lower: 'h', group: 'group2', phoneme: '/h/', speechCue: 'H, as in hat', anchorWord: 'hat', anchorVisualId: 'hat', hebrewHint: 'צליל ה כמו ב-hat' },
  { upper: 'I', lower: 'i', group: 'group2', phoneme: '/ɪ/', speechCue: 'I, as in igloo', anchorWord: 'igloo', anchorVisualId: 'igloo', hebrewHint: 'צליל אִ כמו ב-igloo' },
  { upper: 'L', lower: 'l', group: 'group2', phoneme: '/l/', speechCue: 'L, as in lion', anchorWord: 'lion', anchorVisualId: 'lion', hebrewHint: 'צליל ל כמו ב-lion' },
  { upper: 'N', lower: 'n', group: 'group2', phoneme: '/n/', speechCue: 'N, as in net', anchorWord: 'net', anchorVisualId: 'net', hebrewHint: 'צליל נ כמו ב-net' },
  { upper: 'R', lower: 'r', group: 'group2', phoneme: '/r/', speechCue: 'R, as in red', anchorWord: 'red', anchorVisualId: 'red', hebrewHint: 'צליל ר רכה כמו ב-red' },

  { upper: 'J', lower: 'j', group: 'group3', phoneme: '/dʒ/', speechCue: 'J, as in jump', anchorWord: 'jump', anchorVisualId: 'jump', hebrewHint: "צליל ג' כמו ב-jump" },
  { upper: 'K', lower: 'k', group: 'group3', phoneme: '/k/', speechCue: 'K, as in kite', anchorWord: 'kite', anchorVisualId: 'kite', hebrewHint: 'צליל ק כמו ב-kite' },
  { upper: 'O', lower: 'o', group: 'group3', phoneme: '/ɒ/', speechCue: 'O, as in orange', anchorWord: 'orange', anchorVisualId: 'orange', hebrewHint: 'צליל אוֹ כמו ב-orange' },
  { upper: 'Q', lower: 'q', group: 'group3', phoneme: '/kw/', speechCue: 'Q, as in queen', anchorWord: 'queen', anchorVisualId: 'queen', hebrewHint: 'צליל קוו כמו ב-queen' },
  { upper: 'U', lower: 'u', group: 'group3', phoneme: '/ʌ/', speechCue: 'U, as in umbrella', anchorWord: 'umbrella', anchorVisualId: 'umbrella', hebrewHint: 'צליל אַ כמו ב-umbrella' },
  { upper: 'V', lower: 'v', group: 'group3', phoneme: '/v/', speechCue: 'V, as in van', anchorWord: 'van', anchorVisualId: 'van', hebrewHint: 'צליל וו רוטטת כמו ב-van' },
  { upper: 'W', lower: 'w', group: 'group3', phoneme: '/w/', speechCue: 'W, as in water', anchorWord: 'water', anchorVisualId: 'water', hebrewHint: 'צליל וו עגולה כמו ב-water' },
  { upper: 'X', lower: 'x', group: 'group3', phoneme: '/ks/', speechCue: 'X, as in box', anchorWord: 'box', anchorVisualId: 'box', hebrewHint: 'צליל קס כמו בסוף box' },
  { upper: 'Y', lower: 'y', group: 'group3', phoneme: '/j/', speechCue: 'Y, as in yellow', anchorWord: 'yellow', anchorVisualId: 'yellow', hebrewHint: 'צליל י כמו ב-yellow' },
  { upper: 'Z', lower: 'z', group: 'group3', phoneme: '/z/', speechCue: 'Z, as in zebra', anchorWord: 'zebra', anchorVisualId: 'zebra', hebrewHint: 'צליל ז כמו ב-zebra' },
];

export const VOCAB_CATEGORIES_META: Record<VocabCategory, { label: string; hebrew: string }> = {
  animals: { label: 'Animals', hebrew: 'חיות' },
  colors: { label: 'Colors', hebrew: 'צבעים' },
  school: { label: 'School & Home', hebrew: 'בית ספר ובית' },
  numbers: { label: 'Numbers', hebrew: 'מספרים' },
  actions: { label: 'Actions', hebrew: 'פעולות' },
};

export const VOCAB_ITEMS: VocabItem[] = [
  // Animals
  { id: 'cat', word: 'cat', category: 'animals', hebrewLabel: 'חתול', initialLetter: 'C', rhymeFamily: '-at', visualId: 'cat' },
  { id: 'dog', word: 'dog', category: 'animals', hebrewLabel: 'כלב', initialLetter: 'D', rhymeFamily: '-og', visualId: 'dog' },
  { id: 'fish', word: 'fish', category: 'animals', hebrewLabel: 'דג', initialLetter: 'F', rhymeFamily: '-ish', visualId: 'fish' },
  { id: 'bird', word: 'bird', category: 'animals', hebrewLabel: 'ציפור', initialLetter: 'B', rhymeFamily: '-ird', visualId: 'bird' },
  { id: 'frog', word: 'frog', category: 'animals', hebrewLabel: 'צפרדע', initialLetter: 'F', rhymeFamily: '-og', visualId: 'frog' },
  { id: 'duck', word: 'duck', category: 'animals', hebrewLabel: 'ברווז', initialLetter: 'D', rhymeFamily: '-uck', visualId: 'duck' },
  { id: 'lion', word: 'lion', category: 'animals', hebrewLabel: 'אריה', initialLetter: 'L', rhymeFamily: '-ion', visualId: 'lion' },
  { id: 'cow', word: 'cow', category: 'animals', hebrewLabel: 'פרה', initialLetter: 'C', rhymeFamily: '-ow', visualId: 'cow' },

  // Colors
  { id: 'red', word: 'red', category: 'colors', hebrewLabel: 'אדום', initialLetter: 'R', rhymeFamily: '-ed', visualId: 'red' },
  { id: 'blue', word: 'blue', category: 'colors', hebrewLabel: 'כחול', initialLetter: 'B', rhymeFamily: '-ue', visualId: 'blue' },
  { id: 'green', word: 'green', category: 'colors', hebrewLabel: 'ירוק', initialLetter: 'G', rhymeFamily: '-een', visualId: 'green' },
  { id: 'yellow', word: 'yellow', category: 'colors', hebrewLabel: 'צהוב', initialLetter: 'Y', rhymeFamily: '-ow', visualId: 'yellow' },
  { id: 'pink', word: 'pink', category: 'colors', hebrewLabel: 'ורוד', initialLetter: 'P', rhymeFamily: '-ink', visualId: 'pink' },
  { id: 'orange', word: 'orange', category: 'colors', hebrewLabel: 'כתום', initialLetter: 'O', rhymeFamily: '-ange', visualId: 'orange' },
  { id: 'black', word: 'black', category: 'colors', hebrewLabel: 'שחור', initialLetter: 'B', rhymeFamily: '-ack', visualId: 'black' },
  { id: 'white', word: 'white', category: 'colors', hebrewLabel: 'לבן', initialLetter: 'W', rhymeFamily: '-ite', visualId: 'white' },

  // School & Home
  { id: 'pen', word: 'pen', category: 'school', hebrewLabel: 'עט', initialLetter: 'P', rhymeFamily: '-en', visualId: 'pen' },
  { id: 'book', word: 'book', category: 'school', hebrewLabel: 'ספר', initialLetter: 'B', rhymeFamily: '-ook', visualId: 'book' },
  { id: 'bag', word: 'bag', category: 'school', hebrewLabel: 'תיק', initialLetter: 'B', rhymeFamily: '-ag', visualId: 'bag' },
  { id: 'desk', word: 'desk', category: 'school', hebrewLabel: 'שולחן', initialLetter: 'D', rhymeFamily: '-esk', visualId: 'desk' },
  { id: 'hat', word: 'hat', category: 'school', hebrewLabel: 'כובע', initialLetter: 'H', rhymeFamily: '-at', visualId: 'hat' },
  { id: 'map', word: 'map', category: 'school', hebrewLabel: 'מפה', initialLetter: 'M', rhymeFamily: '-ap', visualId: 'map' },
  { id: 'box', word: 'box', category: 'school', hebrewLabel: 'קופסה', initialLetter: 'B', rhymeFamily: '-ox', visualId: 'box' },
  { id: 'bed', word: 'bed', category: 'school', hebrewLabel: 'מיטה', initialLetter: 'B', rhymeFamily: '-ed', visualId: 'bed' },

  // Numbers
  { id: 'one', word: 'one', category: 'numbers', hebrewLabel: 'אחת', initialLetter: 'O', rhymeFamily: '-un', visualId: 'one' },
  { id: 'two', word: 'two', category: 'numbers', hebrewLabel: 'שתיים', initialLetter: 'T', rhymeFamily: '-ue', visualId: 'two' },
  { id: 'three', word: 'three', category: 'numbers', hebrewLabel: 'שלוש', initialLetter: 'T', rhymeFamily: '-ee', visualId: 'three' },
  { id: 'four', word: 'four', category: 'numbers', hebrewLabel: 'ארבע', initialLetter: 'F', rhymeFamily: '-or', visualId: 'four' },
  { id: 'five', word: 'five', category: 'numbers', hebrewLabel: 'חמש', initialLetter: 'F', rhymeFamily: '-ive', visualId: 'five' },
  { id: 'six', word: 'six', category: 'numbers', hebrewLabel: 'שש', initialLetter: 'S', rhymeFamily: '-ix', visualId: 'six' },
  { id: 'seven', word: 'seven', category: 'numbers', hebrewLabel: 'שבע', initialLetter: 'S', rhymeFamily: '-en', visualId: 'seven' },
  { id: 'ten', word: 'ten', category: 'numbers', hebrewLabel: 'עשר', initialLetter: 'T', rhymeFamily: '-en', visualId: 'ten' },

  // Actions
  { id: 'run', word: 'run', category: 'actions', hebrewLabel: 'לרוץ', initialLetter: 'R', rhymeFamily: '-un', visualId: 'run' },
  { id: 'jump', word: 'jump', category: 'actions', hebrewLabel: 'לקפוץ', initialLetter: 'J', rhymeFamily: '-ump', visualId: 'jump' },
  { id: 'sit', word: 'sit', category: 'actions', hebrewLabel: 'לשבת', initialLetter: 'S', rhymeFamily: '-it', visualId: 'sit' },
  { id: 'clap', word: 'clap', category: 'actions', hebrewLabel: 'למחוא כפיים', initialLetter: 'C', rhymeFamily: '-ap', visualId: 'clap' },
  { id: 'swim', word: 'swim', category: 'actions', hebrewLabel: 'לשחות', initialLetter: 'S', rhymeFamily: '-im', visualId: 'swim' },
  { id: 'read', word: 'read', category: 'actions', hebrewLabel: 'לקרוא', initialLetter: 'R', rhymeFamily: '-ead', visualId: 'read' },
  { id: 'sing', word: 'sing', category: 'actions', hebrewLabel: 'לשיר', initialLetter: 'S', rhymeFamily: '-ing', visualId: 'sing' },
  { id: 'hop', word: 'hop', category: 'actions', hebrewLabel: 'לנתר', initialLetter: 'H', rhymeFamily: '-op', visualId: 'hop' },
];

export const RHYME_PAIRS: { wordA: string; wordB: string; visualA: string; visualB: string; hebrewHint: string }[] = [
  { wordA: 'cat', wordB: 'hat', visualA: 'cat', visualB: 'hat', hebrewHint: 'מתחרזים בצליל at-' },
  { wordA: 'dog', wordB: 'frog', visualA: 'dog', visualB: 'frog', hebrewHint: 'מתחרזים בצליל og-' },
  { wordA: 'pen', wordB: 'ten', visualA: 'pen', visualB: 'ten', hebrewHint: 'מתחרזים בצליל en-' },
  { wordA: 'sun', wordB: 'run', visualA: 'sun', visualB: 'run', hebrewHint: 'מתחרזים בצליל un-' },
  { wordA: 'red', wordB: 'bed', visualA: 'red', visualB: 'bed', hebrewHint: 'מתחרזים בצליל ed-' },
  { wordA: 'map', wordB: 'clap', visualA: 'map', visualB: 'clap', hebrewHint: 'מתחרזים בצליל ap-' },
];

export const LISTENING_SCENARIOS: ListeningScenario[] = [
  {
    id: 'blue-ball',
    promptText: 'Tap the blue ball',
    hebrewHint: 'לחצו על הכדור הכחול',
    correctOptionId: 'blue-ball',
    options: [
      { id: 'blue-ball', label: 'blue ball', visualId: 'ball', colorHex: '#2563EB' },
      { id: 'red-ball', label: 'red ball', visualId: 'ball', colorHex: '#DC2626' },
      { id: 'yellow-ball', label: 'yellow ball', visualId: 'ball', colorHex: '#EAB308' },
      { id: 'green-ball', label: 'green ball', visualId: 'ball', colorHex: '#16A34A' },
    ],
  },
  {
    id: 'big-cat',
    promptText: 'Find the big cat',
    hebrewHint: 'מצאו את החתול הגדול',
    correctOptionId: 'big-cat',
    options: [
      { id: 'big-cat', label: 'big cat', visualId: 'cat', size: 'big' },
      { id: 'small-cat', label: 'small cat', visualId: 'cat', size: 'small' },
      { id: 'big-dog', label: 'big dog', visualId: 'dog', size: 'big' },
      { id: 'small-dog', label: 'small dog', visualId: 'dog', size: 'small' },
    ],
  },
  {
    id: 'red-book',
    promptText: 'Tap the red book',
    hebrewHint: 'לחצו על הספר האדום',
    correctOptionId: 'red-book',
    options: [
      { id: 'red-book', label: 'red book', visualId: 'book', colorHex: '#DC2626' },
      { id: 'blue-book', label: 'blue book', visualId: 'book', colorHex: '#2563EB' },
      { id: 'red-pen', label: 'red pen', visualId: 'pen', colorHex: '#DC2626' },
      { id: 'green-bag', label: 'green bag', visualId: 'bag', colorHex: '#16A34A' },
    ],
  },
  {
    id: 'green-frog',
    promptText: 'Find the green frog',
    hebrewHint: 'מצאו את הצפרדע הירוקה',
    correctOptionId: 'green-frog',
    options: [
      { id: 'green-frog', label: 'green frog', visualId: 'frog', colorHex: '#16A34A' },
      { id: 'yellow-duck', label: 'yellow duck', visualId: 'duck', colorHex: '#EAB308' },
      { id: 'blue-fish', label: 'blue fish', visualId: 'fish', colorHex: '#2563EB' },
      { id: 'pink-hat', label: 'pink hat', visualId: 'hat', colorHex: '#EC4899' },
    ],
  },
  {
    id: 'small-fish',
    promptText: 'Tap the small fish',
    hebrewHint: 'לחצו על הדג הקטן',
    correctOptionId: 'small-fish',
    options: [
      { id: 'small-fish', label: 'small fish', visualId: 'fish', size: 'small' },
      { id: 'big-fish', label: 'big fish', visualId: 'fish', size: 'big' },
      { id: 'small-bird', label: 'small bird', visualId: 'bird', size: 'small' },
      { id: 'big-lion', label: 'big lion', visualId: 'lion', size: 'big' },
    ],
  },
  {
    id: 'pen-minimal',
    promptText: 'Which word did you hear? Pen!',
    hebrewHint: 'איזו מילה שמעתם? עט (Pen)',
    correctOptionId: 'pen',
    options: [
      { id: 'pen', label: 'pen', visualId: 'pen' },
      { id: 'ten', label: 'ten', visualId: 'ten' },
      { id: 'bag', label: 'bag', visualId: 'bag' },
      { id: 'hat', label: 'hat', visualId: 'hat' },
    ],
  },
  {
    id: 'jump-action',
    promptText: 'Tap the kid who can jump',
    hebrewHint: 'לחצו על הפעולה לקפוץ (jump)',
    correctOptionId: 'jump',
    options: [
      { id: 'jump', label: 'jump', visualId: 'jump' },
      { id: 'sit', label: 'sit', visualId: 'sit' },
      { id: 'swim', label: 'swim', visualId: 'swim' },
      { id: 'read', label: 'read', visualId: 'read' },
    ],
  },
  {
    id: 'five-stars',
    promptText: 'Tap number five',
    hebrewHint: 'לחצו על המספר חמש (five)',
    correctOptionId: 'five',
    options: [
      { id: 'five', label: 'five', visualId: 'five' },
      { id: 'four', label: 'four', visualId: 'four' },
      { id: 'two', label: 'two', visualId: 'two' },
      { id: 'six', label: 'six', visualId: 'six' },
    ],
  },
];

export const SPELLING_WORDS: SpellingWord[] = [
  { id: 'cat', word: 'cat', category: 'animals', hebrewLabel: 'חתול', visualId: 'cat', distractors: ['b', 'm', 'o'] },
  { id: 'dog', word: 'dog', category: 'animals', hebrewLabel: 'כלב', visualId: 'dog', distractors: ['b', 'a', 't'] },
  { id: 'sun', word: 'sun', category: 'colors', hebrewLabel: 'שמש', visualId: 'sun', distractors: ['m', 'a', 'p'] },
  { id: 'pen', word: 'pen', category: 'school', hebrewLabel: 'עט', visualId: 'pen', distractors: ['t', 'a', 'b'] },
  { id: 'bag', word: 'bag', category: 'school', hebrewLabel: 'תיק', visualId: 'bag', distractors: ['p', 'o', 'd'] },
  { id: 'hat', word: 'hat', category: 'school', hebrewLabel: 'כובע', visualId: 'hat', distractors: ['c', 'e', 'm'] },
  { id: 'map', word: 'map', category: 'school', hebrewLabel: 'מפה', visualId: 'map', distractors: ['n', 'o', 't'] },
  { id: 'sit', word: 'sit', category: 'actions', hebrewLabel: 'לשבת', visualId: 'sit', distractors: ['f', 'a', 'n'] },
  { id: 'red', word: 'red', category: 'colors', hebrewLabel: 'אדום', visualId: 'red', distractors: ['b', 'a', 't'] },
  { id: 'six', word: 'six', category: 'numbers', hebrewLabel: 'שש', visualId: 'six', distractors: ['t', 'e', 'n'] },
  { id: 'ten', word: 'ten', category: 'numbers', hebrewLabel: 'עשר', visualId: 'ten', distractors: ['p', 'a', 'd'] },
  { id: 'box', word: 'box', category: 'school', hebrewLabel: 'קופסה', visualId: 'box', distractors: ['f', 'a', 's'] },
  { id: 'hop', word: 'hop', category: 'actions', hebrewLabel: 'לנתר', visualId: 'hop', distractors: ['t', 'a', 'm'] },
  { id: 'run', word: 'run', category: 'actions', hebrewLabel: 'לרוץ', visualId: 'run', distractors: ['s', 'a', 'p'] },
  { id: 'frog', word: 'frog', category: 'animals', hebrewLabel: 'צפרדע', visualId: 'frog', distractors: ['d', 'a', 't'] },
  { id: 'fish', word: 'fish', category: 'animals', hebrewLabel: 'דג', visualId: 'fish', distractors: ['d', 'a', 'p'] },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-flight',
    title: 'First Flight',
    hebrewTitle: 'הטיסה הראשונה',
    description: 'Finish your first island round',
    icon: 'owl',
  },
  {
    id: 'letter-explorer',
    title: 'Letter Explorer',
    hebrewTitle: 'חוקר האותיות',
    description: 'Earn 3 stars in Letters & Sounds',
    icon: 'star',
  },
  {
    id: 'sound-detective',
    title: 'Sound Detective',
    hebrewTitle: 'בלש הצלילים',
    description: 'Complete Sound Detective with 2+ stars',
    icon: 'ear',
  },
  {
    id: 'word-collector',
    title: 'Word Collector',
    hebrewTitle: 'אספן המילים',
    description: 'Master 8 English words',
    icon: 'book',
  },
  {
    id: 'spelling-builder',
    title: 'Word Builder',
    hebrewTitle: 'בנאי המילים',
    description: 'Build words in Word Builder',
    icon: 'pencil',
  },
  {
    id: 'island-champion',
    title: 'Island Champion',
    hebrewTitle: 'אלוף האי',
    description: 'Collect 15 total stars across the island',
    icon: 'crown',
  },
  {
    id: 'letter-artist',
    title: 'Letter Artist',
    hebrewTitle: 'אמן האותיות',
    description: 'Trace 5 letters in ABC Arcade',
    icon: 'pencil',
  },
  {
    id: 'bubble-champion',
    title: 'Bubble Champion',
    hebrewTitle: 'אלוף הבועות',
    description: 'Reach a 5x streak in Bubble Pop',
    icon: 'star',
  },
  {
    id: 'train-conductor',
    title: 'Train Conductor',
    hebrewTitle: 'נהג רכבת האותיות',
    description: 'Complete an ABC Order Train adventure',
    icon: 'star',
  },
  {
    id: 'memory-master',
    title: 'Memory Master',
    hebrewTitle: 'אלוף הזיכרון',
    description: 'Match every pair in Memory Flip',
    icon: 'book',
  },
  {
    id: 'story-explorer',
    title: 'Story Explorer',
    hebrewTitle: 'חוקר הסיפורים',
    description: 'Read a picture storybook and finish its quiz',
    icon: 'book',
  },
  {
    id: 'pet-caretaker',
    title: 'Pet Bestie',
    hebrewTitle: 'חבר טוב לחיה',
    description: 'Care for your pet with treats and unlock a trick',
    icon: 'star',
  },
  {
    id: 'phonics-astronaut',
    title: 'Phonics Astronaut',
    hebrewTitle: 'אסטרונאוט הצלילים',
    description: 'Blend and launch a word rocket in Phonics Rocket',
    icon: 'star',
  },
  {
    id: 'room-designer',
    title: 'Room Designer',
    hebrewTitle: 'מעצב החדר',
    description: 'Unlock 2 new decorations for your Treehouse Room',
    icon: 'crown',
  },
];
