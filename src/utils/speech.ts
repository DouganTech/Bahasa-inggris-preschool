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

export function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    return null;
  }

  const preferredKeywords = ['natural', 'google us', 'google uk', 'samantha', 'daniel', 'aria', 'jenny'];
  const enVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en-gb') || v.lang.toLowerCase().startsWith('en')
  );

  if (enVoices.length === 0) {
    return null;
  }

  for (const kw of preferredKeywords) {
    const match = enVoices.find((v) => v.name.toLowerCase().includes(kw));
    if (match) {
      return match;
    }
  }

  const usOrGb = enVoices.find(
    (v) => v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase() === 'en-gb'
  );
  return usOrGb ?? enVoices[0];
}

export function stopSpeech(): void {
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
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickEnglishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    utterance.rate = rate;
    utterance.pitch = 1.02;
    utterance.volume = 1;

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = () => {
      onEnd?.();
    };
    utterance.onerror = () => {
      onError?.();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.();
    return false;
  }
}
