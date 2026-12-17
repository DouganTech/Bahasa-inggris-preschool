import { ExamHistoryEntry } from '../types/exam';

const STORAGE_KEY = 'preschool_1a_exam_history_v1';

export function loadExamHistory(): ExamHistoryEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.slice(0, 20);
  } catch {
    return [];
  }
}

export function saveExamHistory(entry: ExamHistoryEntry): ExamHistoryEntry[] {
  const existing = loadExamHistory();
  const updated = [entry, ...existing].slice(0, 20);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  }
  return updated;
}

export function clearExamHistory(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
