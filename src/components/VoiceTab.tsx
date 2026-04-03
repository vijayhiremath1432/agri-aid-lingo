import { useState, useRef, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mic, MicOff, Volume2, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/farmer-chat`;

const VoiceTab = () => {
  const { t, language } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef("");

  const langMap: Record<string, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };

  const speakText = useCallback((text: string) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const cleaned = text.replace(/[#*_`]/g, "").replace(/\n+/g, ". ");
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = langMap[language] || "en-IN";
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    synth.speak(utterance);
  }, [language]);

  const getAIResponse = async (text: string) => {
    setIsLoading(true);
    setResponse("");
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: text }],
          language,
        }),
      });

      if (!resp.ok) throw new Error(`Error ${resp.status}`);
      if (!resp.body) throw new Error("No response body");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let fullResponse = "";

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
          } catch {}
        }
      }

      if (fullResponse) {
        speakText(fullResponse);
      }
    } catch (e: any) {
      setResponse(`⚠️ ${e.message || "Something went wrong"}`);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setResponse("Speech recognition not supported in this browser. Please use Chrome.");
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    const recognition = new SpeechRecognition();
    recognition.lang = langMap[language] || "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;
    transcriptRef.current = "";

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join("");
      transcriptRef.current = text;
      setTranscript(text);
    };

    recognition.onend = () => {
      setIsRecording(false);
      const finalText = transcriptRef.current;
      if (finalText.trim()) {
        getAIResponse(finalText);
      }
    };

    recognition.onerror = (e: any) => {
      console.error("Speech recognition error:", e.error);
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setTranscript("");
    setResponse("");
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="px-4 pt-6 pb-24 flex flex-col items-center">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🎙️ {t("voiceTitle")}</h1>
      <p className="text-muted-foreground text-center mb-10">{t("voiceDescription")}</p>

      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isLoading}
        className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
          isRecording
            ? "bg-destructive animate-recording shadow-lg shadow-destructive/30"
            : isLoading
            ? "bg-muted cursor-not-allowed"
            : "bg-primary hover:opacity-90 shadow-lg shadow-primary/30"
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-12 h-12 text-muted-foreground animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-12 h-12 text-destructive-foreground" />
        ) : (
          <Mic className="w-12 h-12 text-primary-foreground" />
        )}
      </button>

      <p className="mt-6 text-lg font-semibold text-foreground">
        {isLoading ? t("analyzing") : isRecording ? t("listening") : t("tapToSpeak")}
      </p>

      {transcript && (
        <div className="mt-6 w-full bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
          <p className="text-sm text-muted-foreground mb-1">{language === "kn" ? "ನೀವು ಹೇಳಿದ್ದು:" : language === "hi" ? "आपने कहा:" : "You said:"}</p>
          <p className="text-foreground font-semibold">{transcript}</p>
        </div>
      )}

      {response && (
        <div className="mt-4 w-full bg-primary/5 rounded-2xl p-5 border border-primary/20">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-primary">AI Response</span>
            </div>
            {isSpeaking && (
              <button onClick={stopSpeaking} className="text-xs px-3 py-1 rounded-full bg-destructive/10 text-destructive font-medium">
                {t("stopSpeaking")}
              </button>
            )}
            {!isSpeaking && !isLoading && (
              <button onClick={() => speakText(response)} className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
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
