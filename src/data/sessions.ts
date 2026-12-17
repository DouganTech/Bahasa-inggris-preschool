import { ExamSession } from '../types/exam';
import {
  SESSION_1_LISTENING_QUESTIONS,
  SESSION_1_PG_QUESTIONS,
} from './session1Questions';
import {
  SESSION_2_LISTENING_QUESTIONS,
  SESSION_2_PG_QUESTIONS,
} from './session2Questions';

export const EXAM_SESSIONS: ExamSession[] = [
  {
    id: 1,
    title: 'Achievement Test — Sesi 1',
    subtitle: 'Paket Latihan Utama',
    description:
      'Latihan lengkap 45 soal mencakup warna dasar, berhitung 1–20, huruf awal A–Z, bentuk dasar, urutan hari, serta buah & rasanya.',
    focusHighlights: [
      'Colors (Red, Blue, Yellow, Green, Pink, Orange, Purple, White)',
      'Counting 5–20 & Initial Sounds (Apple, Cat, Monkey, Umbrella, Ball, Dog)',
      'Days Spelling (Friday, Monday, Wednesday) & Fruit Taste (Sweet / Sweet & Sour)',
    ],
    pgQuestions: SESSION_1_PG_QUESTIONS,
    listeningQuestions: SESSION_1_LISTENING_QUESTIONS,
  },
  {
    id: 2,
    title: 'Achievement Test — Sesi 2',
    subtitle: 'Paket Latihan Variasi Baru',
    description:
      'Bank soal baru yang 100% berbeda dari Sesi 1 untuk menguji pemahaman anak tanpa menghafal urutan jawaban sebelumnya.',
    focusHighlights: [
      'Colors (Brown, Black, Orange, Purple, White, Green, Pink)',
      'Counting 4–19 & Initial Sounds (Elephant, Zebra, Lion, Rabbit, Fish, Kite)',
      'Days Order & Spelling (Tuesday, Sunday, Thursday, Saturday) & Fruit Dialogues',
    ],
    pgQuestions: SESSION_2_PG_QUESTIONS,
    listeningQuestions: SESSION_2_LISTENING_QUESTIONS,
  },
];

export function getSessionById(sessionId: number): {
  session: ExamSession;
  usedFallback: boolean;
} {
  const found = EXAM_SESSIONS.find((s) => s.id === sessionId);
  if (!found) {
    return { session: EXAM_SESSIONS[0], usedFallback: true };
  }
  return { session: found, usedFallback: false };
}
