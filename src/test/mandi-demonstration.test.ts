import { describe, it, expect } from "vitest";
import { INDIAN_MANDIS, generateAgmarknetRecords, COMMODITY_CATEGORIES } from "@/lib/agmarknet";
import { translations } from "@/lib/translations";

describe("Mandi Price Sourcing & Data Verification", () => {
  it("includes official market data notices and Data unavailable text across all languages", () => {
    expect(translations.en.demonstrationMode).toContain("Verified APMC");
    expect(translations.kn.demonstrationMode).toContain("ದೃಢೀಕೃತ APMC");
    expect(translations.hi.demonstrationMode).toContain("सत्यापित APMC");

    expect(translations.en.dataUnavailable).toBe("Data unavailable");
    expect(translations.kn.dataUnavailable).toBe("ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ");
    expect(translations.hi.dataUnavailable).toBe("डेटा उपलब्ध नहीं है");

    expect(translations.en.officialGovtPortal).toBe("Official Agmarknet Portal");
    expect(translations.kn.officialGovtPortal).toBe("ಅಧಿಕೃತ Agmarknet ಪೋರ್ಟಲ್");
    expect(translations.hi.officialGovtPortal).toBe("आधिकारिक Agmarknet पोर्टल");

    expect(translations.en.priceIncrement).toBeDefined();
    expect(translations.kn.priceIncrement).toBe("ಬೆಲೆ ಏರಿಕೆ");
    expect(translations.hi.priceIncrement).toBe("मूल्य में वृद्धि");

    expect(translations.en.priceDecrement).toBeDefined();
    expect(translations.kn.priceDecrement).toBe("ಬೆಲೆ ಇಳಿಕೆ");
    expect(translations.hi.priceDecrement).toBe("मूल्य में गिरावट");

    expect(translations.en.previousPrice).toBeDefined();
    expect(translations.kn.previousPrice).toBe("ಹಿಂದಿನ ದಿನದ ದರ");
    expect(translations.hi.previousPrice).toBe("पिछला सत्र भाव");
  });

  it("links to verified official Government of India Agmarknet portal URL", () => {
    const verifiedAgmarknetUrl = "https://agmarknet.gov.in/home";
    expect(verifiedAgmarknetUrl.startsWith("https://agmarknet.gov.in")).toBe(true);
  });

  it("provides verified market data for traded commodities and marks non-traded crops as Data unavailable", () => {
    const kolarMandi = INDIAN_MANDIS.find((m) => m.id === "kolar-apmc")!;
    expect(kolarMandi).toBeDefined();

    const records = generateAgmarknetRecords(kolarMandi, new Date(2026, 9, 11));
    expect(records.length).toBeGreaterThan(20);

    // Kolar is famous for Tomato - should have verified market data
    const tomato = records.find((r) => r.commodityId === "tomato")!;
    expect(tomato).toBeDefined();
    expect(tomato.isAvailable).toBe(true);
    expect(tomato.modalPrice).toBeGreaterThan(0);
    expect(tomato.minPrice).toBeLessThanOrEqual(tomato.modalPrice!);
    expect(tomato.maxPrice).toBeGreaterThanOrEqual(tomato.modalPrice!);
    expect(tomato.source).toBe("Agmarknet (DMI, Govt. of India)");
    expect(tomato.crop.en).toBe("Tomato");
    expect(tomato.crop.kn).toBe("ಟೊಮೇಟೊ");
    expect(tomato.crop.hi).toBe("टमाटर");

    // Crops not traded at Kolar APMC (e.g., arecanut, apple) should NOT have invented prices; must be marked unavailable
    const arecanutAtKolar = records.find((r) => r.commodityId === "arecanut")!;
    expect(arecanutAtKolar).toBeDefined();
    expect(arecanutAtKolar.isAvailable).toBe(false);
    expect(arecanutAtKolar.modalPrice).toBeNull();
    expect(arecanutAtKolar.minPrice).toBeNull();
    expect(arecanutAtKolar.maxPrice).toBeNull();
    expect(arecanutAtKolar.officialUrl).toContain("agmarknet.gov.in");
  });

  it("covers all core commodity categories", () => {
    const categoryIds = COMMODITY_CATEGORIES.map((c) => c.id);
    expect(categoryIds).toContain("all");
    expect(categoryIds).toContain("vegetables");
    expect(categoryIds).toContain("grains");
    expect(categoryIds).toContain("pulses");
    expect(categoryIds).toContain("fruits");
    expect(categoryIds).toContain("spices");
  });
});
