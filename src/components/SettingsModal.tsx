import React, { useState } from 'react';
import { Check, RotateCcw, Volume2, X } from 'lucide-react';
import { LETTERS_DATA, VOCAB_CATEGORIES_META } from '../data/curriculum';
import {
  DifficultyMode,
  GameSettings,
  LetterGroupId,
  SpeechAccent,
  VocabCategory,
} from '../types/game';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const LETTER_GROUP_OPTIONS: { id: LetterGroupId; label: string }[] = [
  { id: 'all', label: 'All 26 Letters (A–Z)' },
  { id: 'group1', label: 'Group 1: A, B, C, D, M, P, S, T' },
  { id: 'group2', label: 'Group 2: E, F, G, H, I, L, N, R' },
  { id: 'group3', label: 'Group 3: J, K, O, Q, U, V, W, X, Y, Z' },
  { id: 'custom', label: 'Custom Letters' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleCustomLetter = (upper: string) => {
    const exists = settings.customLetters.includes(upper);
    const next = exists
      ? settings.customLetters.filter((l) => l !== upper)
      : [...settings.customLetters, upper];
    onUpdateSettings({
      ...settings,
      letterGroup: 'custom',
      customLetters: next.length >= 1 ? next : [upper],
    });
  };

  const toggleCategory = (cat: VocabCategory) => {
    const exists = settings.enabledCategories.includes(cat);
    const next = exists
      ? settings.enabledCategories.filter((c) => c !== cat)
      : [...settings.enabledCategories, cat];
    onUpdateSettings({
      ...settings,
      enabledCategories: next.length >= 1 ? next : [cat],
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#16302B]/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Teacher and Parent Settings"
    >
      <div className="bg-white w-full max-w-2xl rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16302B]">
              Teacher / Parent Settings
            </h2>
            <p className="text-xs text-[#3E635B] rtl-cue">
              הגדרות מורה והורה · התאמת רמה, שמע ואותיות
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {/* Audio & Language Cues */}
          <section className="flex flex-col gap-3">
            <h3 className="font-display font-bold text-base text-[#16302B] flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#0284C7]" />
              <span>Audio &amp; Cues</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    speechEnabled: !settings.speechEnabled,
                  })
                }
                aria-pressed={settings.speechEnabled}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  settings.speechEnabled
                    ? 'bg-emerald-50 border-[#10B981] text-[#16302B]'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-sm font-bold">English Voice</div>
                <div className="text-xs mt-0.5">
                  {settings.speechEnabled ? 'On' : 'Off'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    sfxEnabled: !settings.sfxEnabled,
                  })
                }
                aria-pressed={settings.sfxEnabled}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  settings.sfxEnabled
                    ? 'bg-emerald-50 border-[#10B981] text-[#16302B]'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-sm font-bold">Sound Effects</div>
                <div className="text-xs mt-0.5">
                  {settings.sfxEnabled ? 'On' : 'Off'}
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    showHebrewCues: !settings.showHebrewCues,
                  })
                }
                aria-pressed={settings.showHebrewCues}
                className={`p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  settings.showHebrewCues
                    ? 'bg-emerald-50 border-[#10B981] text-[#16302B]'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-sm font-bold">Hebrew Micro-Cues</div>
                <div className="text-xs mt-0.5">
                  {settings.showHebrewCues ? 'Shown' : 'Hidden'}
                </div>
              </button>
            </div>

            {/* Speech Accent */}
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#3E635B]">
                Voice Accent:
              </span>
              {(['en-US', 'en-GB'] as SpeechAccent[]).map((accent) => (
                <button
                  key={accent}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, accent })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    settings.accent === accent
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-white text-[#16302B] border-[#D8E6DF]'
                  }`}
                >
                  {accent === 'en-US' ? 'American (en-US)' : 'British (en-GB)'}
                </button>
              ))}
            </div>
          </section>

          {/* Difficulty Mode */}
          <section className="flex flex-col gap-2.5">
            <h3 className="font-display font-bold text-base text-[#16302B]">
              Difficulty Level
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'easy',
                    title: 'Easy (Guided)',
                    desc: '4 answer choices + first letter scaffold in Word Builder',
                  },
                  {
                    id: 'challenge',
                    title: 'Challenge',
                    desc: '6 answer choices + spell full words from scratch',
                  },
                ] as { id: DifficultyMode; title: string; desc: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, difficulty: mode.id })
                  }
                  className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer transition-colors ${
                    settings.difficulty === mode.id
                      ? 'bg-emerald-50 border-[#0D9488] text-[#16302B]'
                      : 'bg-white border-[#D8E6DF] text-[#3E635B]'
                  }`}
                >
                  <div className="font-display font-bold text-sm">
                    {mode.title}
                  </div>
                  <div className="text-xs mt-1">{mode.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Letter Focus Set */}
          <section className="flex flex-col gap-2.5">
            <h3 className="font-display font-bold text-base text-[#16302B]">
              Letter Set Focus
            </h3>
            <div className="flex flex-wrap gap-2">
              {LETTER_GROUP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, letterGroup: opt.id })
                  }
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    settings.letterGroup === opt.id
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-white text-[#16302B] border-[#D8E6DF] hover:bg-[#F0F7F4]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {settings.letterGroup === 'custom' && (
              <div className="p-3 rounded-2xl bg-[#F4F8F6] border border-[#D8E6DF] mt-1">
                <p className="text-xs text-[#3E635B] mb-2">
                  Pick at least 4 letters to practice:
                </p>
                <div className="ltr-strict flex flex-wrap gap-1.5">
                  {LETTERS_DATA.map((item) => {
                    const selected = settings.customLetters.includes(item.upper);
                    return (
                      <button
                        key={item.upper}
                        type="button"
                        onClick={() => toggleCustomLetter(item.upper)}
                        className={`w-9 h-9 rounded-lg font-display font-bold text-sm border cursor-pointer ${
                          selected
                            ? 'bg-[#0D9488] text-white border-[#0D9488]'
                            : 'bg-white text-[#16302B] border-[#D8E6DF]'
                        }`}
                      >
                        {item.upper}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Vocabulary Topics */}
          <section className="flex flex-col gap-2.5">
            <h3 className="font-display font-bold text-base text-[#16302B]">
              Vocabulary Topics
            </h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(VOCAB_CATEGORIES_META) as VocabCategory[]).map(
                (cat) => {
                  const active = settings.enabledCategories.includes(cat);
                  const meta = VOCAB_CATEGORIES_META[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        active
                          ? 'bg-[#0284C7] text-white border-[#0284C7]'
                          : 'bg-white text-[#3E635B] border-[#D8E6DF]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                      <span>{meta.label}</span>
                    </button>
                  );
                }
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Stars</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-rose-800">
                Reset all stars?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
          >
            Save &amp; Done
          </button>
        </div>
      </div>
    </div>
  );
};
