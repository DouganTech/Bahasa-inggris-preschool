export type LessonNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type LessonName =
  | 'Colors'
  | 'Numbers'
  | 'Alphabet'
  | 'Shapes'
  | 'Days of the Week'
  | 'Fruits';

export type QuestionPart = 'pg' | 'listening';

export type VisualType = 'none' | 'color' | 'shape' | 'emoji' | 'counting';

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rectangle'
  | 'star'
  | 'heart';

export interface ColorVisualData {
  hex: string;
  secondaryHex?: string;
}

export interface ShapeVisualData {
  shape: ShapeKind;
  fill: string;
  stroke?: string;
}

export interface EmojiVisualData {
  emoji: string;
  secondaryEmoji?: string;
}

export interface CountingVisualData {
  emoji: string;
  count: number;
}

export type VisualData =
  | null
  | ColorVisualData
  | ShapeVisualData
  | EmojiVisualData
  | CountingVisualData;

export interface OptionVisual {
  kind: 'color' | 'shape' | 'emoji';
  colorHex?: string;
  shape?: ShapeKind;
  emoji?: string;
}

export interface Question {
  id: number;
  part: QuestionPart;
  lesson: LessonNumber;
  lessonName: LessonName;
  questionText: string;
  audioText?: string;
  visualType: VisualType;
  visualData: VisualData;
  options: string[];
  optionVisuals?: OptionVisual[];
  correctAnswer: string;
  explanation: string;
}

export interface ExamSession {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  focusHighlights: string[];
  pgQuestions: Question[];
  listeningQuestions: Question[];
}

export type MasteryStatus = 'good' | 'fair' | 'needs_review';

export interface LessonBreakdown {
  lesson: LessonNumber;
  lessonName: LessonName;
  lessonLabelId: string;
  correct: number;
  total: number;
  percentage: number;
  status: MasteryStatus;
  statusLabel: string;
}

export interface ExamScoreSummary {
  correctPG: number;
  totalPG: number;
  pgScore: number;
  correctListening: number;
  totalListening: number;
  listeningScore: number;
  finalScore: number;
  answeredCount: number;
  totalQuestions: number;
  lessonBreakdown: LessonBreakdown[];
}

export interface ExamHistoryEntry {
  id: string;
  sessionId: number;
  sessionTitle: string;
  completedAt: string;
  elapsedSeconds: number;
  autoSubmitted: boolean;
  pgScore: number;
  listeningScore: number;
  finalScore: number;
  correctPG: number;
  correctListening: number;
}

export const LESSON_META: Record<
  LessonNumber,
  { name: LessonName; indonesianLabel: string; topicSummary: string }
> = {
  1: {
    name: 'Colors',
    indonesianLabel: 'Warna (Colors)',
    topicSummary: 'Red, Blue, Yellow, Green, Orange, Purple, Pink, Brown, Black, White',
  },
  2: {
    name: 'Numbers',
    indonesianLabel: 'Angka (Numbers 1–20)',
    topicSummary: 'Counting 1–20, number words, and quantity matching',
  },
  3: {
    name: 'Alphabet',
    indonesianLabel: 'Huruf (Alphabet A–Z)',
    topicSummary: 'Letter recognition A–Z and initial object sounds',
  },
  4: {
    name: 'Shapes',
    indonesianLabel: 'Bentuk (Shapes)',
    topicSummary: 'Circle, Square, Triangle, Rectangle, Star, Heart',
  },
  5: {
    name: 'Days of the Week',
    indonesianLabel: 'Nama Hari (Days)',
    topicSummary: 'Sunday to Saturday, sequence, and word spelling',
  },
  6: {
    name: 'Fruits',
    indonesianLabel: 'Buah & Rasa (Fruits)',
    topicSummary: 'Fruit names and taste dialogues (sweet / sweet and sour)',
  },
};

export const EXAM_DURATION_SECONDS = 3600; // 60 minutes per BL-02
export const MAX_AUDIO_REPLAYS = 3; // 3x limit per BL-03
export const WEIGHT_PG = 0.6; // 60% per BL-04
export const WEIGHT_LISTENING = 0.4; // 40% per BL-04

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatScore(value: number): string {
  const rounded = roundOneDecimal(value);
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

export function calculateExamResults(
  session: ExamSession,
  answers: Record<number, string>
): ExamScoreSummary {
  const totalPG = session.pgQuestions.length;
  const totalListening = session.listeningQuestions.length;

  let correctPG = 0;
  for (const q of session.pgQuestions) {
    if (answers[q.id] === q.correctAnswer) {
      correctPG += 1;
    }
  }

  let correctListening = 0;
  for (const q of session.listeningQuestions) {
    if (answers[q.id] === q.correctAnswer) {
      correctListening += 1;
    }
  }

  const pgScore = totalPG > 0 ? (correctPG / totalPG) * 100 : 0;
  const listeningScore =
    totalListening > 0 ? (correctListening / totalListening) * 100 : 0;
  const finalScore = pgScore * WEIGHT_PG + listeningScore * WEIGHT_LISTENING;

  const allQuestions = [...session.pgQuestions, ...session.listeningQuestions];
  const answeredCount = allQuestions.filter((q) => Boolean(answers[q.id])).length;

  const lessons: LessonNumber[] = [1, 2, 3, 4, 5, 6];
  const lessonBreakdown: LessonBreakdown[] = lessons.map((lessonNum) => {
    const group = allQuestions.filter((q) => q.lesson === lessonNum);
    const correct = group.filter((q) => answers[q.id] === q.correctAnswer).length;
    const total = group.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    let status: MasteryStatus = 'needs_review';
    let statusLabel = 'Perlu diulang';
    if (percentage >= 80) {
      status = 'good';
      statusLabel = 'Sangat Baik';
    } else if (percentage >= 60) {
      status = 'fair';
      statusLabel = 'Cukup Baik';
    }

    return {
      lesson: lessonNum,
      lessonName: LESSON_META[lessonNum].name,
      lessonLabelId: LESSON_META[lessonNum].indonesianLabel,
      correct,
      total,
      percentage,
      status,
      statusLabel,
    };
  });

  return {
    correctPG,
    totalPG,
    pgScore: roundOneDecimal(pgScore),
    correctListening,
    totalListening,
    listeningScore: roundOneDecimal(listeningScore),
    finalScore: roundOneDecimal(finalScore),
    answeredCount,
    totalQuestions: allQuestions.length,
    lessonBreakdown,
  };
}
