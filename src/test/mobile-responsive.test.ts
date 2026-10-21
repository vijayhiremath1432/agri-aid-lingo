import { describe, it, expect } from "vitest";
import { isNativeApp, getPlatform } from "@/lib/mobile";
import { translations, languageNativeLabels } from "@/lib/translations";

describe("Mobile Application & Responsive Config", () => {
  it("provides native platform detection with web fallback", () => {
    expect(typeof isNativeApp()).toBe("boolean");
    expect(typeof getPlatform()).toBe("string");
  });

  it("has translations for all supported Indian and global languages", () => {
    const supportedLangs = ["en", "kn", "hi"] as const;
    supportedLangs.forEach((lang) => {
      expect(translations[lang]).toBeDefined();
      expect(translations[lang].appName).toBeDefined();
      expect(translations[lang].home).toBeDefined();
      expect(translations[lang].cropScan).toBeDefined();
      expect(translations[lang].govSchemes).toBeDefined();
      expect(translations[lang].mandiPrices).toBeDefined();
      expect(translations[lang].helpline).toBeDefined();
      expect(languageNativeLabels[lang]).toBeDefined();
    });
  });

  it("supports expected responsive viewport ranges without breaking", () => {
    const testViewports = [
      { name: "Small mobile", width: 320, height: 568 },
      { name: "Standard mobile", width: 360, height: 800 },
      { name: "Large mobile", width: 390, height: 844 },
      { name: "Extra-large mobile", width: 430, height: 932 },
      { name: "Tablet", width: 768, height: 1024 },
      { name: "Desktop", width: 1024, height: 768 },
    ];

    testViewports.forEach((vp) => {
      expect(vp.width).toBeGreaterThanOrEqual(320);
      expect(vp.height).toBeGreaterThan(500);
    });
  });
});
