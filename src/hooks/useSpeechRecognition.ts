import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type SupportedUiLanguage = "en" | "hi" | "kn";

interface UseSpeechRecognitionOptions {
  recognitionLang: string;
  uiLanguage: SupportedUiLanguage;
  onFinalResult?: (text: string) => void;
  onError?: (message: string) => void;
}

const getSpeechRecognitionConstructor = () => {
  if (typeof window === "undefined") return null;
  return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
};

const getLocalizedMessage = (uiLanguage: SupportedUiLanguage, key: string) => {
  const messages: Record<SupportedUiLanguage, Record<string, string>> = {
    en: {
      unsupported: "Speech input is not supported in this browser. Please use Chrome, Edge, or Safari.",
      permission: "Microphone permission is blocked. Please allow microphone access and try again.",
      noSpeech: "No speech was detected. Please speak clearly and try again.",
      noMic: "No microphone was found on this device.",
      network: "A network error interrupted voice input. Please try again.",
      generic: "Voice input could not start. Please try again.",
    },
    hi: {
      unsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome, Edge या Safari का उपयोग करें।",
      permission: "माइक्रोफ़ोन की अनुमति बंद है। कृपया माइक्रोफ़ोन एक्सेस दें और फिर से कोशिश करें।",
      noSpeech: "कोई आवाज़ नहीं मिली। कृपया साफ़ बोलें और फिर से कोशिश करें।",
      noMic: "इस डिवाइस पर माइक्रोफ़ोन नहीं मिला।",
      network: "नेटवर्क समस्या के कारण वॉइस इनपुट रुक गया। कृपया फिर से कोशिश करें।",
      generic: "वॉइस इनपुट शुरू नहीं हो सका। कृपया फिर से कोशिश करें।",
    },
    kn: {
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ಗೆ ಬೆಂಬಲ ಇಲ್ಲ. ದಯವಿಟ್ಟು Chrome, Edge ಅಥವಾ Safari ಬಳಸಿ.",
      permission: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noSpeech: "ಯಾವ ಧ್ವನಿಯೂ ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      noMic: "ಈ ಸಾಧನದಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ಸಿಗಲಿಲ್ಲ.",
      network: "ನೆಟ್‌ವರ್ಕ್ ದೋಷದಿಂದ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ನಿಂತಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      generic: "ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಆರಂಭವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    },
  };

  return messages[uiLanguage][key] || messages.en.generic;
};

const getSpeechErrorMessage = (error: string, uiLanguage: SupportedUiLanguage) => {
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
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);
  const latestTranscriptRef = useRef("");
  const finalTranscriptRef = useRef("");
  const hadErrorRef = useRef(false);

  const isSupported = useMemo(() => Boolean(getSpeechRecognitionConstructor()), []);

  const detachHandlers = useCallback(() => {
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

  const stopRecognition = useCallback(() => {
    recognitionRef.current?.stop?.();
  }, []);

  const startRecognition = useCallback(() => {
    const SpeechRecognition = getSpeechRecognitionConstructor();

    if (!SpeechRecognition) {
      onError?.(getLocalizedMessage(uiLanguage, "unsupported"));
      return;
    }

    if (recognitionRef.current) {
      detachHandlers();
      recognitionRef.current.abort?.();
      recognitionRef.current = null;
    }

    hadErrorRef.current = false;
    resetTranscript();

    const recognition = new SpeechRecognition();
    recognition.lang = recognitionLang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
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
      recognition.stop();
    };

    recognition.onerror = (event: any) => {
      hadErrorRef.current = true;
      setIsRecording(false);
      const message = getSpeechErrorMessage(event?.error, uiLanguage);
      detachHandlers();
      recognitionRef.current = null;
      if (message) onError?.(message);
    };

    recognition.onend = () => {
      setIsRecording(false);
      const finalText = (finalTranscriptRef.current || latestTranscriptRef.current).trim();
      detachHandlers();
      recognitionRef.current = null;

      if (!hadErrorRef.current && finalText) {
        setTranscript(finalText);
        onFinalResult?.(finalText);
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      hadErrorRef.current = true;
      setIsRecording(false);
      detachHandlers();
      recognitionRef.current = null;
      onError?.(getLocalizedMessage(uiLanguage, "generic"));
    }
  }, [detachHandlers, onError, onFinalResult, recognitionLang, resetTranscript, uiLanguage]);

  useEffect(() => {
    return () => {
      detachHandlers();
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
    };
  }, [detachHandlers]);

  return {
    isRecording,
    isSupported,
    resetTranscript,
    startRecognition,
    stopRecognition,
    transcript,
  };
};