import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Mic,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Turtle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BADGE_DEFINITIONS } from '../data/curriculum';
import { STORYBOOKS_DATA, tokenizeStorySentence } from '../data/storybooks';
import { GameSettings, ProgressState, StorybookDef } from '../types/game';
import { playSfx, speakEnglish, stopSpeech } from '../utils/audio';
import { ConfettiOverlay } from './ConfettiOverlay';
import { EchoChallenge } from './EchoChallenge';
import { VisualToken } from './VisualToken';

const STORY_READ_RATE = 0.62;
const STORY_SLOW_RATE = 0.45;
const STORY_WORD_RATE = 0.68;

interface StorybookReaderProps {
  settings: GameSettings;
  progress: ProgressState;
  onCompleteStory: (payload: {
    storyId: string;
    learnedWords: string[];
  }) => { starsAwarded: number; newlyUnlockedBadges: string[] };
  onToggleMute: () => void;
  onOpenSettings: () => void;
  onExitToMap: () => void;
}

export const StorybookReader: React.FC<StorybookReaderProps> = ({
  settings,
  progress,
  onCompleteStory,
  onToggleMute,
  onOpenSettings,
  onExitToMap,
}) => {
  const [selectedBook, setSelectedBook] = useState<StorybookDef | null>(null);
  const [stage, setStage] = useState<'shelf' | 'reading' | 'quiz' | 'complete'>('shelf');
  const [pageIndex, setPageIndex] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [showEcho, setShowEcho] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [lastReward, setLastReward] = useState<{
    starsAwarded: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const highlightTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const soundOn = settings.speechEnabled || settings.sfxEnabled;

  const clearWordTimers = useCallback(() => {
    if (highlightTimerRef.current !== null) {
      clearInterval(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setActiveWordIdx(null);
  }, []);

  useEffect(() => {
    return () => {
      clearWordTimers();
      stopSpeech();
    };
  }, [clearWordTimers]);

  const openBook = (book: StorybookDef) => {
    clearWordTimers();
    stopSpeech();
    playSfx('tap', settings.sfxEnabled);
    setSelectedBook(book);
    setPageIndex(0);
    setQuizIndex(0);
    setQuizFeedback('idle');
    setShowEcho(false);
    setLastReward(null);
    setStage('reading');
  };

  const speakSingleWord = (cleanWord: string, idx: number) => {
    clearWordTimers();
    playSfx('tap', settings.sfxEnabled);
    setActiveWordIdx(idx);
    speakEnglish(cleanWord, {
      enabled: settings.speechEnabled,
      accent: settings.accent,
      rate: STORY_WORD_RATE,
      onEnd: () => {
        setActiveWordIdx((curr) => (curr === idx ? null : curr));
      },
    });
  };

  const readWholePage = (slow = false) => {
    if (!selectedBook) return;
    const page = selectedBook.pages[pageIndex];
    const normalizedSentence = page.sentence.trim().replace(/\s+/g, ' ');
    const tokens = tokenizeStorySentence(normalizedSentence);
    clearWordTimers();
    playSfx('tap', settings.sfxEnabled);

    // Precompute character start/end spans for speech boundary word sync
    const tokenSpans: { start: number; end: number }[] = [];
    let searchFrom = 0;
    for (const tok of tokens) {
      const start = normalizedSentence.indexOf(tok.display, searchFrom);
      if (start >= 0) {
        tokenSpans.push({ start, end: start + tok.display.length });
        searchFrom = start + tok.display.length;
      } else {
        tokenSpans.push({ start: searchFrom, end: searchFrom });
      }
    }

    let cursor = 0;
    let boundaryDriven = false;
    setActiveWordIdx(0);
    const stepMs = slow ? 840 : 600;
    highlightTimerRef.current = setInterval(() => {
      if (boundaryDriven) return;
      cursor += 1;
      if (cursor >= tokens.length) {
        if (highlightTimerRef.current !== null) {
          clearInterval(highlightTimerRef.current);
          highlightTimerRef.current = null;
        }
      } else {
        setActiveWordIdx(cursor);
      }
    }, stepMs);

    speakEnglish(normalizedSentence, {
      enabled: settings.speechEnabled,
      accent: settings.accent,
      slow,
      rate: slow ? STORY_SLOW_RATE : STORY_READ_RATE,
      onWordBoundary: (charIndex) => {
        const matchedIdx = tokenSpans.findIndex(
          (span, idx) =>
            charIndex >= span.start &&
            (charIndex <= span.end || idx === tokenSpans.length - 1)
        );
        if (matchedIdx >= 0) {
          boundaryDriven = true;
          setActiveWordIdx(matchedIdx);
        }
      },
      onEnd: () => {
        clearWordTimers();
      },
    });
  };

  const handleNextPage = () => {
    if (!selectedBook) return;
    clearWordTimers();
    stopSpeech();
    setShowEcho(false);
    playSfx('tap', settings.sfxEnabled);
    if (pageIndex < selectedBook.pages.length - 1) {
      setPageIndex((p) => p + 1);
    } else {
      setQuizIndex(0);
      setQuizFeedback('idle');
      setStage('quiz');
    }
  };

  const handlePrevPage = () => {
    clearWordTimers();
    stopSpeech();
    setShowEcho(false);
    playSfx('tap', settings.sfxEnabled);
    if (pageIndex > 0) {
      setPageIndex((p) => p - 1);
    } else {
      setStage('shelf');
      setSelectedBook(null);
    }
  };

  const handleAnswerQuiz = (optionId: string) => {
    if (!selectedBook || quizFeedback === 'correct') return;
    const question = selectedBook.quiz[quizIndex];
    if (optionId === question.correctOptionId) {
      playSfx('correct', settings.sfxEnabled);
      setQuizFeedback('correct');
      setTimeout(() => {
        setQuizFeedback('idle');
        if (quizIndex < selectedBook.quiz.length - 1) {
          setQuizIndex((q) => q + 1);
        } else {
          playSfx('fanfare', settings.sfxEnabled);
          const learnedWords = selectedBook.pages.map((p) => p.spotlightWord);
          const reward = onCompleteStory({
            storyId: selectedBook.id,
            learnedWords,
          });
          setLastReward(reward);
          setStage('complete');
        }
      }, 650);
    } else {
      playSfx('hint', settings.sfxEnabled);
      setQuizFeedback('wrong');
    }
  };

  const currentPage =
    selectedBook && stage === 'reading' ? selectedBook.pages[pageIndex] : null;
  const pageTokens = currentPage
    ? tokenizeStorySentence(currentPage.sentence)
    : [];
  const currentQuiz =
    selectedBook && stage === 'quiz' ? selectedBook.quiz[quizIndex] : null;

  return (
    <main className="relative min-h-screen w-full bg-[#F4F8F6] flex flex-col overflow-x-hidden">
      <ConfettiOverlay active={stage === 'complete'} />

      {/* Soft Backdrop */}
      <img
        src="./src/assets/images/station_bg_1796919510606.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover object-center select-none pointer-events-none opacity-35"
      />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3 md:px-8 bg-white/94 border-b border-[#D8E6DF] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              clearWordTimers();
              stopSpeech();
              if (stage === 'shelf') {
                onExitToMap();
              } else {
                setStage('shelf');
                setSelectedBook(null);
              }
            }}
            aria-label={stage === 'shelf' ? 'Back to Island Map' : 'Back to Story Shelf'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] text-sm font-semibold transition-transform active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{stage === 'shelf' ? 'Map' : 'Books'}</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg md:text-2xl text-[#16302B] truncate">
              {selectedBook ? selectedBook.title : 'Story Corner'}
            </h1>
            {settings.showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue truncate">
                {selectedBook
                  ? selectedBook.hebrewTitle
                  : 'סיפורים באנגלית · לחצו על כל מילה כדי לשמוע'}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-display font-bold text-sm tabular-nums"
            aria-label={`Total Island Stars: ${progress.totalStars}`}
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span>{progress.totalStars}</span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Teacher and Parent Settings"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#0D9488]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <section className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-6 md:px-8 flex flex-col justify-center">
        {/* Bookshelf View */}
        {stage === 'shelf' && (
          <div className="flex flex-col gap-5">
            <div className="bg-white/95 rounded-3xl border border-[#D8E6DF] p-5 md:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl md:text-2xl font-bold text-[#16302B]">
                    Tap-to-Hear Picture Books
                  </h2>
                  <p className="text-sm text-[#3E635B]">
                    Pick a story, tap any English word to hear it clearly, and earn bonus stars!
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[#047857] font-display font-bold text-sm tabular-nums shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {progress.stories.completedStoryIds.length}/{STORYBOOKS_DATA.length} Completed
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {STORYBOOKS_DATA.map((book) => {
                const completed = progress.stories.completedStoryIds.includes(book.id);
                return (
                  <div
                    key={book.id}
                    className="bg-white/96 rounded-3xl border-2 border-[#D8E6DF] shadow-md overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F0F7F4]">
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        {completed && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-display font-bold text-xs shadow-sm">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Read</span>
                          </span>
                        )}
                      </div>
                      <div className="p-5 flex flex-col gap-1.5">
                        <div
                          className="text-xs font-bold uppercase tracking-wide"
                          style={{ color: book.accentColor }}
                        >
                          {book.levelLabel} · +{book.rewardStars}★
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#16302B] leading-snug">
                          {book.title}
                        </h3>
                        {settings.showHebrewCues && (
                          <p className="text-xs text-[#3E635B] rtl-cue">
                            {book.hebrewTitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => openBook(book)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-white font-display font-bold text-base shadow-sm cursor-pointer transition-transform active:scale-95"
                        style={{ backgroundColor: book.accentColor }}
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>{completed ? 'Read Again' : 'Open Story'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Storybook Reader */}
        {stage === 'reading' && selectedBook && currentPage && (
          <div className="bg-white/96 rounded-3xl border-2 border-[#D8E6DF] shadow-xl overflow-hidden flex flex-col">
            {/* Progress Dots */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6F0EC] bg-[#F9FCFA]">
              <span className="text-xs font-bold uppercase tracking-wide text-[#0D9488] tabular-nums">
                Page {pageIndex + 1} of {selectedBook.pages.length}
              </span>
              <div className="flex items-center gap-2" aria-hidden="true">
                {selectedBook.pages.map((p, idx) => (
                  <span
                    key={p.id}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === pageIndex
                        ? 'w-8 bg-[#0D9488]'
                        : idx < pageIndex
                          ? 'w-2.5 bg-emerald-400'
                          : 'w-2.5 bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 md:p-7 items-center">
              {/* Illustration & Page Scene Tokens */}
              <div className="lg:col-span-5 flex flex-col gap-3">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D8E6DF] shadow-xs bg-[#F4F8F6]">
                  <img
                    src={selectedBook.coverImage}
                    alt={`${selectedBook.title} illustration`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div
                  className="rounded-2xl border border-[#D8E6DF] p-3 flex items-center justify-around gap-2"
                  style={{ backgroundColor: currentPage.accentBg }}
                >
                  {currentPage.sceneTokens.map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => {
                        playSfx('tap', settings.sfxEnabled);
                        speakEnglish(tok, {
                          enabled: settings.speechEnabled,
                          accent: settings.accent,
                          rate: STORY_WORD_RATE,
                        });
                      }}
                      aria-label={`Hear story picture word ${tok}`}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl bg-white/85 hover:bg-white border border-white shadow-2xs cursor-pointer transition-transform active:scale-95"
                    >
                      <VisualToken visualId={tok} size="small" className="!w-11 !h-11" />
                      <span className="text-xs font-display font-bold text-[#16302B] ltr-strict">
                        {tok}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tap-to-Hear Sentence & Controls */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => readWholePage(false)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm cursor-pointer shadow-xs transition-transform active:scale-95"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Read Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => readWholePage(true)}
                    aria-label="Read page slowly in Turtle Mode"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-display font-bold text-sm cursor-pointer transition-transform active:scale-95"
                  >
                    <Turtle className="w-4 h-4" />
                    <span>Slow</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEcho((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-display font-bold text-sm cursor-pointer transition-colors ${
                      showEcho
                        ? 'bg-[#0D9488] text-white border-[#0D9488]'
                        : 'bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] border-[#C3DFD5]'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>Say &ldquo;{currentPage.spotlightWord}&rdquo;</span>
                  </button>
                </div>

                {/* Interactive Word Chips */}
                <div>
                  <p className="text-xs font-semibold text-[#3E635B] mb-2">
                    Tap any word to hear it:
                  </p>
                  <div
                    className="ltr-strict flex flex-wrap gap-2.5 p-4 md:p-5 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF]"
                    aria-label="Interactive story sentence"
                  >
                    {pageTokens.map((tok, idx) => {
                      const isActive = activeWordIdx === idx;
                      const isSpotlight =
                        tok.cleanWord.toLowerCase() ===
                        currentPage.spotlightWord.toLowerCase();
                      return (
                        <button
                          key={`${currentPage.id}-${idx}`}
                          type="button"
                          onClick={() => speakSingleWord(tok.cleanWord, idx)}
                          className={`min-h-[44px] px-3 py-1.5 rounded-xl font-display text-xl md:text-2xl font-bold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#0D9488] text-white scale-105 shadow-md ring-2 ring-[#0D9488]/30'
                              : isSpotlight
                                ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300'
                                : 'bg-white hover:bg-[#E2F1EB] text-[#16302B] border border-[#D8E6DF]'
                          }`}
                        >
                          {tok.display}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {settings.showHebrewCues && (
                  <p className="text-sm md:text-base text-[#3E635B] rtl-cue bg-white px-4 py-2.5 rounded-xl border border-[#E6F0EC]">
                    {currentPage.hebrewTranslation}
                  </p>
                )}

                {showEcho && (
                  <EchoChallenge
                    targetText={currentPage.spotlightWord}
                    accent={settings.accent}
                    speechEnabled={settings.speechEnabled}
                    sfxEnabled={settings.sfxEnabled}
                    showHebrewCues={settings.showHebrewCues}
                    onClose={() => setShowEcho(false)}
                  />
                )}

                {/* Page Navigation */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6F0EC]">
                  <button
                    type="button"
                    onClick={handlePrevPage}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-sm cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{pageIndex === 0 ? 'All Books' : 'Back'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPage}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-base shadow-sm cursor-pointer transition-transform active:scale-95"
                  >
                    <span>
                      {pageIndex < selectedBook.pages.length - 1
                        ? 'Next Page'
                        : 'Story Check'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick 2-Question Story Check */}
        {stage === 'quiz' && selectedBook && currentQuiz && (
          <div className="max-w-2xl mx-auto w-full bg-white/96 rounded-3xl border-2 border-[#D8E6DF] shadow-xl p-6 md:p-8 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-[#0D9488]">
                Story Check · Question {quizIndex + 1} of {selectedBook.quiz.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(currentQuiz.prompt, {
                    enabled: settings.speechEnabled,
                    accent: settings.accent,
                    rate: STORY_READ_RATE,
                  })
                }
                aria-label="Read story question aloud"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Question</span>
              </button>
            </div>

            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[#16302B] ltr-strict">
                {currentQuiz.prompt}
              </h2>
              {settings.showHebrewCues && (
                <p className="text-sm text-[#3E635B] rtl-cue mt-1">
                  {currentQuiz.hebrewHint}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {currentQuiz.options.map((opt) => {
                const isSolved =
                  quizFeedback === 'correct' && opt.id === currentQuiz.correctOptionId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAnswerQuiz(opt.id)}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2.5 cursor-pointer transition-all active:scale-95 ${
                      isSolved
                        ? 'bg-emerald-50 border-[#10B981] text-[#065F46] scale-105 shadow-md'
                        : 'bg-[#F9FCFA] hover:bg-white border-[#D8E6DF] hover:border-[#0D9488] text-[#16302B]'
                    }`}
                  >
                    {opt.visualId && <VisualToken visualId={opt.visualId} />}
                    <span className="font-display text-lg font-bold ltr-strict">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {quizFeedback === 'wrong' && (
              <p className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 animate-gentle-nudge">
                Almost! Think back to the story and try another picture!
              </p>
            )}
          </div>
        )}

        {/* Story Complete Celebration */}
        {stage === 'complete' && selectedBook && (
          <div className="max-w-xl mx-auto w-full bg-white/96 rounded-3xl border-2 border-[#C3DFD5] shadow-xl p-7 text-center flex flex-col items-center gap-5 animate-pop-celebrate">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold text-[#16302B]">
                Story Complete!
              </h2>
              <p className="text-sm text-[#3E635B] mt-1">
                You read <strong>{selectedBook.title}</strong> and answered every question!
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 font-display font-bold text-xl tabular-nums">
              <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
              <span>+{lastReward?.starsAwarded ?? selectedBook.rewardStars} Stars Earned!</span>
            </div>

            {lastReward && lastReward.newlyUnlockedBadges.length > 0 && (
              <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[#047857] text-sm font-bold">
                New Explorer Badge Unlocked:{' '}
                {lastReward.newlyUnlockedBadges
                  .map(
                    (id) =>
                      BADGE_DEFINITIONS.find((b) => b.id === id)?.title ?? id
                  )
                  .join(', ')}
                !
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-2">
              <button
                type="button"
                onClick={() => openBook(selectedBook)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-display font-bold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Read Again</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStage('shelf');
                  setSelectedBook(null);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>More Stories</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
