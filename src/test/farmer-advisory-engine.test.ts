import { describe, it, expect } from "vitest";
import { getOfflineFarmerAdvisory } from "@/lib/farmerAdvisoryEngine";

describe("Farmer Advisory Engine (Offline Agricultural Knowledgebase)", () => {
  it("provides comprehensive Paddy advisory for 'tell me about paddy' in English", () => {
    const response = getOfflineFarmerAdvisory("tell me about paddy", "en");
    expect(response).toContain("Paddy (Rice)");
    expect(response).toContain("1800-180-1551");
    expect(response).toContain("Stem Borer");
    expect(response).toContain("Brown Plant Hopper");
  });

  it("provides localized Paddy advisory in Kannada (ಕನ್ನಡ) for 'ಭತ್ತದ ಬಗ್ಗೆ ತಿಳಿಸಿ'", () => {
    const response = getOfflineFarmerAdvisory("ಭತ್ತದ ಬಗ್ಗೆ ತಿಳಿಸಿ", "kn");
    expect(response).toContain("ಭತ್ತ");
    expect(response).toContain("1800-180-1551");
    expect(response).toContain("ಬಿಪಿಟಿ 5204");
  });

  it("provides localized Paddy advisory in Hindi (हिंदी) for 'धान की खेती'", () => {
    const response = getOfflineFarmerAdvisory("धान की खेती", "hi");
    expect(response).toContain("धान");
    expect(response).toContain("1800-180-1551");
    expect(response).toContain("उर्वरक प्रबंधन");
  });

  it("handles maize queries in all languages", () => {
    const en = getOfflineFarmerAdvisory("how to grow maize?", "en");
    expect(en).toContain("Maize (Corn)");

    const kn = getOfflineFarmerAdvisory("ಮೆಕ್ಕೆಜೋಳ ಕೃಷಿ", "kn");
    expect(kn).toContain("ಮೆಕ್ಕೆಜೋಳ");

    const hi = getOfflineFarmerAdvisory("मक्का में सैनिक कीट", "hi");
    expect(hi).toContain("मक्का");
  });

  it("handles fertilizer and soil queries accurately", () => {
    const en = getOfflineFarmerAdvisory("which fertilizer for crops urea or dap?", "en");
    expect(en).toContain("Fertilizer");
    expect(en).toContain("NPK");

    const kn = getOfflineFarmerAdvisory("ಯೂರಿಯಾ ಗೊಬ್ಬರ ಯಾವಾಗ ಹಾಕಬೇಕು?", "kn");
    expect(kn).toContain("ಯೂರಿಯಾ");
  });

  it("handles government scheme questions like PM-KISAN", () => {
    const response = getOfflineFarmerAdvisory("tell me about pm kisan scheme", "en");
    expect(response).toContain("PM-KISAN");
    expect(response).toContain("6,000");
  });

  it("provides helpful general agricultural fallback with Kisan Call Centre helpline for unknown query", () => {
    const fallback = getOfflineFarmerAdvisory("random custom query 123", "en");
    expect(fallback).toContain("Raita Mitra Agricultural Advisory");
    expect(fallback).toContain("1800-180-1551");

    const fallbackKn = getOfflineFarmerAdvisory("ವಿಚಿತ್ರ ಪ್ರಶ್ನೆ", "kn");
    expect(fallbackKn).toContain("ರೈತ ಮಿತ್ರ ಕೃಷಿ ಸಲಹೆಗಾರ");
    expect(fallbackKn).toContain("1800-180-1551");
  });
});
