import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExamWorkspace } from './components/ExamWorkspace';
import { LandingView } from './components/LandingView';
import { ResultView } from './components/ResultView';
import {
  EXAM_SESSIONS,
  createRandomizedSession,
  getSessionById,
} from './data/sessions';
import {
  EXAM_DURATION_SECONDS,
  ExamHistoryEntry,
  ExamScoreSummary,
  ExamSession,
  MAX_AUDIO_REPLAYS,
  calculateExamResults,
} from './types/exam';
import { SpeechSpeedRate, stopSpeech } from './utils/speech';
import {
  clearExamHistory,
  loadExamHistory,
  saveExamHistory,
} from './utils/storage';

type AppScreen = 'LANDING' | 'ACTIVE_EXAM' | 'RESULT_VIEW';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('LANDING');
  const [activeSession, setActiveSession] = useState<ExamSession>(
    () => EXAM_SESSIONS[0]
  );
  const [usedFallbackNotice, setUsedFallbackNotice] = useState<boolean>(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [playCounts, setPlayCounts] = useState<Record<number, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    EXAM_DURATION_SECONDS
  );
  const [speechRate, setSpeechRate] = useState<SpeechSpeedRate>(0.75);
  const [autoSubmitted, setAutoSubmitted] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [resultSummary, setResultSummary] = useState<ExamScoreSummary | null>(null);
  const [history, setHistory] = useState<ExamHistoryEntry[]>(() =>
    loadExamHistory()
  );

  const hasSubmittedRef = useRef(false);

  const otherSession = useMemo(
    () =>
      EXAM_SESSIONS.find((s) => s.id !== activeSession.id) ?? EXAM_SESSIONS[0],
    [activeSession.id]
  );

  const startSession = useCallback((sessionId: number) => {
    stopSpeech();
    const { session, usedFallback } = getSessionById(sessionId);
    const randomizedSession = createRandomizedSession(session);
    hasSubmittedRef.current = false;
    setActiveSession(randomizedSession);
    setUsedFallbackNotice(usedFallback);
    setAnswers({});
    setPlayCounts({});
    setRemainingSeconds(EXAM_DURATION_SECONDS);
    setAutoSubmitted(false);
    setElapsedSeconds(0);
    setResultSummary(null);
    setScreen('ACTIVE_EXAM');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const finalizeExam = useCallback(
    (isAuto: boolean) => {
      if (hasSubmittedRef.current) {
        return;
      }
      hasSubmittedRef.current = true;
      stopSpeech();

      const summary = calculateExamResults(activeSession, answers);
      const usedSeconds = EXAM_DURATION_SECONDS - remainingSeconds;

      setResultSummary(summary);
      setAutoSubmitted(isAuto);
      setElapsedSeconds(Math.max(0, usedSeconds));

      const entry: ExamHistoryEntry = {
        id: `${Date.now()}-${activeSession.id}`,
        sessionId: activeSession.id,
        sessionTitle: activeSession.title,
        completedAt: new Date().toISOString(),
        elapsedSeconds: Math.max(0, usedSeconds),
        autoSubmitted: isAuto,
        pgScore: summary.pgScore,
        listeningScore: summary.listeningScore,
        finalScore: summary.finalScore,
        correctPG: summary.correctPG,
        correctListening: summary.correctListening,
      };
      setHistory(saveExamHistory(entry));
      setScreen('RESULT_VIEW');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSession, answers, remainingSeconds]
  );

  // BL-02: 60-minute countdown timer
  useEffect(() => {
    if (screen !== 'ACTIVE_EXAM') {
      return;
    }

    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [screen]);

  // Auto-submit immediately when timer reaches 00:00
  useEffect(() => {
    if (screen === 'ACTIVE_EXAM' && remainingSeconds === 0) {
      finalizeExam(true);
    }
  }, [screen, remainingSeconds, finalizeExam]);

  const handleSelectAnswer = useCallback((questionId: number, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  }, []);

  const handleIncrementPlayCount = useCallback((questionId: number) => {
    setPlayCounts((prev) => {
      const current = prev[questionId] ?? 0;
      if (current >= MAX_AUDIO_REPLAYS) {
        return prev;
      }
      return {
        ...prev,
        [questionId]: current + 1,
      };
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    clearExamHistory();
    setHistory([]);
  }, []);

  const handleExitToLanding = useCallback(() => {
    stopSpeech();
    setScreen('LANDING');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (screen === 'ACTIVE_EXAM') {
    return (
      <ExamWorkspace
        session={activeSession}
        answers={answers}
        playCounts={playCounts}
        remainingSeconds={remainingSeconds}
        speechRate={speechRate}
        usedFallbackNotice={usedFallbackNotice}
        onSelectAnswer={handleSelectAnswer}
        onIncrementPlayCount={handleIncrementPlayCount}
        onChangeSpeechRate={setSpeechRate}
        onSubmitExam={finalizeExam}
        onExitExam={handleExitToLanding}
      />
    );
  }

  if (screen === 'RESULT_VIEW' && resultSummary) {
    return (
      <ResultView
        session={activeSession}
        otherSession={otherSession}
        answers={answers}
        summary={resultSummary}
        elapsedSeconds={elapsedSeconds}
        autoSubmitted={autoSubmitted}
        onTryOtherSession={startSession}
        onBackToHome={handleExitToLanding}
      />
    );
  }

  return (
    <LandingView
      sessions={EXAM_SESSIONS}
      history={history}
      onStartSession={startSession}
      onClearHistory={handleClearHistory}
    />
  );
}
