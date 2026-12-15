export interface PhonicsSpeechTarget {
  targetLetter?: string;
  phoneme?: string;
  anchorWord: string;
  anchorVisualId?: string;
  extraAcceptedWords?: string[];
  promptCue: string;
  hebrewCue: string;
}

export interface SpeechMatchResult {
  matched: boolean;
  matchedAs: 'letter' | 'sound' | 'word' | null;
  heardText: string;
}

// Common English speech-to-text transcriptions for single letters & phonic sounds
export const LETTER_SPOKEN_VARIANTS: Record<string, string[]> = {
  A: ['a', 'ay', 'ey', 'eh', 'ah', 'aa', 'hey'],
  B: ['b', 'be', 'bee', 'bea', 'bi', 'buh', 'ba'],
  C: ['c', 'see', 'sea', 'si', 'ce', 'kuh', 'ka'],
  D: ['d', 'de', 'dee', 'di', 'duh', 'da', 'the'],
  E: ['e', 'ee', 'ea', 'eh', 'ih'],
  F: ['f', 'ef', 'eff', 'fuh', 'fa'],
  G: ['g', 'gee', 'ji', 'jee', 'guh', 'ga'],
  H: ['h', 'aitch', 'eitch', 'ache', 'ha', 'huh'],
  I: ['i', 'eye', 'aye', 'ai', 'ih', 'ee'],
  J: ['j', 'jay', 'jae', 'juh', 'ja'],
  K: ['k', 'kay', 'ok', 'okay', 'kuh', 'ka'],
  L: ['l', 'el', 'ell', 'al', 'la', 'luh'],
  M: ['m', 'em', 'am', 'um', 'mm', 'muh', 'ma'],
  N: ['n', 'en', 'an', 'in', 'nn', 'nuh', 'na'],
  O: ['o', 'oh', 'owe', 'au', 'aw', 'ah'],
  P: ['p', 'pe', 'pea', 'pee', 'pi', 'puh', 'pa'],
  Q: ['q', 'cue', 'queue', 'kyu', 'kwa', 'qu'],
  R: ['r', 'are', 'ar', 'our', 'er', 'ruh', 'ra'],
  S: ['s', 'es', 'ess', 'ass', 'ss', 'suh', 'sa'],
  T: ['t', 'tea', 'tee', 'ti', 'tuh', 'ta'],
  U: ['u', 'you', 'yu', 'uh', 'oo'],
  V: ['v', 've', 'vee', 'vi', 'vuh', 'va'],
  W: ['w', 'double u', 'double you', 'doubleyou', 'wuh', 'wa'],
  X: ['x', 'ex', 'eggs', 'axe', 'ks'],
  Y: ['y', 'why', 'wai', 'yuh', 'ya'],
  Z: ['z', 'zee', 'zed', 'zi', 'zuh', 'za'],
};

function normalizeTranscript(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluatePhonicsSpeech(
  transcripts: string[],
  target: PhonicsSpeechTarget
): SpeechMatchResult {
  const cleanedList = transcripts.map(normalizeTranscript).filter(Boolean);
  const heardText = transcripts.find((t) => t.trim().length > 0)?.trim() ?? '';

  if (cleanedList.length === 0) {
    return { matched: false, matchedAs: null, heardText: '' };
  }

  const anchor = target.anchorWord.toLowerCase().trim();
  const extraWords = (target.extraAcceptedWords ?? []).map((w) => w.toLowerCase().trim());
  const letterUpper = target.targetLetter?.toUpperCase().trim();
  const letterVariants = letterUpper ? LETTER_SPOKEN_VARIANTS[letterUpper] ?? [letterUpper.toLowerCase()] : [];

  for (const phrase of cleanedList) {
    const tokens = phrase.split(' ');

    // 1. Direct example word or extra accepted word match
    if (anchor && (phrase === anchor || tokens.includes(anchor))) {
      return { matched: true, matchedAs: 'word', heardText };
    }
    for (const extra of extraWords) {
      if (extra && (phrase === extra || tokens.includes(extra))) {
        return { matched: true, matchedAs: 'word', heardText };
      }
    }

    // 2. Letter name or phonic variant match
    if (letterUpper) {
      if (phrase === letterUpper.toLowerCase() || tokens.includes(letterUpper.toLowerCase())) {
        return { matched: true, matchedAs: 'letter', heardText };
      }
      for (const variant of letterVariants) {
        if (
          phrase === variant ||
          tokens.includes(variant) ||
          (variant.includes(' ') && phrase.includes(variant))
        ) {
          return { matched: true, matchedAs: 'sound', heardText };
        }
      }
      // Also accept if the spoken word starts with the target letter sound when clearly a 3+ letter word and target is initial sound
      // Only when no mismatch confusion: keep strict for short words, accept anchor/variants primarily.
    }
  }

  return { matched: false, matchedAs: null, heardText };
}
