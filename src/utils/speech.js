/**
 * Browser-native Web Speech API helpers (SpeechRecognition + speechSynthesis).
 * Zero external API keys required.
 */

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognizer({
  lang = 'hi-IN',
  onResult,
  onError,
  onEnd,
}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 3;

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';
    let bestConfidence = 0.88;

    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const alternative = result[0];
      if (result.isFinal) {
        finalTranscript += alternative.transcript;
        if (typeof alternative.confidence === 'number' && alternative.confidence > 0) {
          bestConfidence = alternative.confidence;
        }
      } else {
        interimTranscript += alternative.transcript;
      }
    }

    onResult?.({
      transcript: (finalTranscript || interimTranscript).trim(),
      isFinal: Boolean(finalTranscript),
      confidence: bestConfidence,
    });
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'speech-error');
  };

  recognition.onend = () => {
    onEnd?.();
  };

  return recognition;
}

export function speakHindi(text, { muted = false, onStart, onEnd } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || muted || !text) {
    onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().includes('in')) ||
      null;

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.lang = 'hi-IN';
    utterance.rate = 0.98;
    utterance.pitch = 1.0;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
