import { PetSpecies, SpeechAccent } from '../types/game';

export type SfxKind =
  | 'tap'
  | 'correct'
  | 'hint'
  | 'celebrate'
  | 'tile'
  | 'fanfare'
  | 'reward'
  | 'pop'
  | 'streak'
  | 'rocket'
  | 'countdown'
  | 'stage';

let sharedAudioCtx: AudioContext | null = null;
let safetyTimerId: ReturnType<typeof setTimeout> | null = null;
let fallbackTimerId: ReturnType<typeof setTimeout> | null = null;
let lastSpokenKey = '';
let lastSpokenTime = 0;

function clearSpeechTimers() {
  if (safetyTimerId !== null) {
    clearTimeout(safetyTimerId);
    safetyTimerId = null;
  }
  if (fallbackTimerId !== null) {
    clearTimeout(fallbackTimerId);
    fallbackTimerId = null;
  }
}

export function normalizeSpeechText(
  text: string,
  singleLetterOnly = false
): string {
  const trimmed = text.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  // Remove duplicated adjacent identical single letters (e.g. "D d", "D, d")
  let cleaned = trimmed.replace(/\b([A-Za-z])[\s,.-]+\1\b/gi, '$1');

  if (singleLetterOnly) {
    // Strip trailing example word clauses like "D, as in dog", "D, duh, dog", "D. dog", "D - dog"
    const letterLeadMatch = cleaned.match(
      /^([A-Za-z])(?:\s*[,.-]\s*(?:as in\s+)?[A-Za-z]+)+$/i
    );
    if (letterLeadMatch) {
      return letterLeadMatch[1].toUpperCase();
    }

    // If a prompt starts with an instruction + trailing duplicate cue ("Find the matching letter for D. D, as in dog")
    const sentenceWithTrailingCue = cleaned.match(
      /^(Find the matching letter for [A-Za-z])(?:[.,\s]+.*)?$/i
    );
    if (sentenceWithTrailingCue) {
      return sentenceWithTrailingCue[1];
    }

    // Single letter by itself -> ensure crisp uppercase letter name
    if (/^[A-Za-z]$/.test(cleaned)) {
      return cleaned.toUpperCase();
    }
  }

  return cleaned;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(kind: SfxKind, enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (kind === 'tap') {
      playTone(ctx, 520, 0, 0.08, 'triangle', 0.09);
    } else if (kind === 'tile') {
      playTone(ctx, 620, 0, 0.07, 'sine', 0.1);
    } else if (kind === 'hint') {
      // Gentle warm questioning marimba notes (never harsh buzzer)
      playTone(ctx, 392, 0, 0.14, 'triangle', 0.09);
      playTone(ctx, 330, 0.11, 0.18, 'triangle', 0.08);
    } else if (kind === 'correct') {
      playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.13);
      playTone(ctx, 659.25, 0.09, 0.15, 'triangle', 0.13);
      playTone(ctx, 783.99, 0.18, 0.24, 'triangle', 0.14);
    } else if (kind === 'celebrate') {
      // Rich joyful chime arpeggio
      playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.13);
      playTone(ctx, 659.25, 0.08, 0.15, 'triangle', 0.13);
      playTone(ctx, 783.99, 0.16, 0.18, 'triangle', 0.14);
      playTone(ctx, 1046.5, 0.25, 0.34, 'triangle', 0.15);
      playTone(ctx, 1318.51, 0.32, 0.42, 'sine', 0.09);
    } else if (kind === 'fanfare') {
      // Station completion triumphant fanfare + warm octave sparkle
      playTone(ctx, 392.0, 0, 0.11, 'triangle', 0.12);
      playTone(ctx, 523.25, 0.09, 0.12, 'triangle', 0.13);
      playTone(ctx, 659.25, 0.18, 0.12, 'triangle', 0.13);
      playTone(ctx, 783.99, 0.27, 0.18, 'triangle', 0.15);
      playTone(ctx, 659.25, 0.4, 0.11, 'triangle', 0.12);
      playTone(ctx, 1046.5, 0.5, 0.5, 'triangle', 0.16);
      playTone(ctx, 1567.98, 0.54, 0.46, 'sine', 0.08);
    } else if (kind === 'reward') {
      // Magical glockenspiel cascade for daily login reward
      playTone(ctx, 659.25, 0, 0.12, 'sine', 0.13);
      playTone(ctx, 783.99, 0.08, 0.12, 'sine', 0.13);
      playTone(ctx, 987.77, 0.16, 0.14, 'sine', 0.13);
      playTone(ctx, 1174.66, 0.24, 0.16, 'sine', 0.13);
      playTone(ctx, 1318.51, 0.32, 0.24, 'triangle', 0.14);
      playTone(ctx, 1567.98, 0.4, 0.42, 'sine', 0.12);
    } else if (kind === 'pop') {
      // Crisp bubbly water-drop pop sweep
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.075);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.15, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'streak') {
      // Rising combo multiplier sparkle
      playTone(ctx, 587.33, 0, 0.09, 'triangle', 0.12);
      playTone(ctx, 783.99, 0.06, 0.1, 'triangle', 0.13);
      playTone(ctx, 1046.5, 0.12, 0.16, 'sine', 0.14);
      playTone(ctx, 1318.51, 0.18, 0.22, 'sine', 0.12);
    } else if (kind === 'rocket') {
      // Synthesized rocket ignition rumble + ascending thruster whoosh
      const now = ctx.currentTime;
      const duration = 1.25;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, now);
      filter.frequency.exponentialRampToValueAtTime(980, now + 0.55);
      filter.frequency.exponentialRampToValueAtTime(340, now + duration);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.18, now + 0.14);
      noiseGain.gain.setValueAtTime(0.16, now + 0.55);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + duration + 0.02);

      // Sub-bass engine thrust hum
      const thrustOsc = ctx.createOscillator();
      const thrustGain = ctx.createGain();
      thrustOsc.type = 'triangle';
      thrustOsc.frequency.setValueAtTime(72, now);
      thrustOsc.frequency.exponentialRampToValueAtTime(145, now + 0.75);
      thrustGain.gain.setValueAtTime(0.0001, now);
      thrustGain.gain.exponentialRampToValueAtTime(0.11, now + 0.12);
      thrustGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      thrustOsc.connect(thrustGain);
      thrustGain.connect(ctx.destination);
      thrustOsc.start(now);
      thrustOsc.stop(now + 0.98);
    } else if (kind === 'countdown') {
      // Crisp pre-launch countdown pip
      playTone(ctx, 880, 0, 0.085, 'sine', 0.11);
      playTone(ctx, 440, 0, 0.075, 'triangle', 0.06);
    } else if (kind === 'stage') {
      // Mechanical booster separation click + bright upper-stage plasma ignite shimmer
      playTone(ctx, 520, 0, 0.08, 'triangle', 0.11);
      playTone(ctx, 290, 0.05, 0.11, 'sine', 0.09);
      playTone(ctx, 784, 0.07, 0.18, 'sine', 0.12);
      playTone(ctx, 1174.66, 0.12, 0.24, 'triangle', 0.1);
    }
  } catch {
    // Audio playback can fail silently if blocked by browser policy
  }
}

export function playPetSound(
  species: PetSpecies,
  stage: number,
  enabled: boolean
) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (stage === 0) {
      // Cozy hollow egg tap / rattle
      playTone(ctx, 440, 0, 0.08, 'triangle', 0.1);
      playTone(ctx, 587.33, 0.07, 0.11, 'triangle', 0.09);
      return;
    }

    const now = ctx.currentTime;
    if (species === 'owl') {
      // Gentle two-note soft owl hoot ("hoo-hoooo")
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(415, now);
      osc1.frequency.exponentialRampToValueAtTime(380, now + 0.11);
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(0.13, now + 0.02);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.14);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(360, now + 0.16);
      osc2.frequency.exponentialRampToValueAtTime(310, now + 0.44);
      gain2.gain.setValueAtTime(0.0001, now + 0.16);
      gain2.gain.exponentialRampToValueAtTime(0.14, now + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.16);
      osc2.stop(now + 0.48);
    } else if (species === 'puppy') {
      // Cheerful gentle double puppy yip ("arf! arf!")
      [0, 0.15].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now + offset);
        osc.frequency.exponentialRampToValueAtTime(740, now + offset + 0.055);
        osc.frequency.exponentialRampToValueAtTime(520, now + offset + 0.11);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.14, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
    } else {
      // Friendly Sparky Dragon warm chirp-purr
      playTone(ctx, 329.63, 0, 0.09, 'triangle', 0.11);
      playTone(ctx, 440, 0.07, 0.1, 'triangle', 0.12);
      playTone(ctx, 659.25, 0.14, 0.18, 'sine', 0.11);
    }
  } catch {
    // Ignore browser audio policy errors
  }
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeech() {
  clearSpeechTimers();
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function speakEnglish(
  text: string,
  options: {
    enabled: boolean;
    accent: SpeechAccent;
    slow?: boolean;
    rate?: number;
    singleLetterOnly?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
    onWordBoundary?: (charIndex: number) => void;
  }
): boolean {
  const spokenText = normalizeSpeechText(text, options.singleLetterOnly);
  if (!options.enabled || !spokenText) {
    options.onEnd?.();
    return false;
  }

  const effectiveRate = options.rate ?? (options.slow ? 0.65 : 0.92);
  const wordCount = Math.max(1, spokenText.split(/\s+/).filter(Boolean).length);

  // Prevent duplicate back-to-back utterance of identical text within 150ms
  const now = Date.now();
  const dedupeKey = `${spokenText}|${effectiveRate.toFixed(2)}|${options.accent}`;
  if (dedupeKey === lastSpokenKey && now - lastSpokenTime < 150) {
    return false;
  }
  lastSpokenKey = dedupeKey;
  lastSpokenTime = now;

  clearSpeechTimers();

  if (!isSpeechSupported()) {
    // Graceful visual-caption fallback when speech synthesis isn't supported
    options.onStart?.();
    const fallbackMs = Math.max(
      options.slow || effectiveRate < 0.8 ? 1200 : 850,
      Math.round((wordCount * 460) / Math.max(0.45, effectiveRate))
    );
    fallbackTimerId = setTimeout(() => {
      fallbackTimerId = null;
      options.onEnd?.();
    }, fallbackMs);
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = options.accent;
    utterance.rate = effectiveRate;
    utterance.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const exactVoice = voices.find((v) =>
      v.lang.toLowerCase().startsWith(options.accent.toLowerCase())
    );
    const englishVoice =
      exactVoice ?? voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    let started = false;
    let ended = false;
    const startOnce = () => {
      if (!started) {
        started = true;
        options.onStart?.();
      }
    };
    const finish = () => {
      if (!ended) {
        ended = true;
        clearSpeechTimers();
        options.onEnd?.();
      }
    };

    utterance.onstart = startOnce;
    utterance.onend = finish;
    utterance.onerror = finish;
    if (options.onWordBoundary) {
      utterance.onboundary = (event) => {
        if (event.name === 'word' || typeof event.charIndex === 'number') {
          options.onWordBoundary?.(event.charIndex);
        }
      };
    }

    startOnce();
    window.speechSynthesis.speak(utterance);

    // Safety timeout scaled to word count & speech rate so slower story reads finish cleanly
    const estimatedMs =
      Math.round((wordCount * 620) / Math.max(0.45, effectiveRate)) + 1400;
    const safetyMs = Math.max(
      options.slow || effectiveRate < 0.8 ? 2800 : 1500,
      estimatedMs
    );
    safetyTimerId = setTimeout(finish, safetyMs);
    return true;
  } catch {
    clearSpeechTimers();
    options.onEnd?.();
    return false;
  }
}
