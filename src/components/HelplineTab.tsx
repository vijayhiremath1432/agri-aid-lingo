import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Send, Mic, MicOff, Bot, User } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const sampleResponses: Record<string, Record<string, string>> = {
  en: {
    default: "I'm your farming assistant! I can help with crop advice, soil health, pest control, weather planning, and government schemes. What would you like to know?",
    crop: "For the current season, I recommend planting drought-resistant varieties like Ragi or Jowar. Ensure proper spacing of 30cm between plants. Use organic compost as base fertilizer.",
    soil: "Based on typical soil conditions in your area, I recommend getting a Soil Health Card test. Apply lime if pH is below 6.0. Add organic matter like farmyard manure to improve soil structure.",
    pest: "For common pest issues: Use neem oil spray (5ml/L water) every 15 days as preventive measure. For severe infestations, contact your local Krishi Vigyan Kendra for targeted solutions.",
  },
  hi: {
    default: "मैं आपका कृषि सहायक हूं! मैं फसल सलाह, मिट्टी का स्वास्थ्य, कीट नियंत्रण, मौसम योजना और सरकारी योजनाओं में मदद कर सकता हूं। आप क्या जानना चाहेंगे?",
    crop: "वर्तमान मौसम के लिए, मैं सूखा-प्रतिरोधी किस्में जैसे रागी या ज्वार लगाने की सलाह देता हूं। पौधों के बीच 30 सेमी की उचित दूरी सुनिश्चित करें।",
    soil: "मैं मिट्टी स्वास्थ्य कार्ड परीक्षण कराने की सलाह देता हूं। अगर pH 6.0 से कम है तो चूना डालें। मिट्टी की संरचना सुधारने के लिए गोबर की खाद मिलाएं।",
    pest: "कीट समस्या के लिए: हर 15 दिन में नीम तेल का छिड़काव (5ml/L पानी) करें। गंभीर संक्रमण के लिए अपने स्थानीय कृषि विज्ञान केंद्र से संपर्क करें।",
  },
  kn: {
    default: "ನಾನು ನಿಮ್ಮ ಕೃಷಿ ಸಹಾಯಕ! ಬೆಳೆ ಸಲಹೆ, ಮಣ್ಣಿನ ಆರೋಗ್ಯ, ಕೀಟ ನಿಯಂತ್ರಣ, ಹವಾಮಾನ ಯೋಜನೆ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ನೀವು ಏನು ತಿಳಿಯಲು ಬಯಸುತ್ತೀರಿ?",
    crop: "ಪ್ರಸ್ತುತ ಋತುವಿಗೆ ರಾಗಿ ಅಥವಾ ಜೋಳದಂತಹ ಬರ-ನಿರೋಧಕ ತಳಿಗಳನ್ನು ಬೆಳೆಯಿರಿ. ಸಸ್ಯಗಳ ನಡುವೆ 30cm ಅಂತರ ಇರಿಸಿ.",
    soil: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ. pH 6.0 ಕ್ಕಿಂತ ಕಡಿಮೆಯಿದ್ದರೆ ಸುಣ್ಣ ಹಾಕಿ. ಮಣ್ಣಿನ ರಚನೆ ಸುಧಾರಿಸಲು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಸೇರಿಸಿ.",
    pest: "ಕೀಟ ಸಮಸ್ಯೆಗೆ: ಪ್ರತಿ 15 ದಿನಕ್ಕೆ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ (5ml/L ನೀರು). ತೀವ್ರ ಸಮಸ್ಯೆಗೆ ನಿಮ್ಮ ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು ಸಂಪರ್ಕಿಸಿ.",
  },
};

const HelplineTab = () => {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "assistant", content: sampleResponses[language]?.default || sampleResponses.en.default },
  ]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getResponse = (msg: string): string => {
    const lower = msg.toLowerCase();
    const lang = language as keyof typeof sampleResponses;
    const responses = sampleResponses[lang] || sampleResponses.en;

    if (lower.includes("crop") || lower.includes("फसल") || lower.includes("ಬೆಳೆ") || lower.includes("grow") || lower.includes("plant"))
      return responses.crop;
    if (lower.includes("soil") || lower.includes("मिट्टी") || lower.includes("ಮಣ್ಣು"))
      return responses.soil;
    if (lower.includes("pest") || lower.includes("कीट") || lower.includes("ಕೀಟ") || lower.includes("bug") || lower.includes("disease"))
      return responses.pest;
    return responses.default;
  };

  const sendMessage = (text?: string) => {
    const msg = text || input.trim();
    if (!msg) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    setTimeout(() => {
      const botMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: getResponse(msg) };
      setMessages((prev) => [...prev, botMsg]);
    }, 1000);
  };

  const toggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const langMap: Record<string, string> = { en: "en-IN", hi: "hi-IN", kn: "kn-IN" };
    const recognition = new SpeechRecognition();
    recognition.lang = langMap[language] || "en-IN";
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      sendMessage(text);
    };
    recognition.onend = () => setIsRecording(false);
    recognition.onerror = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] pb-16">
      <div className="px-4 pt-6 pb-3">
        <h1 className="text-2xl font-heading font-bold text-foreground">💬 {t("helplineTitle")}</h1>
        <p className="text-muted-foreground text-sm">{t("helplineDescription")}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-md"
                  : "bg-card border border-border text-foreground rounded-bl-md"
              }`}
            >
              {msg.content}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                <User className="w-4 h-4 text-secondary" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 py-3 border-t border-border bg-background">
        <div className="flex gap-2">
          <button
            onClick={toggleVoice}
            className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
              isRecording ? "bg-destructive animate-recording" : "bg-muted hover:bg-muted/80"
            }`}
          >
            {isRecording ? <MicOff className="w-5 h-5 text-destructive-foreground" /> : <Mic className="w-5 h-5 text-muted-foreground" />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={t("typeMessage")}
            className="flex-1 bg-muted rounded-xl px-4 py-2 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            onClick={() => sendMessage()}
            className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 hover:opacity-90 active:scale-95 transition-all"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelplineTab;
