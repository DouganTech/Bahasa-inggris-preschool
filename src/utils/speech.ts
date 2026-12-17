export type SpeechSpeedRate = 0.75 | 0.9;

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return (
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

// Keep a module-level reference so Chrome does not garbage-collect active utterances
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingSpeakTimer: number | null = null;
let activePlayId = 0;

function clearPendingTimer(): void {
  if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
}

export function pickEnglishVoice(preferLocalOnly = false): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    return null;
  }

  const enVoices = voices.filter((v) => {
    const lang = v.lang.toLowerCase();
    return lang.startsWith('en-us') || lang.startsWith('en-gb') || lang.startsWith('en');
  });

  if (enVoices.length === 0) {
    return null;
  }

  const localEnVoices = enVoices.filter((v) => v.localService);
  const pool =
    preferLocalOnly && localEnVoices.length > 0
      ? localEnVoices
      : localEnVoices.length > 0
      ? localEnVoices
      : enVoices;

  const preferredKeywords = [
    'natural',
    'samantha',
    'daniel',
    'aria',
    'jenny',
    'microsoft',
    'apple',
    'google us',
    'google uk',
  ];

  for (const kw of preferredKeywords) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) {
      return match;
    }
  }

  const usOrGb = pool.find(
    (v) => v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase() === 'en-gb'
  );
  return usOrGb ?? pool[0];
}

export function stopSpeech(): void {
  activePlayId += 1;
  clearPendingTimer();
  activeUtterance = null;

  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted browsers
    }
  }
}

export interface SpeakOptions {
  text: string;
  rate: SpeechSpeedRate;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakEnglish({
  text,
  rate,
  onStart,
  onEnd,
  onError,
}: SpeakOptions): boolean {
  if (!isSpeechSupported()) {
    onError?.();
    return false;
  }

  try {
    clearPendingTimer();
    const playId = ++activePlayId;
    const wasBusy =
      window.speechSynthesis.speaking || window.speechSynthesis.pending;

    if (wasBusy) {
      window.speechSynthesis.cancel();
    }

    const startUtterance = (useDefaultVoiceFallback: boolean) => {
      if (playId !== activePlayId) {
        return;
      }

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      } catch {
        // Ignore resume errors
      }

      const utterance = new SpeechSynthesisUtterance(text);
      if (!useDefaultVoiceFallback) {
        const voice = pickEnglishVoice(true);
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = 'en-US';
        }
      } else {
        utterance.lang = 'en-US';
      }

      utterance.rate = rate;
      utterance.pitch = 1.02;
      utterance.volume = 1;

      utterance.onstart = () => {
        if (playId !== activePlayId) {
          return;
        }
        onStart?.();
      };

      utterance.onend = () => {
        if (activeUtterance === utterance) {
          activeUtterance = null;
        }
        if (playId !== activePlayId) {
          return;
        }
        onEnd?.();
      };

      utterance.onerror = (event) => {
        if (activeUtterance === utterance) {
          activeUtterance = null;
        }
        if (playId !== activePlayId) {
          return;
        }

        // Browser cancel() / switching questions triggers 'interrupted' or 'canceled' — not a TTS failure
        const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
        if (errCode === 'interrupted' || errCode === 'canceled') {
          onEnd?.();
          return;
        }

        // Retry once without explicit voice override if selected voice failed
        if (!useDefaultVoiceFallback) {
          startUtterance(true);
          return;
        }

        onError?.();
      };

      activeUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    };

    if (wasBusy) {
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        startUtterance(false);
      }, 60);
    } else {
      startUtterance(false);
    }

    return true;
  } catch {
    onError?.();
    return false;
  }
}
