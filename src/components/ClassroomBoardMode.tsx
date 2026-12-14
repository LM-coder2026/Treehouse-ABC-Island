import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Trophy,
  Turtle,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CLASSROOM_MATCH_ROUNDS, evaluateChoiceAnswer } from '../game/engine';
import { ChoiceQuestion, GameSettings } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { VisualToken } from './VisualToken';

interface ClassroomBoardModeProps {
  questions: ChoiceQuestion[];
  settings: GameSettings;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onExitToMap: () => void;
}

export const ClassroomBoardMode: React.FC<ClassroomBoardModeProps> = ({
  questions,
  settings,
  onToggleMute,
  onPlayAgain,
  onExitToMap,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [p1WrongIds, setP1WrongIds] = useState<string[]>([]);
  const [p2WrongIds, setP2WrongIds] = useState<string[]>([]);
  const [roundWinner, setRoundWinner] = useState<1 | 2 | null>(null);
  const [matchFinished, setMatchFinished] = useState(false);

  const question = questions[roundIdx];
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  const speakPrompt = useCallback(
    (slow = false) => {
      if (!question) return;
      const text =
        slow && question.slowSpeechText
          ? question.slowSpeechText
          : question.speechText;
      speakEnglish(text, {
        enabled: settings.speechEnabled,
        accent: settings.accent,
        slow,
        singleLetterOnly: question.sourceStation === 'letters',
      });
    },
    [question, settings.speechEnabled, settings.accent]
  );

  useEffect(() => {
    setP1WrongIds([]);
    setP2WrongIds([]);
    setRoundWinner(null);
  }, [roundIdx, questions]);

  useEffect(() => {
    if (matchFinished) return;
    const t = setTimeout(() => speakPrompt(false), 180);
    return () => {
      clearTimeout(t);
      stopSpeech();
    };
  }, [roundIdx, matchFinished, speakPrompt]);

  const advanceRound = useCallback(() => {
    playSfx('tap', settings.sfxEnabled);
    if (roundIdx + 1 >= questions.length) {
      playSfx('fanfare', settings.sfxEnabled);
      setMatchFinished(true);
    } else {
      setRoundIdx((i) => i + 1);
    }
  }, [roundIdx, questions.length, settings.sfxEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExitToMap();
      } else if (e.key === ' ' && !matchFinished) {
        e.preventDefault();
        speakPrompt(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExitToMap, matchFinished, speakPrompt]);

  const handlePlayerTap = (player: 1 | 2, optionId: string) => {
    if (!question || roundWinner !== null || matchFinished) return;
    const wrongList = player === 1 ? p1WrongIds : p2WrongIds;
    if (wrongList.includes(optionId)) return;

    const { isCorrect } = evaluateChoiceAnswer(question, optionId);
    if (isCorrect) {
      playSfx('correct', settings.sfxEnabled);
      setRoundWinner(player);
      if (player === 1) {
        setP1Score((s) => s + 1);
      } else {
        setP2Score((s) => s + 1);
      }
    } else {
      playSfx('hint', settings.sfxEnabled);
      if (player === 1) {
        setP1WrongIds((prev) => [...prev, optionId]);
      } else {
        setP2WrongIds((prev) => [...prev, optionId]);
      }
    }
  };

  if (!question) return null;

  return (
    <main className="relative min-h-screen w-full bg-[#E3F3EE] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={matchFinished} intensity="grand" />
      <img
        src="./src/assets/images/station_bg_1796919510606.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover select-none pointer-events-none opacity-65"
      />

      {/* Top Classroom HUD */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/95 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitToMap}
            aria-label="Back to Island Map"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Map</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-xl text-[#16302B] flex items-center gap-2 truncate">
              <Users className="w-5 h-5 text-[#0D9488] shrink-0" />
              <span>2-Player Classroom Board</span>
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                מצב לוח כיתה · מי מוצא קודם?
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-[#F0F7F4] border border-[#D8E6DF] font-display font-bold text-sm text-[#16302B] tabular-nums">
            Round {roundIdx + 1}/{CLASSROOM_MATCH_ROUNDS}
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-5 h-5 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
          </button>
        </div>
      </header>

      {/* Main Split-Screen Classroom Arena */}
      <section className="relative z-10 flex-1 flex flex-col gap-4 p-4 md:p-6 max-w-6xl w-full mx-auto">
        {/* Shared Center Prompt Card */}
        <div className="bg-white/95 rounded-3xl border-2 border-white shadow-md p-4 md:p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left">
            {(question.displayLetter ||
              question.displayWord ||
              question.displayVisualId) && (
              <div className="flex items-center justify-center gap-3 px-4 py-2.5 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF] shrink-0">
                {question.displayVisualId && (
                  <VisualToken visualId={question.displayVisualId} />
                )}
                {question.displayLetter && (
                  <span className="font-display text-4xl font-bold text-[#16302B] ltr-strict">
                    {question.displayLetter}
                  </span>
                )}
                {question.displayWord && (
                  <span className="font-display text-2xl font-bold text-[#16302B] ltr-strict">
                    {question.displayWord}
                  </span>
                )}
              </div>
            )}
            <div>
              <h2 className="font-display text-xl md:text-2xl font-bold text-[#16302B] ltr-strict">
                {question.promptTitle}
              </h2>
              {settings.showHebrewCues && (
                <p className="text-sm text-[#3E635B] rtl-cue mt-0.5">
                  {question.hebrewCue}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakPrompt(false)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen</span>
            </button>
            <button
              type="button"
              onClick={() => speakPrompt(true)}
              aria-label="Listen slowly"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-semibold text-sm cursor-pointer"
            >
              <Turtle className="w-4 h-4" />
              <span>Slow</span>
            </button>
          </div>
        </div>

        {/* Round Winner Banner */}
        {roundWinner !== null && !matchFinished && (
          <div
            className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm animate-pop-celebrate ${
              roundWinner === 1
                ? 'bg-sky-50 border-sky-400 text-sky-950'
                : 'bg-orange-50 border-orange-400 text-orange-950'
            }`}
          >
            <div className="font-display text-xl font-bold flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-500" />
              <span>
                Player {roundWinner} ({roundWinner === 1 ? 'Blue' : 'Orange'}) wins the point!
              </span>
            </div>
            <button
              type="button"
              onClick={advanceRound}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base cursor-pointer"
            >
              <span>
                {roundIdx + 1 >= questions.length ? 'See Winner!' : 'Next Round'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Split-Screen P1 Blue vs P2 Orange Boards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {/* Player 1 Blue Side */}
          <div
            className="bg-white/95 rounded-3xl border-2 border-sky-300 shadow-md p-4 md:p-5 flex flex-col gap-4"
            aria-label="Player 1 Blue Board"
          >
            <div className="flex items-center justify-between pb-3 border-b border-sky-100">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-sky-600 inline-block" />
                <span className="font-display text-xl font-bold text-sky-950">
                  Player 1 · Blue
                </span>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-sky-100 text-sky-900 font-display font-bold text-lg tabular-nums">
                {p1Score} pts
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1">
              {question.options.map((opt) => {
                const isWrong = p1WrongIds.includes(opt.id);
                const isWinnerTile =
                  roundWinner === 1 && opt.id === question.correctOptionId;

                return (
                  <button
                    key={`p1-${opt.id}`}
                    type="button"
                    disabled={roundWinner !== null || isWrong}
                    onClick={() => handlePlayerTap(1, opt.id)}
                    className={`min-h-[112px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                      isWinnerTile
                        ? 'bg-emerald-50 border-[#10B981] text-[#065F46] scale-102 shadow-md'
                        : isWrong
                          ? 'bg-slate-50 border-slate-200 opacity-40 cursor-default'
                          : 'bg-sky-50/40 hover:bg-sky-50 border-sky-200 hover:border-sky-500 text-[#16302B] cursor-pointer active:scale-96'
                    }`}
                  >
                    {opt.visualId && (
                      <VisualToken
                        visualId={opt.visualId}
                        colorHex={opt.colorHex}
                        size={opt.size}
                      />
                    )}
                    {opt.primaryText && (
                      <span className="font-display font-bold text-3xl ltr-strict leading-none">
                        {opt.primaryText}
                      </span>
                    )}
                    {opt.secondaryText && (
                      <span className="text-xs font-semibold text-[#3E635B] ltr-strict">
                        {opt.secondaryText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Player 2 Orange Side */}
          <div
            className="bg-white/95 rounded-3xl border-2 border-orange-300 shadow-md p-4 md:p-5 flex flex-col gap-4"
            aria-label="Player 2 Orange Board"
          >
            <div className="flex items-center justify-between pb-3 border-b border-orange-100">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-md bg-orange-500 inline-block" />
                <span className="font-display text-xl font-bold text-orange-950">
                  Player 2 · Orange
                </span>
              </div>
              <span className="px-3.5 py-1.5 rounded-xl bg-orange-100 text-orange-900 font-display font-bold text-lg tabular-nums">
                {p2Score} pts
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 flex-1">
              {question.options.map((opt) => {
                const isWrong = p2WrongIds.includes(opt.id);
                const isWinnerTile =
                  roundWinner === 2 && opt.id === question.correctOptionId;

                return (
                  <button
                    key={`p2-${opt.id}`}
                    type="button"
                    disabled={roundWinner !== null || isWrong}
                    onClick={() => handlePlayerTap(2, opt.id)}
                    className={`min-h-[112px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all ${
                      isWinnerTile
                        ? 'bg-emerald-50 border-[#10B981] text-[#065F46] scale-102 shadow-md'
                        : isWrong
                          ? 'bg-slate-50 border-slate-200 opacity-40 cursor-default'
                          : 'bg-orange-50/40 hover:bg-orange-50 border-orange-200 hover:border-orange-500 text-[#16302B] cursor-pointer active:scale-96'
                    }`}
                  >
                    {opt.visualId && (
                      <VisualToken
                        visualId={opt.visualId}
                        colorHex={opt.colorHex}
                        size={opt.size}
                      />
                    )}
                    {opt.primaryText && (
                      <span className="font-display font-bold text-3xl ltr-strict leading-none">
                        {opt.primaryText}
                      </span>
                    )}
                    {opt.secondaryText && (
                      <span className="text-xs font-semibold text-[#3E635B] ltr-strict">
                        {opt.secondaryText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Match Winner Modal */}
      {matchFinished && (
        <div
          className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Classroom Board Match Results"
        >
          <div className="bg-white w-full max-w-md rounded-3xl border border-[#D8E6DF] shadow-xl p-6 md:p-8 text-center flex flex-col items-center gap-5 animate-pop-celebrate">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-600">
              <Trophy className="w-9 h-9" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-bold text-[#16302B]">
                {p1Score > p2Score
                  ? 'Player 1 (Blue) Wins!'
                  : p2Score > p1Score
                    ? 'Player 2 (Orange) Wins!'
                    : 'Friendly Tie Game!'}
              </h2>
              <p className="text-sm text-[#3E635B] mt-1">
                Great teamwork on the Classroom Board!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
                <div className="text-xs font-bold text-sky-900">Player 1 Blue</div>
                <div className="font-display text-3xl font-bold text-sky-950 tabular-nums mt-1">
                  {p1Score}
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200">
                <div className="text-xs font-bold text-orange-900">Player 2 Orange</div>
                <div className="font-display text-3xl font-bold text-orange-950 tabular-nums mt-1">
                  {p2Score}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={onPlayAgain}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onExitToMap}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-base cursor-pointer"
              >
                <span>Back to Island</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
