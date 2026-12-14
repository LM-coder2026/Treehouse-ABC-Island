import React from 'react';
import { Award, Download, Printer, Star, X } from 'lucide-react';
import { PET_SPECIES_META, getPetStageInfo } from '../game/pet';
import { ProgressState } from '../types/game';
import { PetAvatar } from './PetAvatar';

interface CertificateModalProps {
  progress: ProgressState;
  showHebrewCues: boolean;
  onUpdateStudentName: (name: string) => void;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  progress,
  showHebrewCues,
  onUpdateStudentName,
  onClose,
}) => {
  const stageInfo = getPetStageInfo(progress.totalStars);
  const displayName = progress.studentName.trim() || 'Super Explorer';
  const petLabel =
    stageInfo.stage === 0
      ? 'Mystery Egg'
      : PET_SPECIES_META[progress.pet.species].label;
  const todayLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background paper
    ctx.fillStyle = '#FDFCF7';
    ctx.fillRect(0, 0, 1200, 840);

    // Outer & inner decorative borders
    ctx.strokeStyle = '#0D9488';
    ctx.lineWidth = 18;
    ctx.strokeRect(28, 28, 1144, 784);
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(50, 50, 1100, 740);

    // Header
    ctx.fillStyle = '#0D9488';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TREEHOUSE ABC ISLAND', 600, 120);

    ctx.fillStyle = '#16302B';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('Certificate of Achievement', 600, 190);

    ctx.fillStyle = '#3E635B';
    ctx.font = '26px sans-serif';
    ctx.fillText('This proud award is presented to', 600, 265);

    // Student Name
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText(displayName, 600, 355);

    ctx.strokeStyle = '#D8E6DF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(280, 380);
    ctx.lineTo(920, 380);
    ctx.stroke();

    // Summary stats
    ctx.fillStyle = '#16302B';
    ctx.font = '26px sans-serif';
    ctx.fillText(
      `For wonderful English practice in Letters, Phonics, Vocabulary, Listening & Spelling!`,
      600,
      445
    );

    // Stat boxes
    const boxes = [
      { label: 'TOTAL STARS', value: `${progress.totalStars}` },
      { label: 'PET COMPANION', value: `${petLabel} (Stage ${stageInfo.stage})` },
      {
        label: 'PRACTICED',
        value: `${progress.masteredLetters.length} Letters · ${progress.masteredWords.length} Words`,
      },
    ];
    boxes.forEach((b, idx) => {
      const bx = 135 + idx * 320;
      ctx.fillStyle = '#F0F7F4';
      ctx.strokeStyle = '#C3DFD5';
      ctx.lineWidth = 2;
      ctx.fillRect(bx, 500, 290, 125);
      ctx.strokeRect(bx, 500, 290, 125);

      ctx.fillStyle = '#3E635B';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(b.label, bx + 145, 540);

      ctx.fillStyle = '#16302B';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(b.value, bx + 145, 588);
    });

    // Footer seal
    ctx.fillStyle = '#3E635B';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Awarded on ${todayLabel} · Signed: Ollie the Owl`, 600, 725);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'treehouse-abc-certificate.png';
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#16302B]/55 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="My Achievement Certificate"
    >
      <div className="bg-white w-full max-w-3xl rounded-3xl border border-[#D8E6DF] shadow-xl flex flex-col max-h-[92vh] print:max-h-none print:shadow-none print:border-0">
        {/* Modal Controls (hidden on print) */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6F0EC] print:hidden">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#16302B]">
              My Achievement Certificate
            </h2>
            {showHebrewCues && (
              <p className="text-xs text-[#3E635B] rtl-cue">
                תעודת הצלחה להדפסה או שמירה
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] text-[#16302B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Name Entry + Certificate Preview */}
        <div className="p-5 md:p-6 overflow-y-auto flex flex-col gap-5 print:p-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 print:hidden">
            <label
              htmlFor="certificate-student-name"
              className="text-sm font-bold text-[#16302B] shrink-0"
            >
              Student Name:
            </label>
            <input
              id="certificate-student-name"
              type="text"
              maxLength={32}
              value={progress.studentName}
              onChange={(e) => onUpdateStudentName(e.target.value)}
              placeholder="Type your name here..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#D8E6DF] bg-[#F9FCFA] text-[#16302B] font-semibold text-base focus:outline-2 focus:outline-[#0D9488]"
            />
          </div>

          {/* Printable Certificate Canvas */}
          <div
            id="printable-certificate"
            className="relative rounded-3xl border-8 border-[#0D9488] bg-[#FDFCF7] p-6 md:p-8 text-center shadow-sm print:rounded-none"
          >
            <div className="rounded-2xl border-2 border-amber-400 p-5 md:p-7 flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0D9488]">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Treehouse ABC Island</span>
                <Award className="w-4 h-4 text-amber-500" />
              </div>

              <h3 className="font-display text-3xl md:text-4xl font-bold text-[#16302B]">
                Certificate of Achievement
              </h3>

              <p className="text-sm text-[#3E635B]">
                This proud award is presented to
              </p>

              <div className="font-display text-3xl md:text-5xl font-bold text-[#0F766E] border-b-2 border-[#D8E6DF] pb-2 px-8 min-w-[240px]">
                {displayName}
              </div>

              <p className="text-sm text-[#3E635B] max-w-lg leading-relaxed">
                For wonderful English practice across Letters, Phonics, Everyday Words, Listening, and Word Building!
              </p>

              {/* Pet + Stats Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-2">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center">
                  <div className="text-xs font-bold text-amber-900 uppercase">
                    Stars Earned
                  </div>
                  <div className="font-display text-3xl font-bold text-amber-900 tabular-nums flex items-center gap-1 mt-1">
                    <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
                    <span>{progress.totalStars}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F0F7F4] border border-[#D8E6DF] flex items-center justify-center gap-3">
                  <PetAvatar
                    pet={progress.pet}
                    totalStars={progress.totalStars}
                    size="sm"
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-[#3E635B] uppercase">
                      Pet Buddy
                    </div>
                    <div className="font-display font-bold text-sm text-[#16302B]">
                      {petLabel}
                    </div>
                    <div className="text-xs text-[#0D9488] font-semibold">
                      Stage {stageInfo.stage} · {stageInfo.title}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex flex-col items-center justify-center">
                  <div className="text-xs font-bold text-sky-900 uppercase">
                    Practiced
                  </div>
                  <div className="font-display text-lg font-bold text-sky-950 tabular-nums mt-1">
                    {progress.masteredLetters.length} Letters · {progress.masteredWords.length} Words
                  </div>
                </div>
              </div>

              {/* Practiced Words / Letters Preview */}
              {(progress.masteredLetters.length > 0 ||
                progress.masteredWords.length > 0) && (
                <div className="text-xs text-[#3E635B] ltr-strict pt-1">
                  <strong>Highlights:</strong>{' '}
                  {[
                    ...progress.masteredLetters.slice(0, 8),
                    ...progress.masteredWords.slice(0, 8),
                  ].join(' · ')}
                </div>
              )}

              {/* Owl Seal & Date */}
              <div className="flex items-center justify-between w-full pt-4 mt-1 border-t border-[#E6F0EC] text-xs text-[#3E635B]">
                <span>Date: {todayLabel}</span>
                <div className="flex items-center gap-2 font-semibold text-[#16302B]">
                  <img
                    src="./src/assets/images/mascot_owl_1796915616053.jpg"
                    alt="Ollie the Owl Seal"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-amber-300"
                  />
                  <span>Signed: Ollie the Owl</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions (hidden on print) */}
        <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 border-t border-[#E6F0EC] bg-[#F9FCFA] rounded-b-3xl print:hidden">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F0F7F4] hover:bg-[#E2F1EB] border border-[#D8E6DF] text-[#16302B] font-semibold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0D9488]" />
            <span>Save Image</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-display font-bold text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Certificate</span>
          </button>
        </div>
      </div>
    </div>
  );
};
