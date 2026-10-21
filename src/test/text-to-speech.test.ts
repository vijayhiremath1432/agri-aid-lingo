import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanTextForSpeech, splitIntoSpeechChunks, playTextToSpeech, stopTextToSpeech } from "@/lib/textToSpeech";

describe("Text-to-Speech Engine", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    stopTextToSpeech();
  });

  describe("cleanTextForSpeech", () => {
    it("strips markdown headings, bold, italics and bullet characters", () => {
      const raw = "### *ಕೃಷಿ ಸಲಹೆ*\n- **ರೈತರಿಗೆ** ಸಲಹೆಗಳು: `ಗೊಬ್ಬರ` ಹಾಕಿ.";
      const cleaned = cleanTextForSpeech(raw);
      expect(cleaned).not.toContain("#");
      expect(cleaned).not.toContain("*");
      expect(cleaned).not.toContain("`");
      expect(cleaned).toContain("ಕೃಷಿ ಸಲಹೆ");
      expect(cleaned).toContain("ರೈತರಿಗೆ ಸಲಹೆಗಳು");
    });

    it("strips URLs and web links", () => {
      const raw = "Visit https://pmkisan.gov.in for direct benefit details.";
      const cleaned = cleanTextForSpeech(raw);
      expect(cleaned).not.toContain("https://pmkisan.gov.in");
      expect(cleaned).toContain("Visit");
      expect(cleaned).toContain("for direct benefit details.");
    });

    it("removes agricultural and common UI emojis", () => {
      const raw = "🌾 ರಾಗಿ ಬೆಳೆ 🌿 ರೋಗ ನಿರ್ವಹಣೆ ☀️ ನೀರು ಹಾಕಿ ⚡";
      const cleaned = cleanTextForSpeech(raw);
      expect(cleaned).not.toContain("🌾");
      expect(cleaned).not.toContain("🌿");
      expect(cleaned).not.toContain("☀️");
      expect(cleaned).not.toContain("⚡");
      expect(cleaned).toContain("ರಾಗಿ ಬೆಳೆ");
    });
  });

  describe("splitIntoSpeechChunks", () => {
    it("returns empty array for empty or whitespace text", () => {
      expect(splitIntoSpeechChunks("")).toEqual([]);
      expect(splitIntoSpeechChunks("   ")).toEqual([]);
    });

    it("keeps short sentences under 150 chars as single chunks", () => {
      const shortText = "ಇಂದು ಹವಾಮಾನವು ಉತ್ತಮವಾಗಿದೆ. ಮಣ್ಣಿನ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ.";
      const chunks = splitIntoSpeechChunks(shortText, 150);
      expect(chunks.length).toBeGreaterThan(0);
      chunks.forEach((chunk) => {
        expect(chunk.length).toBeLessThanOrEqual(150);
      });
    });

    it("splits long paragraphs across sentence or phrase boundaries so chunks stay <= 150 chars", () => {
      const longText =
        "ಟೊಮೆಟೊ ಬೆಳೆಯಲ್ಲಿ ಎಲೆ ಸುರುಟು ರೋಗ ಅಥವಾ ಎಲೆ ಚುಕ್ಕೆ ರೋಗ ಕಂಡುಬಂದಲ್ಲಿ ರೈತರು ತಕ್ಷಣವೇ ಬೇವಿನ ಎಣ್ಣೆ ಅಥವಾ ಶಿಲೀಂಧ್ರನಾಶಕವನ್ನು ಸಿಂಪಡಿಸಬೇಕು. ರೋಗಪೀಡಿತ ಎಲೆಗಳನ್ನು ಕಿತ್ತು ನಾಶಪಡಿಸುವುದು ಅತ್ಯಂತ ಮುಖ್ಯ. ಜಮೀನಿನಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ಕಾಲುವೆ ನಿರ್ವಹಣೆ ಮಾಡಬೇಕು ಮತ್ತು ಅತಿಯಾದ ಸಾರಜನಕ ಗೊಬ್ಬರ ಬಳಕೆಯನ್ನು ಕಡಿಮೆ ಮಾಡಬೇಕು.";
      const chunks = splitIntoSpeechChunks(longText, 150);
      expect(chunks.length).toBeGreaterThan(1);
      chunks.forEach((chunk) => {
        expect(chunk.length).toBeLessThanOrEqual(150);
      });
    });

    it("handles Hindi text with danda (।) sentence markers", () => {
      const hindiText =
        "गेहूं की फसल में पीला रतुआ रोग के लक्षण दिखाई देने पर प्रोपिकोनाज़ोल का छिड़काव करें। खेत में जल निकासी की उचित व्यवस्था रखें और संतुलित उर्वरक का प्रयोग करें।";
      const chunks = splitIntoSpeechChunks(hindiText, 150);
      expect(chunks.length).toBeGreaterThan(0);
      chunks.forEach((chunk) => {
        expect(chunk.length).toBeLessThanOrEqual(150);
      });
    });
  });

  describe("playTextToSpeech & stopTextToSpeech lifecycle", () => {
    it("immediately triggers onEnd when given empty text", () => {
      const onEnd = vi.fn();
      playTextToSpeech({ text: "", language: "kn", onEnd });
      expect(onEnd).toHaveBeenCalledTimes(1);
    });

    it("stops cleanly without errors when stopTextToSpeech is invoked", () => {
      expect(() => stopTextToSpeech()).not.toThrow();
    });
  });
});
