import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Headphones,
  Home,
  ListChecks,
  RefreshCw,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  ExamScoreSummary,
  ExamSession,
  LessonNumber,
  Question,
  formatScore,
} from '../types/exam';
import { isSpeechSupported, speakEnglish } from '../utils/speech';
import { VisualStimulus } from './VisualStimulus';

interface ResultViewProps {
  session: ExamSession;
  otherSession: ExamSession;
  answers: Record<number, string>;
  summary: ExamScoreSummary;
  elapsedSeconds: number;
  autoSubmitted: boolean;
  onTryOtherSession: (sessionId: number) => void;
  onBackToHome: () => void;
}

type ReviewFilter = 'all' | 'incorrect';

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} menit ${secs} detik`;
}

export const ResultView: React.FC<ResultViewProps> = ({
  session,
  otherSession,
  answers,
  summary,
  elapsedSeconds,
  autoSubmitted,
  onTryOtherSession,
  onBackToHome,
}) => {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [lessonFilter, setLessonFilter] = useState<LessonNumber | 'all'>('all');

  const allQuestions: Question[] = useMemo(
    () => [...session.pgQuestions, ...session.listeningQuestions],
    [session]
  );

  const incorrectCount = useMemo(
    () => allQuestions.filter((q) => answers[q.id] !== q.correctAnswer).length,
    [allQuestions, answers]
  );

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (reviewFilter === 'incorrect' && answers[q.id] === q.correctAnswer) {
        return false;
      }
      if (lessonFilter !== 'all' && q.lesson !== lessonFilter) {
        return false;
      }
      return true;
    });
  }, [allQuestions, answers, reviewFilter, lessonFilter]);

  const handleReviewAudio = (text: string) => {
    if (isSpeechSupported()) {
      speakEnglish({ text, rate: 0.75 });
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#1E293B]">
      {/* Header */}
      <header className="border-b border-[#E7DFD1] bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <span className="font-display text-lg font-semibold text-slate-900 whitespace-nowrap shrink-0">
            Laporan Hasil Ujian
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-4 py-2 text-sm font-bold text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Beranda</span>
            </button>
            <button
              type="button"
              onClick={() => onTryOtherSession(otherSession.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Coba Sesi Lain</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 sm:py-10 space-y-10">
        {/* Auto-Submit Notice if Timer Reached 00:00 */}
        {autoSubmitted && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 flex items-center gap-3 text-amber-900 font-semibold text-sm sm:text-base">
            <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Waktu ujian 60 menit telah habis. Seluruh jawaban telah otomatis disimpan dan
              dinilai oleh sistem.
            </span>
          </div>
        )}

        {/* Top Summary Header */}
        <section className="space-y-2">
          <p className="text-sm font-bold text-sky-700">
            {session.title} · Waktu Pengerjaan: {formatElapsed(elapsedSeconds)} · Dijawab{' '}
            {summary.answeredCount}/{summary.totalQuestions} soal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900">
            Rekap Nilai & Evaluasi Per Lesson
          </h1>
        </section>

        {/* 3 Separate Score Cards (BL-04, FT-06) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* Card 1: PG Score (60%) */}
          <article className="rounded-3xl border border-[#E7DFD1] bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-sky-700 font-bold text-sm">
                <ListChecks className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Skor Pilihan Ganda</span>
              </div>
              <span className="text-xs font-bold text-[#57534E]">Bobot 60%</span>
            </div>
            <div>
              <p className="font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums">
                {formatScore(summary.pgScore)}
                <span className="text-xl font-medium text-[#57534E]"> / 100</span>
              </p>
              <p className="mt-2 text-sm font-semibold text-[#57534E] tabular-nums">
                Benar {summary.correctPG} dari {summary.totalPG} soal Part 1
              </p>
            </div>
          </article>

          {/* Card 2: Listening Score (40%) */}
          <article className="rounded-3xl border border-[#E7DFD1] bg-white p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-rose-700 font-bold text-sm">
                <Headphones className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Skor Listening</span>
              </div>
              <span className="text-xs font-bold text-[#57534E]">Bobot 40%</span>
            </div>
            <div>
              <p className="font-display text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums">
                {formatScore(summary.listeningScore)}
                <span className="text-xl font-medium text-[#57534E]"> / 100</span>
              </p>
              <p className="mt-2 text-sm font-semibold text-[#57534E] tabular-nums">
                Benar {summary.correctListening} dari {summary.totalListening} soal Part 2
              </p>
            </div>
          </article>

          {/* Card 3: Weighted Final Score */}
          <article className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/70 p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-emerald-800 font-bold text-sm">
                <Award className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Nilai Akhir Berbobot</span>
              </div>
              <span className="text-xs font-bold text-emerald-800">Skala 0–100</span>
            </div>
            <div>
              <p className="font-display text-4xl sm:text-5xl font-bold text-emerald-950 tabular-nums">
                {formatScore(summary.finalScore)}
                <span className="text-xl font-medium text-emerald-800"> / 100</span>
              </p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-emerald-900 tabular-nums">
                ({formatScore(summary.pgScore)} × 60%) + ({formatScore(summary.listeningScore)} × 40%)
              </p>
            </div>
          </article>
        </section>

        {/* Lesson 1-6 Mastery Breakdown (BL-05, FT-07) */}
        <section className="rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Analisis Penguasaan per Lesson (Lesson 1–6)
            </h2>
            <p className="text-sm text-[#57534E]">
              Gabungan soal Pilihan Ganda dan Listening per materi untuk membantu orang tua
              menentukan fokus latihan sebelum hari Sabtu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.lessonBreakdown.map((item) => {
              const barColor =
                item.status === 'good'
                  ? 'bg-emerald-500'
                  : item.status === 'fair'
                  ? 'bg-amber-400'
                  : 'bg-rose-500';

              const statusTextColor =
                item.status === 'good'
                  ? 'text-emerald-800'
                  : item.status === 'fair'
                  ? 'text-amber-800'
                  : 'text-rose-800';

              return (
                <div
                  key={item.lesson}
                  className="rounded-2xl border border-[#E7DFD1] bg-[#FFFDF7] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#57534E] tabular-nums">
                        Lesson {item.lesson}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-slate-900">
                        {item.lessonLabelId}
                      </h3>
                    </div>
                    <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      {item.percentage}%
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E7DFD1]">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  {/* Explicit Dual-Coded Status + Count */}
                  <div className="flex items-center justify-between text-xs font-bold pt-0.5">
                    <span className="text-[#57534E] tabular-nums">
                      Benar {item.correct} dari {item.total} soal
                    </span>
                    <span className={`inline-flex items-center gap-1.5 ${statusTextColor}`}>
                      {item.status === 'good' && (
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      {item.status === 'fair' && (
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      {item.status === 'needs_review' && (
                        <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{item.statusLabel}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Answer Review & Parent Guide (FT-07) */}
        <section className="rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E7DFD1] pb-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Pembahasan & Kunci Jawaban
              </h2>
              <p className="text-sm text-[#57534E]">
                Tinjau seluruh soal beserta transkrip audio Listening dan catatan belajar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Filter Correctness */}
              <div className="flex items-center rounded-xl bg-[#F6F1E7] p-1 border border-[#E7DFD1]">
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    reviewFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-[#57534E] hover:text-slate-900'
                  }`}
                >
                  Semua ({allQuestions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('incorrect')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    reviewFilter === 'incorrect'
                      ? 'bg-white text-rose-700 shadow-2xs'
                      : 'text-[#57534E] hover:text-slate-900'
                  }`}
                >
                  Salah / Kosong ({incorrectCount})
                </button>
              </div>

              {/* Filter by Lesson */}
              <select
                value={lessonFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setLessonFilter(val === 'all' ? 'all' : (Number(val) as LessonNumber));
                }}
                aria-label="Filter berdasarkan Lesson"
                className="rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="all">Semua Lesson (1–6)</option>
                <option value="1">Lesson 1: Colors</option>
                <option value="2">Lesson 2: Numbers</option>
                <option value="3">Lesson 3: Alphabet</option>
                <option value="4">Lesson 4: Shapes</option>
                <option value="5">Lesson 5: Days of the Week</option>
                <option value="6">Lesson 6: Fruits</option>
              </select>
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl bg-[#F6F1E7] p-8 text-center space-y-2">
              <CheckCircle2
                className="mx-auto h-10 w-10 text-emerald-600"
                aria-hidden="true"
              />
              <p className="font-display text-lg font-semibold text-slate-900">
                Tidak ada soal yang salah pada filter ini!
              </p>
              <p className="text-sm text-[#57534E]">
                Hebat! Semua soal pada kategori ini sudah dijawab dengan benar.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E7DFD1]">
              {filteredQuestions.map((q) => {
                const userAnswer = answers[q.id];
                const isCorrect = userAnswer === q.correctAnswer;
                const isUnanswered = !userAnswer;

                return (
                  <article key={q.id} className="py-6 first:pt-2 last:pb-2 space-y-4">
                    {/* Metadata + Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                      <div className="flex flex-wrap items-center gap-2 text-[#57534E]">
                        <span className="text-slate-900 tabular-nums">Soal #{q.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {q.part === 'pg' ? 'Part 1 (PG)' : 'Part 2 (Listening)'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Lesson {q.lesson}: {q.lessonName}
                        </span>
                      </div>

                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Benar</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-rose-700">
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                          <span>{isUnanswered ? 'Tidak Dijawab' : 'Kurang Tepat'}</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      <div
                        className={
                          q.visualType !== 'none' ? 'md:col-span-8 space-y-3' : 'md:col-span-12 space-y-3'
                        }
                      >
                        <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
                          {q.questionText}
                        </h3>

                        {/* Full Listening Transcript & Replay in Review Mode */}
                        {q.part === 'listening' && q.audioText && (
                          <div className="rounded-2xl border border-[#E7DFD1] bg-[#F6F1E7] p-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <p className="text-xs font-bold text-[#57534E]">
                                Transkrip Audio Listening:
                              </p>
                              <p className="font-semibold text-slate-900">
                                “{q.audioText}”
                              </p>
                            </div>
                            {isSpeechSupported() && (
                              <button
                                type="button"
                                onClick={() => handleReviewAudio(q.audioText!)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E7DFD1] px-3 py-2 text-xs font-bold text-slate-800 hover:bg-sky-50 hover:text-sky-700 transition-colors cursor-pointer shrink-0"
                              >
                                <Volume2 className="h-4 w-4" aria-hidden="true" />
                                <span>Putar Ulang</span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* Answers Comparison */}
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                          <div>
                            <span className="text-[#57534E] font-semibold">
                              Jawaban Anak:{' '}
                            </span>
                            <span
                              className={`font-bold ${
                                isCorrect ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {userAnswer ?? '— (Kosong)'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#57534E] font-semibold">
                              Kunci Jawaban:{' '}
                            </span>
                            <span className="font-bold text-emerald-700">
                              {q.correctAnswer}
                            </span>
                          </div>
                        </div>

                        {/* Pedagogical Explanation */}
                        <p className="text-sm text-[#57534E] leading-relaxed">
                          <strong className="text-slate-800">Pembahasan: </strong>
                          {q.explanation}
                        </p>
                      </div>

                      {q.visualType !== 'none' && (
                        <div className="md:col-span-4">
                          <VisualStimulus
                            visualType={q.visualType}
                            visualData={q.visualData}
                            compact
                          />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 pb-6">
          <button
            type="button"
            onClick={() => onTryOtherSession(otherSession.id)}
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-sky-600 px-7 py-3 font-display text-lg font-semibold text-white shadow-xs hover:bg-sky-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
            <span>Coba Sesi Lain ({otherSession.title})</span>
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl border border-[#E7DFD1] bg-white px-6 py-3 font-display text-lg font-semibold text-slate-800 hover:bg-[#F6F1E7] transition-colors cursor-pointer"
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </main>
    </div>
  );
};
