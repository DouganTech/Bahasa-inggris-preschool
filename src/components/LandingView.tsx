import React from 'react';
import {
  BookOpen,
  Clock,
  Headphones,
  History,
  ListChecks,
  Play,
  Trash2,
} from 'lucide-react';
import {
  ExamHistoryEntry,
  ExamSession,
  LESSON_META,
  LessonNumber,
  formatScore,
} from '../types/exam';

interface LandingViewProps {
  sessions: ExamSession[];
  history: ExamHistoryEntry[];
  onStartSession: (sessionId: number) => void;
  onClearHistory: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  sessions,
  history,
  onStartSession,
  onClearHistory,
}) => {
  const lessons: LessonNumber[] = [1, 2, 3, 4, 5, 6];

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-[#1E293B]">
      {/* Top Bar */}
      <header className="border-b border-[#E7DFD1] bg-white/90 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <span className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Pre School 1A Exam Simulator
          </span>
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a
              href="#pilih-sesi"
              className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Pilih Sesi
            </a>
            <a
              href="#kisi-kisi"
              className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Kisi-Kisi Materi
            </a>
            {history.length > 0 && (
              <a
                href="#riwayat-skor"
                className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
              >
                Riwayat Skor
              </a>
            )}
          </nav>
          <button
            type="button"
            onClick={() => onStartSession(sessions[0].id)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-2xs transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Mulai Sesi 1</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:py-12 space-y-12">
        {/* Hero Section */}
        <section className="rounded-3xl border border-[#E7DFD1] bg-white p-7 sm:p-10 shadow-xs">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-bold text-sky-700">
              Latihan Achievement Test · Bahasa Inggris Anak Usia Dini
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-tight text-slate-900 [text-wrap:balance]">
              Simulasi Ujian Pre School 1A Interaktif untuk Persiapan Hari Sabtu
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#57534E]">
              Dirancang khusus untuk anak usia preschool dan pendampingan orang tua.
              Dilengkapi ilustrasi warna, bentuk geometri, berhitung visual, serta audio
              Listening berbahasa Inggris dengan kecepatan pelan yang jelas.
            </p>
          </div>

          {/* Exam Rules Summary Strip */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#E7DFD1] pt-6">
            <div className="flex items-start gap-3.5 rounded-2xl bg-[#F6F1E7] p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-900 tabular-nums">
                  60 Menit Timer
                </p>
                <p className="text-sm text-[#57534E]">
                  Hitung mundur otomatis dengan pengingat 5 menit terakhir.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl bg-[#F6F1E7] p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <ListChecks className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-900 tabular-nums">
                  Part 1 · 30 Pilihan Ganda
                </p>
                <p className="text-sm text-[#57534E]">
                  Tepat 5 soal per Lesson (Lesson 1–6) dengan bobot nilai 60%.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl bg-[#F6F1E7] p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <Headphones className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-slate-900 tabular-nums">
                  Part 2 · 15 Listening TTS
                </p>
                <p className="text-sm text-[#57534E]">
                  Maksimal 3x putar audio per soal dengan bobot nilai 40%.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Session Selector */}
        <section id="pilih-sesi" className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              Pilih Paket Sesi Simulasi
            </h2>
            <p className="text-sm sm:text-base text-[#57534E]">
              Tersedia 2 sesi penuh (90 soal unik) dengan isi soal, dialog, dan ilustrasi yang berbeda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {sessions.map((session, index) => {
              const totalCount =
                session.pgQuestions.length + session.listeningQuestions.length;
              const isFirst = index === 0;

              return (
                <article
                  key={session.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-8 shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 text-xs font-bold text-[#57534E]">
                      <span>{session.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{totalCount} Soal Unik</span>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-slate-900">
                      {session.title}
                    </h3>

                    <p className="text-sm sm:text-base leading-relaxed text-[#57534E]">
                      {session.description}
                    </p>

                    <ul className="space-y-2 border-t border-[#E7DFD1] pt-4 text-sm text-slate-700">
                      {session.focusHighlights.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              isFirst ? 'bg-sky-500' : 'bg-emerald-500'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-4 border-t border-[#E7DFD1] flex flex-wrap items-center justify-between gap-4">
                    <div className="text-xs font-semibold text-[#57534E] tabular-nums">
                      30 PG · 15 Listening · 60 Menit
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartSession(session.id)}
                      className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3 font-display text-lg font-semibold text-white shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 whitespace-nowrap shrink-0 ${
                        isFirst
                          ? 'bg-sky-600 hover:bg-sky-700 focus-visible:outline-sky-600'
                          : 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600'
                      }`}
                    >
                      <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                      <span>Mulai Ujian</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Curriculum Scope (Lesson 1-6) */}
        <section id="kisi-kisi" className="space-y-5">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-sky-700 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                Cakupan Kisi-Kisi Lesson 1–6
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lessons.map((num) => {
              const meta = LESSON_META[num];
              return (
                <div
                  key={num}
                  className="rounded-2xl border border-[#E7DFD1] bg-white p-5 space-y-1.5"
                >
                  <p className="text-xs font-bold text-sky-700 tabular-nums">
                    Lesson {num} · 5 Soal PG + Listening
                  </p>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    {meta.indonesianLabel}
                  </h3>
                  <p className="text-sm text-[#57534E]">{meta.topicSummary}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Local Score History for Parents */}
        {history.length > 0 && (
          <section
            id="riwayat-skor"
            className="rounded-3xl border border-[#E7DFD1] bg-white p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <History className="h-6 w-6 text-emerald-700 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-2xl font-semibold text-slate-900">
                    Riwayat Skor Latihan
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    Tersimpan otomatis di browser ini untuk memantau perkembangan anak.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E7DFD1] bg-[#F6F1E7] px-4 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Hapus Riwayat</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E7DFD1] text-xs font-bold text-[#57534E]">
                    <th className="py-3 pr-4">Tanggal</th>
                    <th className="py-3 pr-4">Sesi</th>
                    <th className="py-3 pr-4">Skor PG (60%)</th>
                    <th className="py-3 pr-4">Skor Listening (40%)</th>
                    <th className="py-3">Nilai Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DFD1]">
                  {history.map((item) => {
                    const dateStr = new Date(item.completedAt).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    });
                    return (
                      <tr key={item.id} className="text-slate-800">
                        <td className="py-3 pr-4 tabular-nums whitespace-nowrap text-[#57534E]">
                          {dateStr}
                        </td>
                        <td className="py-3 pr-4 font-semibold">{item.sessionTitle}</td>
                        <td className="py-3 pr-4 tabular-nums">
                          {formatScore(item.pgScore)} ({item.correctPG}/30)
                        </td>
                        <td className="py-3 pr-4 tabular-nums">
                          {formatScore(item.listeningScore)} ({item.correctListening}/15)
                        </td>
                        <td className="py-3 font-display text-base font-bold text-slate-900 tabular-nums">
                          {formatScore(item.finalScore)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
