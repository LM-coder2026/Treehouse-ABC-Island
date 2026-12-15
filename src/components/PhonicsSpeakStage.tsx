import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, MicOff, RotateCcw, Turtle, Volume2 } from 'lucide-react';
import { PhonicsSpeechTarget, evaluatePhonicsSpeech } from '../game/phonicsSpeech';
import { SpeechAccent } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { VisualToken } from './VisualToken';

interface BrowserSpeechAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechAlternative;
}

interface BrowserSpeechRecognitionEvent {
  results: {
    length: number;
    [index: number]: BrowserSpeechResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface PhonicsSpeakStageProps {
  questionId: string;
  speakPrompt: PhonicsSpeechTarget;
  accent: SpeechAccent;
  speechEnabled: boolean;
  sfxEnabled: boolean;
  showHebrewCues: boolean;
  solved: boolean;
  onMatched: (heardLabel: string, usedSelfCheck: boolean) => void;
  onWrongAttempt: () => void;
}

export const PhonicsSpeakStage: React.FC<PhonicsSpeakStageProps> = ({
  questionId,
  speakPrompt,
  accent,
  speechEnabled,
  sfxEnabled,
  showHebrewCues,
  solved,
  onMatched,
  onWrongAttempt,
}) => {
  const speechSupported = getSpeechRecognitionCtor() !== null;
  const [status, setStatus] = useState<'idle' | 'listening' | 'matched' | 'retry' | 'fallback'>(
    () => (speechSupported ? 'idle' : 'fallback')
  );
  const [heardText, setHeardText] = useState<string>('');
  const [fallbackReason, setFallbackReason] = useState<string | null>(() =>
    speechSupported
      ? null
      : 'Speech recognition is not supported on this browser — listen, say it aloud, and tap "I Said It!".'
  );

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const matchedInSessionRef = useRef(false);
  const heardInSessionRef = useRef('');

  const stopRecognition = useCallback((abort = false) => {
    const rec = recognitionRef.current;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        if (abort) {
          rec.abort();
        } else {
          rec.stop();
        }
      } catch {
        // Ignore browser state exceptions
      }
      recognitionRef.current = null;
    }
  }, []);

  // Reset stage cleanly whenever question changes
  useEffect(() => {
    stopRecognition(true);
    matchedInSessionRef.current = false;
    heardInSessionRef.current = '';
    setHeardText('');
    const supportedNow = getSpeechRecognitionCtor() !== null;
    setStatus(supportedNow ? 'idle' : 'fallback');
    setFallbackReason(
      supportedNow
        ? null
        : 'Speech recognition is not supported on this browser — listen, say it aloud, and tap "I Said It!".'
    );

    return () => {
      stopRecognition(true);
    };
  }, [questionId, stopRecognition]);

  const speakModel = useCallback(
    (slow = false) => {
      const modelText = speakPrompt.targetLetter
        ? `${speakPrompt.targetLetter}, as in ${speakPrompt.anchorWord}`
        : speakPrompt.anchorWord;
      speakEnglish(modelText, {
        enabled: speechEnabled,
        accent,
        slow,
      });
    },
    [speakPrompt, speechEnabled, accent]
  );

  const handleStartListening = () => {
    if (solved || status === 'matched') return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatus('fallback');
      setFallbackReason(
        'Speech recognition is not supported on this browser — listen, say it aloud, and tap "I Said It!".'
      );
      return;
    }

    stopSpeech();
    stopRecognition(true);
    playSfx('tap', sfxEnabled);

    try {
      const rec = new Ctor();
      rec.lang = accent;
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      rec.continuous = false;

      matchedInSessionRef.current = false;
      heardInSessionRef.current = '';
      setHeardText('');
      setStatus('listening');
      recognitionRef.current = rec;

      rec.onresult = (ev) => {
        const candidates: string[] = [];
        for (let i = 0; i < ev.results.length; i++) {
          const result = ev.results[i];
          for (let j = 0; j < result.length; j++) {
            const t = result[j]?.transcript;
            if (t) candidates.push(t);
          }
        }

        const evalRes = evaluatePhonicsSpeech(candidates, speakPrompt);
        if (evalRes.heardText) {
          heardInSessionRef.current = evalRes.heardText;
          setHeardText(evalRes.heardText);
        }

        if (evalRes.matched && !matchedInSessionRef.current) {
          matchedInSessionRef.current = true;
          stopRecognition(false);
          setStatus('matched');
          onMatched(evalRes.heardText || speakPrompt.anchorWord, false);
        }
      };

      rec.onerror = (ev) => {
        recognitionRef.current = null;
        if (matchedInSessionRef.current) return;

        if (
          ev.error === 'not-allowed' ||
          ev.error === 'service-not-allowed' ||
          ev.error === 'audio-capture'
        ) {
          setStatus('fallback');
          setFallbackReason(
            'Microphone access was blocked or unavailable — use "Hear Sound" and tap "I Said It!" to practice.'
          );
          return;
        }

        playSfx('hint', sfxEnabled);
        if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
          onWrongAttempt();
        }
        setStatus('retry');
      };

      rec.onend = () => {
        recognitionRef.current = null;
        if (!matchedInSessionRef.current) {
          setStatus((prev) => {
            if (prev === 'fallback' || prev === 'matched') return prev;
            if (heardInSessionRef.current) {
              playSfx('hint', sfxEnabled);
              onWrongAttempt();
            }
            return 'retry';
          });
        }
      };

      rec.start();
    } catch {
      setStatus('fallback');
      setFallbackReason(
        'Could not start microphone recognition — listen, say it aloud, and tap "I Said It!".'
      );
    }
  };

  const handleStopListening = () => {
    playSfx('tap', sfxEnabled);
    stopRecognition(false);
  };

  const handleSelfCheckConfirm = () => {
    if (solved) return;
    setStatus('matched');
    onMatched(speakPrompt.targetLetter ?? speakPrompt.anchorWord, true);
  };

  const letterLower = speakPrompt.targetLetter?.toLowerCase();

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Target Speaking Prompt Showcase */}
      <div className="w-full max-w-lg rounded-3xl bg-[#F4F8F6] border-2 border-[#D8E6DF] p-5 sm:p-6 flex flex-col items-center gap-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-5">
          {speakPrompt.targetLetter && (
            <div className="flex flex-col items-center">
              <div className="font-display text-5xl sm:text-6xl font-bold text-[#16302B] ltr-strict leading-none">
                {speakPrompt.targetLetter} {letterLower}
              </div>
              {speakPrompt.phoneme && (
                <div className="mt-1.5 text-sm font-bold text-[#0D9488] ltr-strict">
                  Sound {speakPrompt.phoneme}
                </div>
              )}
            </div>
          )}

          {speakPrompt.anchorVisualId && (
            <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl border border-[#D8E6DF] shadow-xs">
              <VisualToken visualId={speakPrompt.anchorVisualId} />
              <div className="text-left">
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#3E635B]">
                  Example Word
                </div>
                <div className="font-display text-2xl font-bold text-[#16302B] ltr-strict">
                  {speakPrompt.anchorWord}
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="font-display text-lg font-bold text-[#16302B] ltr-strict">
            {speakPrompt.promptCue}
          </p>
          {showHebrewCues && (
            <p className="text-xs sm:text-sm text-[#3E635B] rtl-cue mt-0.5">
              {speakPrompt.hebrewCue}
            </p>
          )}
        </div>

        {/* Listen Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => speakModel(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" />
            <span>Hear Sound</span>
          </button>
          <button
            type="button"
            onClick={() => speakModel(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-semibold text-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
          >
            <Turtle className="w-4 h-4" />
            <span>Slow</span>
          </button>
        </div>
      </div>

      {/* Microphone Recognition OR Fallback Self-Check Controls */}
      {status === 'fallback' ? (
        <div
          className="w-full max-w-lg rounded-2xl bg-sky-50 border border-sky-200 p-4 flex flex-col items-center gap-3 text-center"
          role="region"
          aria-label="Speaking self-check fallback"
        >
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0369A1]">
            <MicOff className="w-4 h-4 shrink-0" />
            <span>
              {fallbackReason ??
                'Listen to the sound, say it aloud, then tap "I Said It!".'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakModel(false)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-sky-100 border border-sky-300 text-[#0369A1] font-display font-bold text-sm cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>Hear Model</span>
            </button>

            <button
              type="button"
              disabled={solved}
              onClick={handleSelfCheckConfirm}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-display font-bold text-base shadow-sm transition-transform whitespace-nowrap ${
                solved
                  ? 'bg-emerald-100 text-[#047857] cursor-default'
                  : 'bg-[#0D9488] hover:bg-[#0F766E] text-white cursor-pointer active:scale-95'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{solved ? 'Completed!' : 'I Said It!'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-lg flex flex-col items-center gap-3">
          {!solved && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {status === 'listening' ? (
                <button
                  type="button"
                  onClick={handleStopListening}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-display font-bold text-lg shadow-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                >
                  <Mic className="w-5 h-5 animate-pulse" />
                  <span>Listening... Tap to Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartListening}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-lg shadow-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                >
                  {status === 'retry' ? (
                    <RotateCcw className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                  <span>{status === 'retry' ? 'Try Speaking Again' : 'Tap to Speak'}</span>
                </button>
              )}
            </div>
          )}

          {/* Live Transcript & Gentle Feedback */}
          {heardText && !solved && (
            <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-medium">
              Heard: <span className="font-bold ltr-strict">&ldquo;{heardText}&rdquo;</span>
              {status === 'retry' && (
                <span className="ml-1.5">
                  — try saying{' '}
                  <strong className="ltr-strict">
                    {speakPrompt.targetLetter
                      ? `"${speakPrompt.targetLetter}" or "${speakPrompt.anchorWord}"`
                      : `"${speakPrompt.anchorWord}"`}
                  </strong>
                  !
                </span>
              )}
            </div>
          )}

          {!heardText && status === 'retry' && !solved && (
            <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-sm font-medium">
              Didn&apos;t catch a sound — tap the mic and speak clearly near your device.
            </div>
          )}

          {!solved && (
            <button
              type="button"
              onClick={() => {
                stopRecognition(true);
                setStatus('fallback');
                setFallbackReason(
                  'Switched to Hear & I Said It self-check — listen and say it aloud!'
                );
              }}
              className="text-xs font-semibold text-[#3E635B] hover:text-[#16302B] underline underline-offset-2 cursor-pointer py-1"
            >
              No microphone right now? Use Hear &amp; I Said It
            </button>
          )}
        </div>
      )}
    </div>
  );
};
