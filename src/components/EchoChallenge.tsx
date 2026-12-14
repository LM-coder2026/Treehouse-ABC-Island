import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Play, Square, Volume2, X } from 'lucide-react';
import { SpeechAccent } from '../types/game';
import { playSfx, speakEnglish } from '../utils/audio';

type VoicePitchMode = 'normal' | 'chipmunk' | 'robot';

interface EchoChallengeProps {
  targetText: string;
  accent: SpeechAccent;
  speechEnabled: boolean;
  sfxEnabled: boolean;
  showHebrewCues: boolean;
  onClose: () => void;
}

export const EchoChallenge: React.FC<EchoChallengeProps> = ({
  targetText,
  accent,
  speechEnabled,
  sfxEnabled,
  showHebrewCues,
  onClose,
}) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'ready' | 'unavailable'>('idle');
  const [pitchMode, setPitchMode] = useState<VoicePitchMode>('normal');
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanupRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecording();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [cleanupRecording]);

  const stopRecording = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
  }, []);

  const startRecording = async () => {
    playSfx('tap', sfxEnabled);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setStatus('unavailable');
      setFallbackReason(
        "Microphone recording isn't supported in this browser — say it out loud to Ollie or a friend!"
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      audioBufferRef.current = null;

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        audioUrlRef.current = URL.createObjectURL(blob);

        // Decode into Web Audio buffer so Chipmunk / Robot pitch works smoothly
        try {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
              audioCtxRef.current = new AudioCtx();
            }
            const arrBuf = await blob.arrayBuffer();
            audioBufferRef.current = await audioCtxRef.current.decodeAudioData(arrBuf);
          }
        } catch {
          audioBufferRef.current = null;
        }

        playSfx('correct', sfxEnabled);
        setStatus('ready');
      };

      setStatus('recording');
      setSecondsLeft(3);
      recorder.start();

      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);

      stopTimeoutRef.current = setTimeout(() => {
        stopRecording();
      }, 3000);
    } catch {
      setStatus('unavailable');
      setFallbackReason(
        "Microphone permission wasn't granted — no worries! Say the word out loud to Ollie for great practice."
      );
    }
  };

  const playRecording = async (mode: VoicePitchMode) => {
    setPitchMode(mode);
    setIsPlayingBack(true);

    const ctx = audioCtxRef.current;
    const buffer = audioBufferRef.current;

    if (ctx && buffer) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        if (mode === 'chipmunk') {
          source.playbackRate.value = 1.48;
          source.connect(ctx.destination);
        } else if (mode === 'robot') {
          source.playbackRate.value = 0.75;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 850;
          filter.Q.value = 2.5;
          source.connect(filter);
          filter.connect(ctx.destination);
        } else {
          source.playbackRate.value = 1.0;
          source.connect(ctx.destination);
        }

        source.onended = () => setIsPlayingBack(false);
        source.start();
        return;
      } catch {
        // Fall through to HTMLAudioElement fallback
      }
    }

    if (audioUrlRef.current) {
      const audio = new Audio(audioUrlRef.current);
      audio.playbackRate =
        mode === 'chipmunk' ? 1.45 : mode === 'robot' ? 0.72 : 1.0;
      audio.onended = () => setIsPlayingBack(false);
      audio.onerror = () => setIsPlayingBack(false);
      audio.play().catch(() => setIsPlayingBack(false));
    } else {
      setIsPlayingBack(false);
    }
  };

  return (
    <div
      className="p-4 rounded-2xl bg-sky-50/90 border border-sky-200 flex flex-col gap-3"
      role="region"
      aria-label="Echo Challenge Say It"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-display font-bold text-base text-[#16302B]">
            <Mic className="w-4 h-4 text-[#0284C7]" />
            <span>Echo Challenge: Say</span>
            <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-[#0369A1] ltr-strict">
              &ldquo;{targetText}&rdquo;
            </span>
          </span>
          {showHebrewCues && (
            <span className="text-xs text-[#3E635B] rtl-cue">
              הקליטו את עצמכם אומרים בקול!
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Say It panel"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white hover:bg-sky-100 border border-sky-200 text-slate-600 cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {status === 'unavailable' && fallbackReason ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-sky-200">
          <p className="text-sm text-[#16302B] font-medium">{fallbackReason}</p>
          <button
            type="button"
            onClick={() =>
              speakEnglish(targetText, {
                enabled: speechEnabled,
                accent,
                slow: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Hear Model</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          {status === 'recording' ? (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm cursor-pointer tabular-nums"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Stop ({secondsLeft}s)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm cursor-pointer transition-transform active:scale-95"
            >
              <Mic className="w-4 h-4" />
              <span>{status === 'ready' ? 'Record Again' : 'Record 3s'}</span>
            </button>
          )}

          {status === 'ready' && (
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'normal', label: 'Normal Voice' },
                  { id: 'chipmunk', label: 'Chipmunk Pitch' },
                  { id: 'robot', label: 'Robot Pitch' },
                ] as { id: VoicePitchMode; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  disabled={isPlayingBack}
                  onClick={() => playRecording(mode.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    pitchMode === mode.id && isPlayingBack
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-white hover:bg-sky-100 text-[#16302B] border-sky-200'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{mode.label}</span>
                </button>
              ))}
              <span className="text-xs font-bold text-[#047857] ml-1">
                Awesome speaking!
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
