import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import {
  AudioRecorderSession,
  isApplePlatform,
  isLanguageSupportedByWebSpeech,
  transcribeAudioWithAI,
  type SupportedLanguage,
} from "@/lib/audioRecorder";
import { stopTextToSpeech } from "@/lib/textToSpeech";

interface NativeSpeechPlugin {
  isAvailable(): Promise<{ available: boolean }>;
  start(options: { lang: string }): Promise<{ started: boolean; lang: string }>;
  stop(): Promise<{ stopped: boolean }>;
  cancel(): Promise<{ cancelled: boolean }>;
  addListener(eventName: "onStart", listenerFunc: () => void): Promise<{ remove: () => Promise<void> }>;
  addListener(eventName: "onPartialResult", listenerFunc: (data: { text: string }) => void): Promise<{ remove: () => Promise<void> }>;
  addListener(eventName: "onResult", listenerFunc: (data: { text: string }) => void): Promise<{ remove: () => Promise<void> }>;
  addListener(eventName: "onError", listenerFunc: (data: { error: string; code?: number }) => void): Promise<{ remove: () => Promise<void> }>;
  removeAllListeners(): Promise<void>;
}

const NativeSpeech = registerPlugin<NativeSpeechPlugin>("NativeSpeech");

interface UseSpeechRecognitionOptions {
  recognitionLang: string;
  uiLanguage: SupportedLanguage;
  onFinalResult?: (text: string) => void;
  onError?: (message: string) => void;
}

const getSpeechRecognitionConstructor = () => {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
};

export const isBraveBrowser = (): boolean => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return Boolean((navigator as any).brave && typeof (navigator as any).brave.isBrave === "function");
};

/**
 * Builds a resilient language fallback ladder for Web Speech API.
 * For English on desktop, 'en-US' is universally supported by Chrome/Safari/Edge speech clusters,
 * whereas regional dialects like 'en-IN' can suffer cloud connection or local pack misses.
 */
export const getLanguageFallbackLadder = (
  requestedLang: string,
  uiLanguage: SupportedLanguage
): string[] => {
  const ladder: string[] = [];
  const primary = (requestedLang || "").trim();
  if (primary) ladder.push(primary);

  const navLang = typeof navigator !== "undefined" ? navigator.language : "";

  if (uiLanguage === "en" || primary.toLowerCase().startsWith("en")) {
    if (navLang && navLang.toLowerCase().startsWith("en") && !ladder.includes(navLang)) {
      ladder.push(navLang);
    }
    if (!ladder.includes("en-US")) ladder.push("en-US");
    if (!ladder.includes("en-IN")) ladder.push("en-IN");
    if (!ladder.includes("en-GB")) ladder.push("en-GB");
    if (!ladder.includes("en")) ladder.push("en");
  } else if (uiLanguage === "hi" || primary.toLowerCase().startsWith("hi")) {
    if (!ladder.includes("hi-IN")) ladder.push("hi-IN");
    if (!ladder.includes("hi")) ladder.push("hi");
  } else if (uiLanguage === "kn" || primary.toLowerCase().startsWith("kn")) {
    if (!ladder.includes("kn-IN")) ladder.push("kn-IN");
    if (!ladder.includes("kn")) ladder.push("kn");
  }

  return ladder.length > 0 ? ladder : ["en-US"];
};

const getLocalizedMessage = (uiLanguage: SupportedLanguage, key: string) => {
  const messages: Record<SupportedLanguage, Record<string, string>> = {
    en: {
      unsupported: "Speech input is not supported in this browser. Please allow microphone access or use Google Chrome.",
      permission: "Microphone permission is blocked. Please allow microphone access in settings and try again.",
      noSpeech: "No speech was detected. Please speak clearly and try again.",
      noMic: "No microphone was found on this device.",
      network: "A network error interrupted voice input. Please try again or type below.",
      braveBlocked: "Voice recognition is blocked by Brave Shields or browser security. Please allow Google Services in Brave settings or type below.",
      generic: "Voice input could not start. Please try again or type below.",
      transcribing: "Transcribing your voice...",
    },
    hi: {
      unsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Google Chrome का उपयोग करें या नीचे टाइप करें।",
      permission: "माइक्रोफ़ोन की अनुमति बंद है। कृपया सेटिंग्स में अनुमति देकर फिर से कोशिश करें।",
      noSpeech: "कोई आवाज़ नहीं मिली। कृपया साफ़ बोलें और फिर से कोशिश करें।",
      noMic: "इस डिवाइस पर माइक्रोफ़ोन नहीं मिला।",
      network: "नेटवर्क समस्या के कारण वॉइस इनपुट रुक गया। कृपया फिर से कोशिश करें या नीचे टाइप करें।",
      braveBlocked: "वॉइस पहचान Brave Shields या ब्राउज़र सुरक्षा द्वारा अवरुद्ध है। कृपया सेटिंग्स में अनुमति दें या नीचे टाइप करें।",
      generic: "वॉइस इनपुट शुरू नहीं हो सका। कृपया फिर से कोशिश करें या नीचे टाइप करें।",
      transcribing: "आपकी आवाज़ समझी जा रही है...",
    },
    kn: {
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ಗೆ ಬೆಂಬಲ ಇಲ್ಲ. ದಯವಿಟ್ಟು Google Chrome ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
      permission: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noSpeech: "ಯಾವ ಧ್ವನಿಯೂ ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noMic: "ಈ ಸಾಧನದಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ಸಿಗಲಿಲ್ಲ.",
      network: "ನೆಟ್‌ವರ್ಕ್ ದೋಷದಿಂದ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ನಿಂತಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
      braveBlocked: "Brave Shields ಅಥವಾ ಬ್ರೌಸರ್ ಭದ್ರತೆಯಿಂದ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಸಕ್ರಿಯಗೊಳಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
      generic: "ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಆರಂಭವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
      transcribing: "ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...",
    },
  };

  return messages[uiLanguage]?.[key] || messages.en[key] || messages.en.generic;
};

const getSpeechErrorMessage = (error: string, uiLanguage: SupportedLanguage) => {
  switch (error) {
    case "not-allowed":
    case "service-not-allowed":
      return getLocalizedMessage(uiLanguage, "permission");
    case "no-speech":
      return getLocalizedMessage(uiLanguage, "noSpeech");
    case "audio-capture":
      return getLocalizedMessage(uiLanguage, "noMic");
    case "network":
      return isBraveBrowser()
        ? getLocalizedMessage(uiLanguage, "braveBlocked")
        : getLocalizedMessage(uiLanguage, "network");
    case "aborted":
      return "";
    default:
      return getLocalizedMessage(uiLanguage, "generic");
  }
};

export const useSpeechRecognition = ({
  recognitionLang,
  uiLanguage,
  onFinalResult,
  onError,
}: UseSpeechRecognitionOptions) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");

  const recognitionRef = useRef<any>(null);
  const audioRecorderRef = useRef<AudioRecorderSession | null>(null);
  const modeRef = useRef<"webspeech" | "audiorecorder" | "nativespeech">("webspeech");
  const nativeListenersRef = useRef<Array<{ remove: () => Promise<void> }>>([]);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const silenceStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const latestTranscriptRef = useRef("");
  const finalTranscriptRef = useRef("");
  const hadErrorRef = useRef(false);
  const retryCountRef = useRef(0);

  // Supported if either native SpeechRecognition or getUserMedia is present
  const isSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    const hasSpeech = Boolean(getSpeechRecognitionConstructor());
    const hasMedia = Boolean(navigator?.mediaDevices?.getUserMedia);
    return hasSpeech || hasMedia;
  }, []);

  const clearAutoStopTimer = useCallback(() => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }, []);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const clearSilenceStopTimer = useCallback(() => {
    if (silenceStopTimerRef.current) {
      clearTimeout(silenceStopTimerRef.current);
      silenceStopTimerRef.current = null;
    }
  }, []);

  const detachWebSpeechHandlers = useCallback(() => {
    if (!recognitionRef.current) return;
    recognitionRef.current.onstart = null;
    recognitionRef.current.onresult = null;
    recognitionRef.current.onspeechend = null;
    recognitionRef.current.onend = null;
    recognitionRef.current.onerror = null;
  }, []);

  const resetTranscript = useCallback(() => {
    latestTranscriptRef.current = "";
    finalTranscriptRef.current = "";
    setTranscript("");
  }, []);

  // Starts recording audio using MediaRecorder / AudioContext and transcribing via Gemini
  const startAudioRecording = useCallback(async () => {
    modeRef.current = "audiorecorder";
    hadErrorRef.current = false;
    resetTranscript();

    try {
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cancel();
        audioRecorderRef.current = null;
      }

      const session = new AudioRecorderSession();
      audioRecorderRef.current = session;
      await session.start();

      setIsRecording(true);
      setIsProcessing(false);

      // Auto-stop after 25 seconds of continuous recording to save battery and resources
      clearAutoStopTimer();
      autoStopTimerRef.current = setTimeout(() => {
        void stopRecognition();
      }, 25000);
    } catch (err: any) {
      setIsRecording(false);
      setIsProcessing(false);
      clearAutoStopTimer();
      audioRecorderRef.current = null;

      const errName = err?.name || err?.message || "";
      if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        onError?.(getLocalizedMessage(uiLanguage, "permission"));
      } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        onError?.(getLocalizedMessage(uiLanguage, "noMic"));
      } else {
        onError?.(getLocalizedMessage(uiLanguage, "generic"));
      }
    }
  }, [clearAutoStopTimer, onError, resetTranscript, uiLanguage]);

  // Starts native browser Web Speech API (for Chrome, Edge, and mobile browsers) with multi-tier language fallback
  const startWebSpeech = useCallback(async (retryIndex = 0) => {
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      onError?.(getLocalizedMessage(uiLanguage, "unsupported"));
      return;
    }

    // Check if microphone permission is explicitly blocked
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      try {
        const perm = await navigator.permissions.query({ name: "microphone" as PermissionName }).catch(() => null);
        if (perm?.state === "denied") {
          setIsRecording(false);
          setIsProcessing(false);
          onError?.(getLocalizedMessage(uiLanguage, "permission"));
          return;
        }
      } catch {}
    }

    modeRef.current = "webspeech";
    if (recognitionRef.current) {
      detachWebSpeechHandlers();
      try {
        recognitionRef.current.abort?.();
      } catch {}
      recognitionRef.current = null;
      // Brief pause for browser speech recognizer to reset internal state
      await new Promise((r) => setTimeout(r, 40));
    }

    hadErrorRef.current = false;
    resetTranscript();

    const fallbackLadder = getLanguageFallbackLadder(recognitionLang, uiLanguage);
    const targetLang = fallbackLadder[retryIndex] || fallbackLadder[0] || recognitionLang;
    // On 2nd retry, try single-shot recognition if streaming WebSocket was blocked
    const useInterim = retryIndex < 2;

    const recognition = new SpeechRecognition();
    recognition.lang = targetLang;
    recognition.continuous = true;
    recognition.interimResults = useInterim;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setIsProcessing(false);
    };

    recognition.onresult = (event: any) => {
      let finalText = finalTranscriptRef.current;
      let interimText = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const text = result?.[0]?.transcript ?? "";

        if (result?.isFinal) {
          finalText = `${finalText} ${text}`.trim();
        } else {
          interimText = `${interimText} ${text}`.trim();
        }
      }

      const normalizedFinalText = finalText.trim();
      const combinedTranscript = `${normalizedFinalText} ${interimText}`.trim();

      finalTranscriptRef.current = normalizedFinalText;
      latestTranscriptRef.current = combinedTranscript;
      setTranscript(combinedTranscript);

      // Auto-stop after 2.2s of silence once the user has started speaking
      if (combinedTranscript) {
        clearSilenceStopTimer();
        silenceStopTimerRef.current = setTimeout(() => {
          try {
            recognition.stop();
          } catch {}
        }, 2200);
      }
    };

    recognition.onspeechend = () => {
      // Let continuous mode + silenceStopTimer handle end-of-utterance without cutting off mid-sentence
    };

    recognition.onerror = (event: any) => {
      const errorKey = event?.error;

      // When browser's speech recognition cloud service experiences a transient network drop or dialect failure,
      // cleanly retry across the fallback ladder (e.g. en-IN -> en-US -> en-GB or single-shot)
      if (errorKey === "network" && retryIndex < fallbackLadder.length - 1 && retryIndex < 2) {
        const nextIndex = retryIndex + 1;
        retryCountRef.current = nextIndex;
        detachWebSpeechHandlers();
        try {
          recognitionRef.current?.abort?.();
        } catch {}
        recognitionRef.current = null;

        clearRetryTimer();
        retryTimerRef.current = setTimeout(() => {
          void startWebSpeech(nextIndex);
        }, 200 * nextIndex);
        return;
      }

      const canFallbackToAudioRecorder =
        typeof navigator !== "undefined" &&
        Boolean(navigator.mediaDevices?.getUserMedia) &&
        navigator.onLine !== false;

      if (
        canFallbackToAudioRecorder &&
        (errorKey === "network" || errorKey === "service-not-allowed")
      ) {
        detachWebSpeechHandlers();
        recognitionRef.current = null;
        void startAudioRecording();
        return;
      }

      hadErrorRef.current = true;
      setIsRecording(false);
      detachWebSpeechHandlers();
      recognitionRef.current = null;

      if (errorKey === "no-speech") {
        onError?.(getLocalizedMessage(uiLanguage, "noSpeech"));
        return;
      }
      if (errorKey === "not-allowed" || errorKey === "service-not-allowed") {
        onError?.(getLocalizedMessage(uiLanguage, "permission"));
        return;
      }
      if (errorKey === "language-not-supported") {
        if (retryIndex < fallbackLadder.length - 1) {
          void startWebSpeech(retryIndex + 1);
          return;
        }
        if (canFallbackToAudioRecorder) {
          void startAudioRecording();
          return;
        }
        const msg =
          uiLanguage === "kn"
            ? "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Chrome ಬ್ರೌಸರ್ ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ."
            : uiLanguage === "hi"
            ? "इस ब्राउज़र में इस भाषा का वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome का उपयोग करें या नीचे टाइप करें।"
            : "Voice recognition for this language is not supported in this browser. Please use Chrome or type below.";
        onError?.(msg);
        return;
      }
      if (errorKey === "aborted") {
        return;
      }

      const message = getSpeechErrorMessage(errorKey, uiLanguage);
      if (message) onError?.(message);
    };

    recognition.onend = () => {
      clearSilenceStopTimer();
      setIsRecording(false);
      const finalText = (finalTranscriptRef.current || latestTranscriptRef.current).trim();
      detachWebSpeechHandlers();
      recognitionRef.current = null;

      if (!hadErrorRef.current && finalText) {
        setTranscript(finalText);
        onFinalResult?.(finalText);
      } else if (!hadErrorRef.current && !finalText) {
        onError?.(getLocalizedMessage(uiLanguage, "noSpeech"));
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      hadErrorRef.current = true;
      setIsRecording(false);
      detachWebSpeechHandlers();
      recognitionRef.current = null;
      onError?.(getLocalizedMessage(uiLanguage, "generic"));
    }
  }, [
    clearRetryTimer,
    detachWebSpeechHandlers,
    onError,
    onFinalResult,
    recognitionLang,
    resetTranscript,
    startAudioRecording,
    uiLanguage,
  ]);

  const clearNativeListeners = useCallback(async () => {
    const listeners = nativeListenersRef.current;
    nativeListenersRef.current = [];
    await Promise.all(listeners.map((l) => l.remove().catch(() => {})));
  }, []);

  // Starts native Android SpeechRecognizer for accurate Kannada, Hindi, and English speech recognition
  const startNativeSpeech = useCallback(async (): Promise<boolean> => {
    try {
      const { available } = await NativeSpeech.isAvailable();
      if (!available) return false;

      await clearNativeListeners();
      modeRef.current = "nativespeech";
      hadErrorRef.current = false;
      resetTranscript();

      const targetLang =
        uiLanguage === "kn" ? "kn-IN" : uiLanguage === "hi" ? "hi-IN" : recognitionLang || "en-IN";

      const lStart = await NativeSpeech.addListener("onStart", () => {
        setIsRecording(true);
        setIsProcessing(false);
      });

      const lPartial = await NativeSpeech.addListener("onPartialResult", ({ text }) => {
        if (text) {
          latestTranscriptRef.current = text;
          setTranscript(text);
        }
      });

      const lResult = await NativeSpeech.addListener("onResult", ({ text }) => {
        setIsRecording(false);
        setIsProcessing(false);
        void clearNativeListeners();
        const cleaned = (text || "").trim();
        if (cleaned) {
          finalTranscriptRef.current = cleaned;
          latestTranscriptRef.current = cleaned;
          setTranscript(cleaned);
          onFinalResult?.(cleaned);
        } else {
          onError?.(getLocalizedMessage(uiLanguage, "noSpeech"));
        }
      });

      const lError = await NativeSpeech.addListener("onError", ({ error }) => {
        setIsRecording(false);
        setIsProcessing(false);
        void clearNativeListeners();
        hadErrorRef.current = true;
        if (error === "language-not-supported") {
          // Fallback to audio recording + AI transcription if offline/device lacks language pack
          void startAudioRecording();
          return;
        }
        const message = getSpeechErrorMessage(error, uiLanguage);
        if (message) onError?.(message);
      });

      nativeListenersRef.current = [lStart, lPartial, lResult, lError];
      await NativeSpeech.start({ lang: targetLang });
      setIsRecording(true);
      return true;
    } catch (err: any) {
      await clearNativeListeners();
      setIsRecording(false);
      setIsProcessing(false);
      const errMsg = typeof err === "string" ? err : err?.message || "";
      if (errMsg.includes("not-allowed")) {
        onError?.(getLocalizedMessage(uiLanguage, "permission"));
        return true;
      }
      return false;
    }
  }, [clearNativeListeners, onError, onFinalResult, recognitionLang, resetTranscript, startAudioRecording, uiLanguage]);

  const stopRecognition = useCallback(async () => {
    clearAutoStopTimer();
    clearRetryTimer();
    clearSilenceStopTimer();

    // If using Native Android SpeechRecognizer
    if (modeRef.current === "nativespeech") {
      setIsRecording(false);
      setIsProcessing(true);
      try {
        await NativeSpeech.stop();
      } catch {}
      return;
    }

    // If using Web Speech API
    if (modeRef.current === "webspeech") {
      recognitionRef.current?.stop?.();
      return;
    }

    // If using Audio Recorder Session
    const session = audioRecorderRef.current;
    if (!session) {
      setIsRecording(false);
      return;
    }

    audioRecorderRef.current = null;
    setIsRecording(false);
    setIsProcessing(true);
    setTranscript(getLocalizedMessage(uiLanguage, "transcribing"));

    try {
      const audioResult = await session.stop();
      if (!audioResult || !audioResult.dataUrl) {
        setIsProcessing(false);
        setTranscript("");
        onError?.(getLocalizedMessage(uiLanguage, "noSpeech"));
        return;
      }

      // Transcribe via Gemini 2.5 Flash
      const transcribedText = await transcribeAudioWithAI(audioResult.dataUrl, uiLanguage);
      setIsProcessing(false);

      if (transcribedText && transcribedText.length > 0) {
        setTranscript(transcribedText);
        latestTranscriptRef.current = transcribedText;
        finalTranscriptRef.current = transcribedText;
        onFinalResult?.(transcribedText);
      } else {
        setTranscript("");
        onError?.(getLocalizedMessage(uiLanguage, "noSpeech"));
      }
    } catch (err: any) {
      console.error("Audio recording transcription error:", err);
      setIsProcessing(false);
      setTranscript("");
      const message =
        err?.message === "EMPTY_AUDIO_RECORDING"
          ? getLocalizedMessage(uiLanguage, "noSpeech")
          : getLocalizedMessage(uiLanguage, "network");
      onError?.(message);
    }
  }, [clearAutoStopTimer, clearRetryTimer, onError, onFinalResult, uiLanguage]);

  const startRecognition = useCallback(async () => {
    clearRetryTimer();
    clearAutoStopTimer();

    // Stop any ongoing speech playback with small stabilization delay to prevent mic audio session collision
    try {
      stopTextToSpeech();
    } catch {}

    // Allow 80ms for OS audio hardware abstraction layer to settle
    await new Promise((resolve) => setTimeout(resolve, 80));

    retryCountRef.current = 0;

    // 1. On native Android, prefer Google SpeechRecognizer (supports kn-IN, hi-IN, en-IN directly)
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
      const started = await startNativeSpeech();
      if (started) return;
    }

    // 2. On native mobile apps (iOS or Android fallback), use the audio recorder session
    if (Capacitor.isNativePlatform()) {
      void startAudioRecording();
      return;
    }

    // 2. On web, check for browser SpeechRecognition API support
    const canRecordAudio =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      navigator.onLine !== false;

    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
      if (canRecordAudio) {
        void startAudioRecording();
        return;
      }
      const msg =
        uiLanguage === "kn"
          ? "ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು Google Chrome ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ."
          : uiLanguage === "hi"
          ? "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। कृपया Google Chrome का उपयोग करें या नीचे टाइप करें।"
          : "Voice recognition is not supported in this browser. Please use Google Chrome or type below.";
      onError?.(msg);
      return;
    }

    // 3. Apple Safari on iOS/macOS lacks Kannada speech recognition in WebKit
    if (isApplePlatform() && (recognitionLang.toLowerCase().startsWith("kn") || uiLanguage === "kn")) {
      if (canRecordAudio) {
        void startAudioRecording();
        return;
      }
      const msg =
        uiLanguage === "kn"
          ? "Safari ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Google Chrome ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ."
          : "Kannada voice recognition is not supported in Safari. Please use Google Chrome or type your question below.";
      onError?.(msg);
      return;
    }

    // 4. In standard web browsers (Chrome, Edge, Safari for en/hi), start Web Speech API with fallback ladder
    void startWebSpeech();
  }, [clearAutoStopTimer, clearRetryTimer, onError, recognitionLang, startAudioRecording, startNativeSpeech, startWebSpeech, uiLanguage]);

  useEffect(() => {
    return () => {
      clearAutoStopTimer();
      clearRetryTimer();
      detachWebSpeechHandlers();
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
      void clearNativeListeners();
      if (modeRef.current === "nativespeech") {
        NativeSpeech.cancel().catch(() => {});
      }
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cancel();
        audioRecorderRef.current = null;
      }
    };
  }, [clearAutoStopTimer, clearNativeListeners, clearRetryTimer, detachWebSpeechHandlers]);

  return {
    isRecording,
    isProcessing,
    isSupported,
    resetTranscript,
    startRecognition,
    stopRecognition,
    transcript,
  };
};