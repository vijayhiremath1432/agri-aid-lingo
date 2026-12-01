import { useState, useCallback, useId, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mic, MicOff, Volume2, Loader2, Send, AlertCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { playTextToSpeech, stopTextToSpeech } from "@/lib/textToSpeech";
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import { getOfflineFarmerAdvisory } from "@/lib/farmerAdvisoryEngine";

const CHAT_URL = `${SUPABASE_URL}/functions/v1/farmer-chat`;

const VoiceTab = () => {
  const { t, language } = useLanguage();
  const textInputId = useId();
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isOfflineAdvisory, setIsOfflineAdvisory] = useState(false);
  const [typedQuestion, setTypedQuestion] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [displayedPrompt, setDisplayedPrompt] = useState<string>("");

  const getRecognitionLang = (lang: string) => {
    if (lang === "en") {
      if (typeof navigator !== "undefined" && navigator?.language?.toLowerCase().startsWith("en")) {
        return navigator.language;
      }
      return "en-IN";
    }
    if (lang === "hi") return "hi-IN";
    if (lang === "kn") return "kn-IN";
    return "en-IN";
  };

  const { isRecording, isProcessing, startRecognition, stopRecognition, transcript } = useSpeechRecognition({
    recognitionLang: getRecognitionLang(language),
    uiLanguage: language,
    onFinalResult: (text) => {
      setVoiceError(null);
      setDisplayedPrompt(text);
      void getAIResponse(text);
    },
    onError: (message) => {
      setVoiceError(message);
    },
  });

  useEffect(() => {
    return () => {
      stopTextToSpeech();
    };
  }, []);

  const speakText = useCallback((text: string) => {
    stopTextToSpeech();
    setIsSpeaking(true);
    playTextToSpeech({
      text,
      language: (language as "en" | "hi" | "kn") || "en",
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (err) => {
        console.warn("Speech error:", err);
        setIsSpeaking(false);
      },
    });
  }, [language]);

  const getAIResponse = async (text: string) => {
    if (!text.trim()) return;

    setIsLoading(true);
    setResponse("");
    setIsOfflineAdvisory(false);
    let fullResponse = "";

    // 1. If device is completely offline, immediately provide offline agricultural advisory
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const offlineAnswer = getOfflineFarmerAdvisory(text, (language as "en" | "hi" | "kn") || "en");
      setResponse(offlineAnswer);
      setIsOfflineAdvisory(true);
      setIsLoading(false);
      speakText(offlineAnswer);
      return;
    }

    try {
      // 2. Try online streaming fetch with a reasonable 20-second timeout controller
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      let bodyStream: ReadableStream<Uint8Array> | null = null;

      try {
        const resp = await fetch(CHAT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: [{ role: "user", content: text }],
            language,
            stream: true,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (resp.ok && resp.body) {
          bodyStream = resp.body;
        } else if (resp.status === 429) {
          throw new Error("RATE_LIMIT");
        } else if (resp.status === 402) {
          throw new Error("QUOTA");
        }
      } catch (fetchErr: any) {
        clearTimeout(timeoutId);
        console.warn("Direct stream fetch error:", fetchErr);
      }

      // If streaming response was received:
      if (bodyStream) {
        const reader = bodyStream.getReader();
        const decoder = new TextDecoder();
        let textBuffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          textBuffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
            let line = textBuffer.slice(0, newlineIndex);
            textBuffer = textBuffer.slice(newlineIndex + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const jsonStr = line.slice(6).trim();
            if (jsonStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                fullResponse += content;
                setResponse(fullResponse);
              }
            } catch { }
          }
        }
      }

      // 3. If streaming didn't produce fullResponse, try native supabase.functions.invoke non-streaming JSON
      if (!fullResponse) {
        try {
          const { data, error: fnError } = await supabase.functions.invoke("farmer-chat", {
            headers: {
              apikey: SUPABASE_PUBLISHABLE_KEY,
            },
            body: {
              messages: [{ role: "user", content: text }],
              language,
              stream: false,
            },
          });

          if (!fnError && data?.reply) {
            fullResponse = data.reply;
            setResponse(fullResponse);
          }
        } catch (invokeErr) {
          console.warn("supabase.functions.invoke error:", invokeErr);
        }
      }

      // 4. If online response was received, speak it
      if (fullResponse) {
        speakText(fullResponse);
        return;
      }

      // 5. If neither streaming nor invoke produced a response, engage offline advisory engine
      console.log("Engaging offline agricultural advisory engine for query:", text);
      const offlineAnswer = getOfflineFarmerAdvisory(text, (language as "en" | "hi" | "kn") || "en");
      fullResponse = offlineAnswer;
      setResponse(fullResponse);
      setIsOfflineAdvisory(true);
      speakText(fullResponse);
    } catch (e: any) {
      console.warn("Voice assistant exception, providing offline agricultural advisory fallback:", e);
      const offlineAnswer = getOfflineFarmerAdvisory(text, (language as "en" | "hi" | "kn") || "en");
      fullResponse = offlineAnswer;
      setResponse(fullResponse);
      setIsOfflineAdvisory(true);
      speakText(offlineAnswer);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedQuestion.trim() || isLoading) return;
    const q = typedQuestion.trim();
    setDisplayedPrompt(q);
    setTypedQuestion("");
    setVoiceError(null);
    void getAIResponse(q);
  };

  const startRecording = () => {
    if (isProcessing) return;
    stopTextToSpeech();
    setIsSpeaking(false);
    setVoiceError(null);
    setResponse("");
    startRecognition();
  };

  const stopRecording = () => {
    stopRecognition();
  };

  const stopSpeaking = () => {
    stopTextToSpeech();
    setIsSpeaking(false);
  };

  return (
    <div className="w-full max-w-lg tablet:max-w-2xl lg:max-w-3xl mx-auto px-4 xs:px-6 pt-6 pb-28 tablet:pb-32 flex flex-col items-center">
      <h1 className="text-xl xs:text-2xl font-heading font-bold text-foreground mb-2 flex items-center gap-2">
        <span>🎙️</span>
        <span>{t("voiceTitle")}</span>
      </h1>
      <p className="text-muted-foreground text-center text-sm xs:text-base mb-6 max-w-md">{t("voiceDescription")}</p>

      {/* Voice Recording Mic Button */}
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isLoading || isProcessing}
        aria-label={isRecording ? "Stop voice recording" : isProcessing ? "Processing voice recording" : "Start voice recording"}
        className={`w-28 h-28 xs:w-32 xs:h-32 rounded-full flex items-center justify-center transition-all touch-target ${isRecording
          ? "bg-destructive animate-recording shadow-lg shadow-destructive/30"
          : isLoading || isProcessing
            ? "bg-muted cursor-not-allowed"
            : "bg-primary hover:opacity-90 active:scale-95 shadow-lg shadow-primary/30"
          }`}
      >
        {isLoading || isProcessing ? (
          <Loader2 className="w-12 h-12 text-muted-foreground animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-12 h-12 text-destructive-foreground" />
        ) : (
          <Mic className="w-12 h-12 text-primary-foreground" />
        )}
      </button>

      <p className="mt-5 text-base xs:text-lg font-semibold text-foreground text-center">
        {isLoading
          ? t("analyzing")
          : isProcessing
            ? language === "kn"
              ? "ಧ್ವನಿಯನ್ನು ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ..."
              : language === "hi"
                ? "आवाज़ समझी जा रही है..."
                : "Transcribing voice..."
            : isRecording
              ? t("listening")
              : t("tapToSpeak")}
      </p>

      {isRecording && transcript && (
        <p className="mt-2 px-4 py-2 rounded-xl bg-muted/60 text-sm text-foreground text-center max-w-md animate-pulse">
          "{transcript}"
        </p>
      )}

      {/* Voice Error Notice with direct guidance to text alternative */}
      {voiceError && (
        <div className="mt-4 w-full bg-destructive/10 border border-destructive/20 rounded-2xl p-4 text-xs sm:text-sm text-destructive flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold block">{voiceError}</span>
            <span className="opacity-90 mt-0.5 block">{t("voiceErrorAlternative")}</span>
          </div>
        </div>
      )}

      {/* Text Alternative Input Form (For noisy environments, mic denial, or speech failure) */}
      <form onSubmit={handleTextSubmit} className="mt-6 w-full flex items-center gap-2">
        <label htmlFor={textInputId} className="sr-only">
          {t("typeQuestionInstead")}
        </label>
        <input
          id={textInputId}
          type="text"
          value={typedQuestion}
          onChange={(e) => setTypedQuestion(e.target.value)}
          placeholder={t("typeQuestionInstead")}
          disabled={isLoading}
          className="flex-1 bg-card border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary shadow-sm transition-all"
        />
        <button
          type="submit"
          disabled={!typedQuestion.trim() || isLoading}
          aria-label={t("sendQuestion")}
          className="px-4 py-3 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all flex items-center gap-1.5 touch-target shadow-sm flex-shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>{t("sendQuestion")}</span>
        </button>
      </form>

      {/* Spoken or Typed Question Display */}
      {(displayedPrompt || transcript) && (
        <div className="mt-6 w-full bg-card rounded-2xl p-4 sm:p-5 shadow-[var(--card-shadow)] border border-border">
          <p className="text-xs sm:text-sm text-muted-foreground mb-1">
            {language === "kn" ? "ನೀವು ಕೇಳಿದ್ದು:" : language === "hi" ? "आपने पूछा:" : "Your question:"}
          </p>
          <p className="text-foreground font-semibold text-sm xs:text-base">
            {displayedPrompt || transcript}
          </p>
        </div>
      )}

      {/* AI Response Card with Audio Read-Aloud */}
      {response && (
        <div className="mt-4 w-full bg-primary/5 rounded-2xl p-5 border border-primary/20">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {isOfflineAdvisory
                  ? (language === "kn" ? "ರೈತ ಮಿತ್ರ ಕೃಷಿ ಸಲಹೆ (ಆಫ್‌ಲೈನ್)" : language === "hi" ? "रैथा मित्र कृषि सलाह (ऑफ़लाइन)" : "AI Advisory (Offline Knowledgebase)")
                  : "AI Response"}
              </span>
            </div>
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="text-xs px-3 py-1 rounded-full bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors touch-target"
              >
                {t("stopSpeaking")}
              </button>
            )}
            {!isSpeaking && !isLoading && (
              <button
                onClick={() => speakText(response)}
                className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors touch-target"
              >
                {t("speakResponse")}
              </button>
            )}
          </div>
          <div className="prose prose-sm max-w-none [&_strong]:text-foreground [&_li]:text-foreground [&_p]:text-foreground [&_p]:my-1">
            <ReactMarkdown>{response}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceTab;
