import { useState, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mic, MicOff, Volume2 } from "lucide-react";

const VoiceTab = () => {
  const { t, language } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const recognitionRef = useRef<any>(null);

  const langMap: Record<string, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setResponse("Speech recognition not supported in this browser. Please use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = langMap[language] || "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join("");
      setTranscript(text);
    };

    recognition.onend = () => {
      setIsRecording(false);
      if (transcript) {
        setResponse(
          language === "hi"
            ? "आपकी फसल के लिए सुझाव: कृपया नीम तेल का छिड़काव करें और NPK उर्वरक का उपयोग करें।"
            : language === "kn"
            ? "ನಿಮ್ಮ ಬೆಳೆಗೆ ಸಲಹೆ: ದಯವಿಟ್ಟು ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ ಮತ್ತು NPK ಗೊಬ್ಬರ ಬಳಸಿ."
            : "Suggestion for your crop: Please apply neem oil spray and use NPK fertilizer for optimal growth."
        );
      }
    };

    recognition.onerror = () => setIsRecording(false);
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

  return (
    <div className="px-4 pt-6 pb-24 flex flex-col items-center">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🎙️ {t("voiceTitle")}</h1>
      <p className="text-muted-foreground text-center mb-10">{t("voiceDescription")}</p>

      <button
        onClick={isRecording ? stopRecording : startRecording}
        className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
          isRecording
            ? "bg-destructive animate-recording shadow-lg shadow-destructive/30"
            : "bg-primary hover:opacity-90 shadow-lg shadow-primary/30"
        }`}
      >
        {isRecording ? (
          <MicOff className="w-12 h-12 text-destructive-foreground" />
        ) : (
          <Mic className="w-12 h-12 text-primary-foreground" />
        )}
      </button>

      <p className="mt-6 text-lg font-semibold text-foreground">
        {isRecording ? t("listening") : t("tapToSpeak")}
      </p>

      {transcript && (
        <div className="mt-6 w-full bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
          <p className="text-sm text-muted-foreground mb-1">You said:</p>
          <p className="text-foreground font-semibold">{transcript}</p>
        </div>
      )}

      {response && (
        <div className="mt-4 w-full bg-primary/5 rounded-2xl p-5 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Volume2 className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-primary">AI Response</span>
          </div>
          <p className="text-foreground">{response}</p>
        </div>
      )}
    </div>
  );
};

export default VoiceTab;
