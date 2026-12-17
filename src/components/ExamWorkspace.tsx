import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Headphones,
  LayoutGrid,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ExamSession,
  MAX_AUDIO_REPLAYS,
  Question,
  QuestionPart,
} from '../types/exam';
import {
  SpeechSpeedRate,
  isSpeechSupported,
  speakEnglish,
  stopSpeech,
} from '../utils/speech';
import { OptionVisualPreview, VisualStimulus } from './VisualStimulus';

interface ExamWorkspaceProps {
  session: ExamSession;
  answers: Record<number, string>;
  playCounts: Record<number, number>;
  remainingSeconds: number;
  speechRate: SpeechSpeedRate;
  usedFallbackNotice: boolean;
  onSelectAnswer: (questionId: number, option: string) => void;
  onIncrementPlayCount: (questionId: number) => void;
  onChangeSpeechRate: (rate: SpeechSpeedRate) => void;
  onSubmitExam: (autoSubmitted: boolean) => void;
  onExitExam: () => void;
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const ExamWorkspace: React.FC<ExamWorkspaceProps> = ({
  session,
  answers,
  playCounts,
  remainingSeconds,
  speechRate,
  usedFallbackNotice,
  onSelectAnswer,
  onIncrementPlayCount,
  onChangeSpeechRate,
  onSubmitExam,
  onExitExam,
}) => {
  const allQuestions: Question[] = [
    ...session.pgQuestions,
    ...session.listeningQuestions,
  ];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsFailed, setTtsFailed] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);

  const browserSupportsSpeech = isSpeechSupported();
  const speechAvailable = browserSupportsSpeech && !ttsFailed;
  const currentQuestion = allQuestions[currentIndex];
  const currentPart: QuestionPart = currentQuestion.part;

  const answeredCount = allQuestions.filter((q) => Boolean(answers[q.id])).length;
  const unansweredCount = allQuestions.length - answeredCount;
  const isTimeWarning = remainingSeconds <= 300; // <= 5 minutes per BL-02
  const isTimeCritical = remainingSeconds <= 60;

  useEffect(() => {
    stopSpeech();
    setIsSpeaking(false);
    setTtsFailed(false);
  }, [currentIndex, session.id]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleSwitchPart = (part: QuestionPart) => {
    if (part === 'pg') {
      setCurrentIndex(0);
    } else {
      setCurrentIndex(session.pgQuestions.length);
    }
  };

  const handlePlayAudio = () => {
    if (currentQuestion.part !== 'listening' || !currentQuestion.audioText) {
      return;
    }

    const used = playCounts[currentQuestion.id] ?? 0;
    if (used >= MAX_AUDIO_REPLAYS) {
      return;
    }

    setTtsFailed(false);

    const started = speakEnglish({
      text: currentQuestion.audioText,
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setTtsFailed(true);
      },
    });

    if (started) {
      onIncrementPlayCount(currentQuestion.id);
    } else {
      setTtsFailed(true);
    }
  };

  const handleAttemptFinish = () => {
    if (unansweredCount > 0) {
      setShowSubmitModal(true);
    } else {
      stopSpeech();
      onSubmitExam(false);
    }
  };

  const usedReplays = playCounts[currentQuestion.id] ?? 0;
  const remainingReplays = Math.max(0, MAX_AUDIO_REPLAYS - usedReplays);
  const isAudioDisabled = remainingReplays <= 0;

  const optionLetters = ['A', 'B', 'C', 'D'];

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#1E293B] flex flex-col">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7DFD1] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 py-2.5 sm:py-3">
          {/* Brand / Exit */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              aria-label="Kembali ke beranda"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
            <span className="font-display text-sm sm:text-base font-semibold text-slate-900 truncate">
              {session.title}
            </span>
          </div>

          {/* Part Switcher (FT-05) */}
          <div
            className="hidden md:flex items-center gap-1 rounded-xl bg-[#F6F1E7] p-1 border border-[#E7DFD1]"
            role="tablist"
            aria-label="Pilih Bagian Ujian"
          >
            <button
              type="button"
              role="tab"
              aria-selected={currentPart === 'pg'}
              onClick={() => handleSwitchPart('pg')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentPart === 'pg'
                  ? 'bg-white text-sky-700 shadow-2xs'
                  : 'text-[#57534E] hover:text-slate-900'
              }`}
            >
              Part 1 · Pilihan Ganda (30)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={currentPart === 'listening'}
              onClick={() => handleSwitchPart('listening')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentPart === 'listening'
                  ? 'bg-white text-rose-700 shadow-2xs'
                  : 'text-[#57534E] hover:text-slate-900'
              }`}
            >
              Part 2 · Listening (15)
            </button>
          </div>

          {/* Timer + Submit */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 sm:px-3.5 sm:py-2 text-sm sm:text-base font-bold tabular-nums transition-colors ${
                isTimeCritical
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : isTimeWarning
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-[#E7DFD1] bg-[#F6F1E7] text-slate-900'
              }`}
              role="timer"
              aria-live="polite"
            >
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
              {isTimeWarning && (
                <span className="hidden lg:inline text-xs font-bold">
                  · Segera Selesai
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAttemptFinish}
              className="inline-flex h-10 sm:h-11 items-center gap-2 rounded-xl bg-emerald-600 px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-white shadow-2xs hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Selesai & Lihat Nilai</span>
              <span className="sm:hidden">Selesai</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Part Switcher & Navigator Toggle */}
      <div className="md:hidden border-b border-[#E7DFD1] bg-[#F6F1E7] px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-[#E7DFD1]">
          <button
            type="button"
            onClick={() => handleSwitchPart('pg')}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
              currentPart === 'pg'
                ? 'bg-sky-600 text-white'
                : 'text-slate-600'
            }`}
          >
            Part 1 (PG)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchPart('listening')}
            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
              currentPart === 'listening'
                ? 'bg-rose-600 text-white'
                : 'text-slate-600'
            }`}
          >
            Part 2 (Listening)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowMobileNav((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7DFD1] bg-white px-3 py-1.5 text-xs font-bold text-slate-800 whitespace-nowrap"
        >
          <LayoutGrid className="h-4 w-4 text-sky-700" aria-hidden="true" />
          <span className="tabular-nums">
            Soal {answeredCount}/{allQuestions.length}
          </span>
        </button>
      </div>

      {/* Main Content Area */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {usedFallbackNotice && (
          <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
            Sesi yang dipilih tidak tersedia, sistem otomatis memuat Sesi 1.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Main Question Stage */}
          <section className="lg:col-span-8 rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-8 shadow-xs space-y-6">
            {/* Clean Unboxed Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DFD1] pb-4 text-xs sm:text-sm font-bold text-[#57534E]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sky-700 tabular-nums">
                  Soal {currentQuestion.id} dari {allQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentPart === 'pg'
                    ? 'Part 1 — Pilihan Ganda'
                    : 'Part 2 — Listening'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Lesson {currentQuestion.lesson}: {currentQuestion.lessonName}
                </span>
              </div>

              {answers[currentQuestion.id] && (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Sudah Dijawab</span>
                </span>
              )}
            </div>

            {/* Question Prompt */}
            <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-slate-900 [text-wrap:balance]">
              {currentQuestion.questionText}
            </h1>

            {/* Part 2 Listening Player (BL-03, FT-04, FT-08) */}
            {currentPart === 'listening' && (
              <div className="rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                      <Headphones className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-base font-semibold text-slate-900">
                        Audio Soal Listening
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#57534E] tabular-nums">
                        {isAudioDisabled
                          ? '0 kesempatan tersisa · Kuota putar habis'
                          : `Sisa kesempatan putar: ${remainingReplays}/${MAX_AUDIO_REPLAYS}`}
                      </p>
                    </div>
                  </div>

                  {/* Speech Speed Toggle (FT-08) */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#57534E]">
                      Kecepatan:
                    </span>
                    <div className="flex items-center rounded-xl bg-white p-1 border border-[#E7DFD1]">
                      <button
                        type="button"
                        onClick={() => onChangeSpeechRate(0.75)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          speechRate === 0.75
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        0.75x Lambat
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeSpeechRate(0.9)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          speechRate === 0.9
                            ? 'bg-sky-600 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        0.9x Normal
                      </button>
                    </div>
                  </div>
                </div>

                {/* Big Touch-Friendly Play Audio Button */}
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    disabled={isAudioDisabled || !browserSupportsSpeech}
                    onClick={handlePlayAudio}
                    className={`inline-flex min-h-[56px] items-center justify-center gap-3 rounded-2xl px-6 py-3 font-display text-lg font-semibold transition-colors whitespace-nowrap ${
                      isAudioDisabled || !browserSupportsSpeech
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-rose-600 text-white hover:bg-rose-700 cursor-pointer shadow-xs'
                    }`}
                  >
                    {isAudioDisabled ? (
                      <VolumeX className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-6 w-6" aria-hidden="true" />
                    )}
                    <span>
                      {isAudioDisabled
                        ? 'Batas Putar Habis (0/3)'
                        : isSpeaking
                        ? 'Sedang Memutar...'
                        : 'Putar Audio'}
                    </span>
                  </button>

                  {isSpeaking && (
                    <span className="text-sm font-bold text-rose-700">
                      Dengarkan dengan saksama...
                    </span>
                  )}
                </div>

                {/* Automatic Fallback Script ONLY if Browser Lacks Web Speech API */}
                {!speechAvailable && currentQuestion.audioText && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-1.5">
                    <p className="text-xs font-bold text-amber-900">
                      Perangkat tidak mendukung audio otomatis — Panduan Bacakan Orang Tua:
                    </p>
                    <p className="font-display text-lg font-medium text-slate-900">
                      “{currentQuestion.audioText}”
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Visual Stimulus (Colors, Shapes, Emoji, Counting Grid) */}
            <VisualStimulus
              visualType={currentQuestion.visualType}
              visualData={currentQuestion.visualData}
            />

            {/* Touch-Friendly Answer Options */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              role="radiogroup"
              aria-label="Pilihan Jawaban"
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = answers[currentQuestion.id] === option;
                const optionVisual = currentQuestion.optionVisuals?.[idx];

                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectAnswer(currentQuestion.id, option)}
                    className={`flex min-h-[68px] items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50 text-slate-900 shadow-xs'
                        : 'border-[#E7DFD1] bg-white text-slate-800 hover:border-sky-300 hover:bg-[#FFFDF7]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold ${
                          isSelected
                            ? 'bg-sky-600 text-white'
                            : 'bg-[#F6F1E7] text-slate-700'
                        }`}
                      >
                        {optionLetters[idx]}
                      </span>

                      {optionVisual && <OptionVisualPreview visual={optionVisual} />}

                      <span className="font-display text-xl font-medium leading-snug break-words">
                        {option}
                      </span>
                    </div>

                    {isSelected && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Prev / Next Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7DFD1] pt-5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap ${
                  currentIndex === 0
                    ? 'border-[#E7DFD1] bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'border-[#E7DFD1] bg-[#F6F1E7] text-slate-800 hover:bg-slate-200/70 cursor-pointer'
                }`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Sebelumnya</span>
              </button>

              {currentIndex < allQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(allQuestions.length - 1, i + 1))
                  }
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-600 px-6 py-2.5 text-sm font-bold text-white shadow-2xs hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Berikutnya</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAttemptFinish}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-2xs hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Selesai & Lihat Nilai</span>
                </button>
              )}
            </div>
          </section>

          {/* Right Question Navigator Panel */}
          <aside
            className={`lg:col-span-4 rounded-3xl border border-[#E7DFD1] bg-white p-5 sm:p-6 shadow-xs space-y-5 ${
              showMobileNav ? 'block' : 'hidden lg:block'
            }`}
            aria-label="Navigasi Nomor Soal"
          >
            <div className="flex items-center justify-between border-b border-[#E7DFD1] pb-3">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Navigasi Soal
              </h2>
              <span className="text-xs font-bold text-[#57534E] tabular-nums">
                Terjawab {answeredCount}/{allQuestions.length}
              </span>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#57534E]">
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-sm bg-sky-600 inline-block" />
                <span>Aktif</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-sm bg-emerald-100 border border-emerald-400 inline-block" />
                <span>Dijawab</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-sm bg-[#F6F1E7] border border-[#E7DFD1] inline-block" />
                <span>Kosong</span>
              </div>
            </div>

            {/* Part 1 Grid (1-30) */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-700">
                Part 1 · Pilihan Ganda (1–30)
              </p>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                {session.pgQuestions.map((q, idx) => {
                  const isActive = currentIndex === idx;
                  const isAnswered = Boolean(answers[q.id]);

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentIndex(idx);
                        setShowMobileNav(false);
                      }}
                      className={`flex h-10 items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        isActive
                          ? 'border-sky-700 bg-sky-600 text-white shadow-2xs'
                          : isAnswered
                          ? 'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200/70'
                          : 'border-[#E7DFD1] bg-[#F6F1E7] text-slate-700 hover:bg-slate-200/60'
                      }`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Part 2 Grid (31-45) */}
            <div className="space-y-2.5 border-t border-[#E7DFD1] pt-4">
              <p className="text-xs font-bold text-slate-700">
                Part 2 · Listening TTS (31–45)
              </p>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                {session.listeningQuestions.map((q, idx) => {
                  const globalIdx = session.pgQuestions.length + idx;
                  const isActive = currentIndex === globalIdx;
                  const isAnswered = Boolean(answers[q.id]);

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentIndex(globalIdx);
                        setShowMobileNav(false);
                      }}
                      className={`flex h-10 items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        isActive
                          ? 'border-sky-700 bg-sky-600 text-white shadow-2xs'
                          : isAnswered
                          ? 'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200/70'
                          : 'border-[#E7DFD1] bg-[#F6F1E7] text-slate-700 hover:bg-slate-200/60'
                      }`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Submit Warning Modal (when unanswered > 0) */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-7 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2
                  id="submit-modal-title"
                  className="font-display text-xl font-semibold text-slate-900"
                >
                  Masih Ada Soal Kosong
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              Masih terdapat{' '}
              <strong className="text-slate-900 tabular-nums">
                {unansweredCount} soal
              </strong>{' '}
              yang belum dijawab. Apakah Anda ingin kembali mengecek atau langsung
              mengumpulkan ujian sekarang?
            </p>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="min-h-[46px] rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-200/70 cursor-pointer"
              >
                Cek Jawaban Lagi
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  stopSpeech();
                  onSubmitExam(false);
                }}
                className="min-h-[46px] rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Ya, Selesai & Lihat Nilai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-7 shadow-lg space-y-5">
            <h2
              id="exit-modal-title"
              className="font-display text-xl font-semibold text-slate-900"
            >
              Keluar dari Simulasi?
            </h2>
            <p className="text-sm sm:text-base text-[#57534E]">
              Jawaban pada sesi ini belum dinilai dan akan direset jika Anda kembali ke
              beranda.
            </p>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="min-h-[46px] rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-200/70 cursor-pointer"
              >
                Lanjutkan Ujian
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitModal(false);
                  stopSpeech();
                  onExitExam();
                }}
                className="min-h-[46px] rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                Keluar ke Beranda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
