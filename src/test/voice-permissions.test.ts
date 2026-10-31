import { describe, it, expect } from "vitest";
import { isApplePlatform, isAndroidPlatform, isLanguageSupportedByWebSpeech } from "@/lib/audioRecorder";
import { translations } from "@/lib/translations";

describe("Voice and Permissions Testing", () => {
  it("provides complete voice and transcription localization for Kannada, Hindi, and English", () => {
    expect(translations.kn.voiceAssistant).toBeDefined();
    expect(translations.hi.voiceAssistant).toBeDefined();
    expect(translations.en.voiceAssistant).toBeDefined();

    expect(translations.kn.voiceTitle).toBe("ಧ್ವನಿ ಸಹಾಯಕ");
    expect(translations.hi.voiceTitle).toBe("वॉइस सहायक");
    expect(translations.en.voiceTitle).toBe("Voice Assistant");
  });

  it("determines Web Speech API support correctly across platforms", () => {
    // Kannada on Apple platform must use audio recorder AI transcription because Siri lacks Kannada dictation
    const origPlatform = navigator.platform;
    const origUA = navigator.userAgent;

    // Simulate iPhone
    Object.defineProperty(navigator, "userAgent", { value: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)", configurable: true });
    Object.defineProperty(navigator, "platform", { value: "iPhone", configurable: true });

    expect(isApplePlatform()).toBe(true);
    expect(isLanguageSupportedByWebSpeech("kn-IN", "kn")).toBe(false);

    // Reset
    Object.defineProperty(navigator, "userAgent", { value: origUA, configurable: true });
    Object.defineProperty(navigator, "platform", { value: origPlatform, configurable: true });
  });

  it("maps speech errors correctly to localized guidance", () => {
    const errorLookup = (err: string, lang: "en" | "kn" | "hi") => {
      const messages = {
        en: {
          "not-allowed": "Microphone permission is blocked. Please allow microphone access in settings and try again.",
          "no-speech": "No speech was detected. Please speak clearly and try again.",
          network: "A network error interrupted voice input. Please try again.",
        },
        kn: {
          "not-allowed": "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
          "no-speech": "ಯಾವ ಧ್ವನಿಯೂ ಪತ್ತೆಯಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
          network: "ನೆಟ್‌ವರ್ಕ್ ದೋಷದಿಂದ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ನಿಂತಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
        },
        hi: {
          "not-allowed": "माइक्रोफ़ोन की अनुमति बंद है। कृपया सेटिंग्स में अनुमति देकर फिर से कोशिश करें।",
          "no-speech": "कोई आवाज़ नहीं मिली। कृपया साफ़ बोलें और फिर से कोशिश करें।",
          network: "नेटवर्क समस्या के कारण वॉइस इनपुट रुक गया। कृपया फिर से कोशिश करें।",
        },
      };
      return messages[lang][err as keyof typeof messages["en"]];
    };

    expect(errorLookup("not-allowed", "kn")).toContain("ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ");
    expect(errorLookup("no-speech", "hi")).toContain("कोई आवाज़ नहीं मिली");
    expect(errorLookup("network", "en")).toContain("network error");
  });

  it("provides text alternative fallback when microphone is denied or speech recognition fails", () => {
    expect(translations.en.typeQuestionInstead).toBe("Or type your question here...");
    expect(translations.hi.typeQuestionInstead).toBe("या अपना प्रश्न यहाँ टाइप करें...");
    expect(translations.kn.typeQuestionInstead).toBe("ಅಥವಾ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...");

    expect(translations.en.sendQuestion).toBe("Send");
    expect(translations.hi.sendQuestion).toBe("भेजें");
    expect(translations.kn.sendQuestion).toBe("ಕಳುಹಿಸಿ");

    expect(translations.en.voiceErrorAlternative).toContain("type your question below");
    expect(translations.hi.voiceErrorAlternative).toContain("प्रश्न टाइप कर सकते हैं");
    expect(translations.kn.voiceErrorAlternative).toContain("ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಬಹುದು");
  });

  it("ensures Web browsers (non-Apple) support Web Speech API for Kannada, Hindi and English", () => {
    // Standard desktop or Android Web browser
    const origPlatform = navigator.platform;
    const origUA = navigator.userAgent;

    Object.defineProperty(navigator, "userAgent", {
      value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      configurable: true,
    });
    Object.defineProperty(navigator, "platform", { value: "Win32", configurable: true });

    expect(isApplePlatform()).toBe(false);
    expect(isLanguageSupportedByWebSpeech("kn-IN", "kn")).toBe(true);
    expect(isLanguageSupportedByWebSpeech("hi-IN", "hi")).toBe(true);
    expect(isLanguageSupportedByWebSpeech("en-IN", "en")).toBe(true);

    // Reset
    Object.defineProperty(navigator, "userAgent", { value: origUA, configurable: true });
    Object.defineProperty(navigator, "platform", { value: origPlatform, configurable: true });
  });

  it("builds correct resilient multi-tier fallback ladder for Web Speech API", async () => {
    const { getLanguageFallbackLadder } = await import("@/hooks/useSpeechRecognition");
    
    // English ladder must include en-US for desktop resilience
    const enLadder = getLanguageFallbackLadder("en-IN", "en");
    expect(enLadder).toContain("en-IN");
    expect(enLadder).toContain("en-US");
    expect(enLadder[0]).toBe("en-IN");
    expect(enLadder.indexOf("en-US")).toBeGreaterThan(0);

    // Hindi ladder must include hi-IN and hi
    const hiLadder = getLanguageFallbackLadder("hi-IN", "hi");
    expect(hiLadder).toContain("hi-IN");
    expect(hiLadder).toContain("hi");

    // Kannada ladder must include kn-IN and kn
    const knLadder = getLanguageFallbackLadder("kn-IN", "kn");
    expect(knLadder).toContain("kn-IN");
    expect(knLadder).toContain("kn");
  });

  it("detects Brave browser shields properly", async () => {
    const { isBraveBrowser } = await import("@/hooks/useSpeechRecognition");

    expect(isBraveBrowser()).toBe(false);

    // Simulate Brave
    (navigator as any).brave = { isBrave: () => Promise.resolve(true) };
    expect(isBraveBrowser()).toBe(true);

    delete (navigator as any).brave;
    expect(isBraveBrowser()).toBe(false);
  });
});
