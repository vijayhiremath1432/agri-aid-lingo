import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import {
  AudioRecorderSession,
  isApplePlatform,
  isLanguageSupportedByWebSpeech,
  transcribeAudioWithAI,
  type SupportedLanguage,
} from "@/lib/audioRecorder";
import { stopTextToSpeech } from "@/lib/textToSpeech";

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

const getLocalizedMessage = (uiLanguage: SupportedLanguage, key: string) => {
  const messages: Record<SupportedLanguage, Record<string, string>> = {
    en: {
      unsupported: "Speech input is not supported in this browser. Please allow microphone access.",
      permission: "Microphone permission is blocked. Please allow microphone access in settings and try again.",
      noSpeech: "No speech was detected. Please speak clearly and try again.",
      noMic: "No microphone was found on this device.",
      network: "A network error interrupted voice input. Please try again.",
      generic: "Voice input could not start. Please try again.",
      transcribing: "Transcribing your voice...",
    },
    hi: {
      unsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया माइक्रोफ़ोन एक्सेस दें।",
      permission: "माइक्रोफ़ोन की अनुमति बंद है। कृपया सेटिंग्स में अनुमति देकर फिर से कोशिश करें।",
      noSpeech: "कोई आवाज़ नहीं मिली। कृपया साफ़ बोलें और फिर से कोशिश करें।",
      noMic: "इस डिवाइस पर माइक्रोफ़ोन नहीं मिला।",
      network: "नेटवर्क समस्या के कारण वॉइस इनपुट रुक गया। कृपया फिर से कोशिश करें।",
      generic: "वॉइस इनपुट शुरू नहीं हो सका। कृपया फिर से कोशिश करें।",
      transcribing: "आपकी आवाज़ समझी जा रही है...",
    },
    kn: {
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ಗೆ ಬೆಂಬಲ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನೀಡಿ.",
      permission: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noSpeech: "ಯಾವ ಧ್ವನಿಯೂ ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noMic: "ಈ ಸಾಧನದಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ಸಿಗಲಿಲ್ಲ.",
      network: "ನೆಟ್‌ವರ್ಕ್ ದೋಷದಿಂದ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ನಿಂತಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      generic: "ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಆರಂಭವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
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
      return getLocalizedMessage(uiLanguage, "network");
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
  const modeRef = useRef<"webspeech" | "audiorecorder">("webspeech");
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const latestTranscriptRef = useRef("");
  const finalTranscriptRef = useRef("");
  const hadErrorRef = useRef(false);
  const networkRetryRef = useRef(0);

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

  // Starts native browser Web Speech API (for Chrome, Edge, and mobile browsers)
  const startWebSpeech = useCallback(async (forcedLang?: string) => {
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
    }

    hadErrorRef.current = false;
    resetTranscript();

    const targetLang = forcedLang || recognitionLang;
    const recognition = new SpeechRecognition();
    recognition.lang = targetLang;
    recognition.continuous = false;
    recognition.interimResults = true;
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
          finalText += text;
        } else {
          interimText += text;
        }
      }

      const normalizedFinalText = finalText.trim();
      const combinedTranscript = `${normalizedFinalText} ${interimText}`.trim();

      finalTranscriptRef.current = normalizedFinalText;
      latestTranscriptRef.current = combinedTranscript;
      setTranscript(combinedTranscript);
    };

    recognition.onspeechend = () => {
      try {
        recognition.stop();
      } catch {}
    };

    recognition.onerror = (event: any) => {
      const errorKey = event?.error;

      // When browser's speech recognition cloud service experiences a transient network drop or dialect failure,
      // cleanly retry once (with fallback to navigator.language or en-US if English dialect failed)
      if (errorKey === "network" && networkRetryRef.current < 1) {
        networkRetryRef.current += 1;
        detachWebSpeechHandlers();
        try {
          recognitionRef.current?.abort?.();
        } catch {}
        recognitionRef.current = null;

        let fallbackLang = targetLang;
        if (targetLang.toLowerCase().startsWith("en") && targetLang !== "en-US") {
          fallbackLang = (typeof navigator !== "undefined" && navigator?.language) || "en-US";
        }

        setTimeout(() => {
          void startWebSpeech(fallbackLang);
        }, 400);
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
    detachWebSpeechHandlers,
    onError,
    onFinalResult,
    recognitionLang,
    resetTranscript,
    uiLanguage,
  ]);

  const stopRecognition = useCallback(async () => {
    clearAutoStopTimer();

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
  }, [clearAutoStopTimer, onError, onFinalResult, uiLanguage]);

  const startRecognition = useCallback(() => {
    // Stop any ongoing speech playback to prevent mic audio session collision
    try {
      stopTextToSpeech();
    } catch {}

    networkRetryRef.current = 0;

    // 1. On native mobile apps (Capacitor on Android/iOS), use the audio recorder session
    if (Capacitor.isNativePlatform()) {
      void startAudioRecording();
      return;
    }

    // 2. On web, check for browser SpeechRecognition API support
    const SpeechRecognition = getSpeechRecognitionConstructor();
    if (!SpeechRecognition) {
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
      const msg =
        uiLanguage === "kn"
          ? "Safari ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು Google Chrome ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ."
          : "Kannada voice recognition is not supported in Safari. Please use Google Chrome or type your question below.";
      onError?.(msg);
      return;
    }

    // 4. In standard web browsers (Chrome, Edge, Safari for en/hi), start Web Speech API
    void startWebSpeech();
  }, [onError, recognitionLang, startAudioRecording, startWebSpeech, uiLanguage]);

  useEffect(() => {
    return () => {
      clearAutoStopTimer();
      detachWebSpeechHandlers();
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
      if (audioRecorderRef.current) {
        audioRecorderRef.current.cancel();
        audioRecorderRef.current = null;
      }
    };
  }, [clearAutoStopTimer, detachWebSpeechHandlers]);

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