import { useState, useRef, useEffect, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Send, Mic, MicOff, Bot, User, Loader2, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { playTextToSpeech, stopTextToSpeech } from "@/lib/textToSpeech";
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import { getOfflineFarmerAdvisory } from "@/lib/farmerAdvisoryEngine";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const CHAT_URL = `${SUPABASE_URL}/functions/v1/farmer-chat`;

const HelplineTab = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
      void sendMessage(text);
    },
    onError: (message) => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString(), role: "assistant", content: `⚠️ ${message}` },
      ]);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      stopTextToSpeech();
    };
  }, []);

  const speakText = useCallback((text: string, msgId: string) => {
    stopTextToSpeech();
    setSpeakingId(msgId);
    playTextToSpeech({
      text,
      language: (language as "en" | "hi" | "kn") || "en",
      onStart: () => setSpeakingId(msgId),
      onEnd: () => setSpeakingId(null),
      onError: (err) => {
        console.warn("Speech error in HelplineTab:", err);
        setSpeakingId(null);
      },
    });
  }, [language]);

  const stopSpeaking = () => {
    stopTextToSpeech();
    setSpeakingId(null);
  };

  const streamChat = async (allMessages: { role: string; content: string }[]) => {
    let bodyStream: ReadableStream<Uint8Array> | null = null;

    // 1. Try native supabase.functions.invoke first
    try {
      const { data, error: fnError } = await supabase.functions.invoke("farmer-chat", {
        body: { messages: allMessages, language },
      });

      if (!fnError && data) {
        if (typeof (data as any).getReader === "function") {
          bodyStream = data as ReadableStream<Uint8Array>;
        } else if (data.body && typeof data.body.getReader === "function") {
          bodyStream = data.body as ReadableStream<Uint8Array>;
        }
      }
    } catch (invokeErr) {
      console.warn("HelplineTab invoke fallback to direct fetch:", invokeErr);
    }

    // 2. Direct fetch with full headers if invoke did not yield a stream
    if (!bodyStream) {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages, language }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Error ${resp.status}`);
      }
      if (!resp.body) throw new Error("No response body");
      bodyStream = resp.body;
    }

    const reader = bodyStream.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";
    let assistantSoFar = "";
    let streamDone = false;
    const msgId = (Date.now() + 1).toString();

    while (!streamDone) {
      const { done, value } = await reader.read();
      if (done) break;
      textBuffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
        let line = textBuffer.slice(0, newlineIndex);
        textBuffer = textBuffer.slice(newlineIndex + 1);
        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") { streamDone = true; break; }
        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            assistantSoFar += content;
            setMessages((prev) => {
              const last = prev[prev.length - 1];
              if (last?.role === "assistant" && last.id === msgId) {
                return prev.map((m) => m.id === msgId ? { ...m, content: assistantSoFar } : m);
              }
              return [...prev, { id: msgId, role: "assistant", content: assistantSoFar }];
            });
          }
        } catch {
          textBuffer = line + "\n" + textBuffer;
          break;
        }
      }
    }

    // Auto-speak the response
    if (assistantSoFar) {
      speakText(assistantSoFar, msgId);
    }
  };

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const allMsgs = [...messages, userMsg].map(({ role, content }) => ({ role, content }));

    try {
      await streamChat(allMsgs);
    } catch (e: any) {
      console.warn("Chat online error, using offline advisory fallback:", e);
      const offlineReply = getOfflineFarmerAdvisory(msg, (language as "en" | "hi" | "kn") || "en");
      const fallbackId = (Date.now() + 1).toString();
      setMessages((prev) => [
        ...prev,
        { id: fallbackId, role: "assistant", content: offlineReply },
      ]);
      speakText(offlineReply, fallbackId);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoice = () => {
    if (isRecording) {
      stopRecognition();
      return;
    }

    if (isProcessing) return;

    stopSpeaking();
    startRecognition();
  };

  return (
    <div className="w-full max-w-lg tablet:max-w-3xl lg:max-w-4xl mx-auto flex flex-col h-[calc(100dvh-4rem-env(safe-area-inset-bottom,0px))] pb-20">
      <div className="px-4 pt-4 pb-2 border-b border-border/40">
        <h1 className="text-xl xs:text-2xl font-heading font-bold text-foreground flex items-center gap-2">
          <span>💬</span>
          <span>{t("helplineTitle")}</span>
        </h1>
        <p className="text-muted-foreground text-xs xs:text-sm">{t("helplineDescription")}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 shadow-md border-2 border-primary/20 bg-white/90">
              <img src="/app-logo.png" alt="Raita Mitra" className="w-full h-full object-contain" />
            </div>
            <p className="font-heading font-bold text-base text-foreground">{t("appName")}</p>
            <p className="text-xs xs:text-sm mt-1 max-w-xs mx-auto">{t("helplineDescription")}</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-primary text-primary-foreground rounded-br-sm shadow-sm"
                : "bg-card border border-border text-foreground rounded-bl-sm shadow-sm"
            }`}>
              {msg.role === "assistant" ? (
                <div>
                  <div className="prose prose-sm max-w-none [&_strong]:text-foreground [&_li]:text-foreground [&_p]:text-foreground [&_p]:my-1">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={() => speakingId === msg.id ? stopSpeaking() : speakText(msg.content, msg.id)}
                      className="flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors p-1 touch-target min-h-[36px]"
                    >
                      {speakingId === msg.id ? <VolumeX className="w-4 h-4 text-destructive" /> : <Volume2 className="w-4 h-4" />}
                      <span>{speakingId === msg.id ? t("stopSpeaking") : t("speakResponse")}</span>
                    </button>
                  </div>
                </div>
              ) : (
                msg.content
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-secondary" />
              </div>
            )}
          </div>
        ))}

        {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-2 justify-start">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 py-3 border-t border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVoice}
            disabled={isProcessing}
            aria-label={isRecording ? "Stop voice input" : isProcessing ? "Processing voice input" : "Start voice input"}
            className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all touch-target ${
              isRecording
                ? "bg-destructive animate-recording text-destructive-foreground shadow-md"
                : isProcessing
                ? "bg-primary/20 text-primary cursor-wait"
                : "bg-muted hover:bg-muted/80 text-foreground"
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            ) : isRecording ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => {
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
              }, 300);
            }}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={t("typeMessage")}
            className="flex-1 bg-muted rounded-xl px-4 py-3 text-base text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 min-h-[48px]"
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || isProcessing || !input.trim()}
            aria-label="Send message"
            className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 touch-target shadow-sm"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        {(isRecording || isProcessing) && (
          <p className="mt-2 text-xs text-primary font-medium flex items-center gap-1.5 animate-pulse">
            <span>●</span>
            <span>
              {isProcessing
                ? language === "kn"
                  ? "ಧ್ವನಿಯನ್ನು ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ..."
                  : language === "hi"
                  ? "आवाज़ समझी जा रही है..."
                  : "Transcribing voice..."
                : transcript || t("listening")}
            </span>
          </p>
        )}
      </div>
    </div>
  );
};

export default HelplineTab;
