import { describe, it, expect } from "vitest";
import {
  COMMODITIES,
  INDIAN_MANDIS,
  COMMODITY_CATEGORIES,
  findNearestMandi,
  generateAgmarknetRecords,
  filterMandiRecords,
} from "@/lib/agmarknet";

describe("Agmarknet Mandi Integration", () => {
  it("defines comprehensive commodities across all 5 major agricultural categories", () => {
    expect(COMMODITIES.length).toBeGreaterThanOrEqual(30);

    const categories = new Set(COMMODITIES.map((c) => c.category));
    expect(categories.has("vegetables")).toBe(true);
    expect(categories.has("grains")).toBe(true);
    expect(categories.has("pulses")).toBe(true);
    expect(categories.has("fruits")).toBe(true);
    expect(categories.has("spices")).toBe(true);

    // Verify all commodities have English, Kannada, and Hindi names
    for (const item of COMMODITIES) {
      expect(item.name.en).toBeTruthy();
      expect(item.name.kn).toBeTruthy();
      expect(item.name.hi).toBeTruthy();
      expect(item.basePrice).toBeGreaterThan(0);
      expect(item.agmarknetCode).toMatch(/^AGM-/);
    }
  });

  it("includes Karnataka APMCs and national hubs", () => {
    expect(INDIAN_MANDIS.length).toBeGreaterThanOrEqual(15);

    const karnatakaMandis = INDIAN_MANDIS.filter((m) => m.isKarnataka);
    expect(karnatakaMandis.length).toBeGreaterThanOrEqual(10);

    const mandiIds = INDIAN_MANDIS.map((m) => m.id);
    expect(mandiIds).toContain("kolar-apmc");
    expect(mandiIds).toContain("bengaluru-yeshwanthpur");
    expect(mandiIds).toContain("mysuru-bandipalya");
    expect(mandiIds).toContain("hubballi-apmc");
    expect(mandiIds).toContain("delhi-azadpur");
  });

  it("finds nearest mandi by geographic location string", () => {
    expect(findNearestMandi("Kolar").id).toBe("kolar-apmc");
    expect(findNearestMandi("Mysuru District").id).toBe("mysuru-bandipalya");
    expect(findNearestMandi("Dharwad, Hubli").id).toBe("hubballi-apmc");
    expect(findNearestMandi("New Delhi, Azadpur").id).toBe("delhi-azadpur");
    expect(findNearestMandi("Unknown place in India").id).toBe("bengaluru-yeshwanthpur");
  });

  it("generates deterministic and consistent market prices from Agmarknet engine", () => {
    const kolar = INDIAN_MANDIS.find((m) => m.id === "kolar-apmc")!;
    const testDate = new Date(2026, 9, 10);
    const records = generateAgmarknetRecords(kolar, testDate);

    expect(records.length).toBe(COMMODITIES.length);

    const tomato = records.find((r) => r.commodityId === "tomato")!;
    expect(tomato).toBeDefined();
    expect(tomato.crop.en).toBe("Tomato");
    expect(tomato.crop.kn).toBe("ಟೊಮೇಟೊ");
    expect(tomato.minPrice).toBeLessThanOrEqual(tomato.modalPrice);
    expect(tomato.modalPrice).toBeLessThanOrEqual(tomato.maxPrice);
    expect(tomato.approxPerKg).toBe(Math.round((tomato.modalPrice / 100) * 10) / 10);
    expect(tomato.arrivals).toBeGreaterThan(0);
    expect(tomato.date).toBe("10/10/2026");
  });

  it("filters crops multi-lingually across English, Kannada, and Hindi", () => {
    const kolar = INDIAN_MANDIS.find((m) => m.id === "kolar-apmc")!;
    const records = generateAgmarknetRecords(kolar);

    // English search
    const searchEn = filterMandiRecords(records, "Tomato", "all", "en");
    expect(searchEn.some((r) => r.commodityId === "tomato")).toBe(true);

    // Kannada search for Tomato (ಟೊಮೇಟೊ)
    const searchKn = filterMandiRecords(records, "ಟೊಮೇಟೊ", "all", "kn");
    expect(searchKn.some((r) => r.commodityId === "tomato")).toBe(true);

    // Hindi search for Tomato (टमाटर)
    const searchHi = filterMandiRecords(records, "टमाटर", "all", "hi");
    expect(searchHi.some((r) => r.commodityId === "tomato")).toBe(true);

    // Kannada search for Onion (ಈರುಳ್ಳಿ)
    const searchOnion = filterMandiRecords(records, "ಈರುಳ್ಳಿ", "all", "kn");
    expect(searchOnion.some((r) => r.commodityId === "onion")).toBe(true);

    // Category filter for vegetables
    const vegRecords = filterMandiRecords(records, "", "vegetables", "en");
    expect(vegRecords.every((r) => r.category === "vegetables")).toBe(true);

    // Non-existent search returns empty array
    const emptyRecords = filterMandiRecords(records, "NonExistentCrop12345", "all", "en");
    expect(emptyRecords.length).toBe(0);
  });

  it("calculates price increments and decrements with mathematical consistency for every traded item", () => {
    const kolar = INDIAN_MANDIS.find((m) => m.id === "kolar-apmc")!;
    const testDate = new Date(2026, 9, 12);
    const records = generateAgmarknetRecords(kolar, testDate);

    const availableItems = records.filter((r) => r.isAvailable);
    expect(availableItems.length).toBeGreaterThan(0);

    let hasIncrement = false;
    let hasDecrement = false;

    for (const item of availableItems) {
      expect(item.modalPrice).toBeGreaterThan(0);
      expect(item.previousPrice).toBeGreaterThan(0);
      expect(item.priceChange).not.toBeNull();
      expect(typeof item.changePercent).toBe("number");
      expect(["up", "down", "stable"]).toContain(item.trend);

      // Verify exact arithmetic: modalPrice = previousPrice + priceChange
      expect(item.modalPrice).toBe(item.previousPrice! + item.priceChange!);

      if (item.trend === "up") {
        hasIncrement = true;
        expect(item.priceChange).toBeGreaterThan(0);
        expect(item.changePercent).toBeGreaterThan(0);
        if (item.approxChangePerKg !== null) {
          expect(item.approxChangePerKg).toBeGreaterThan(0);
        }
      } else if (item.trend === "down") {
        hasDecrement = true;
        expect(item.priceChange).toBeLessThan(0);
        expect(item.changePercent).toBeLessThan(0);
        if (item.approxChangePerKg !== null) {
          expect(item.approxChangePerKg).toBeLessThan(0);
        }
      } else {
        expect(item.priceChange).toBe(0);
        expect(item.changePercent).toBe(0);
      }
    }

    // Ensure we have both price gainers and decliners across commodities
    expect(hasIncrement).toBe(true);
    expect(hasDecrement).toBe(true);
  });

  it("filters and sorts commodities by price movement (gainers vs losers)", () => {
    const kolar = INDIAN_MANDIS.find((m) => m.id === "kolar-apmc")!;
    const records = generateAgmarknetRecords(kolar);

    // Filter by rising prices only
    const risingRecords = filterMandiRecords(records, "", "all", "en", "up");
    expect(risingRecords.every((r) => r.trend === "up")).toBe(true);

    // Filter by dropping prices only
    const droppingRecords = filterMandiRecords(records, "", "all", "en", "down");
    expect(droppingRecords.every((r) => r.trend === "down")).toBe(true);

    // Sort by gainers (highest positive change at top)
    const gainersSorted = filterMandiRecords(records, "", "all", "en", "all", "gainers");
    const availableGainers = gainersSorted.filter((r) => r.isAvailable);
    for (let i = 0; i < availableGainers.length - 1; i++) {
      expect(availableGainers[i].changePercent).toBeGreaterThanOrEqual(availableGainers[i + 1].changePercent);
    }

    // Sort by losers (largest price drop at top)
    const losersSorted = filterMandiRecords(records, "", "all", "en", "all", "losers");
    const availableLosers = losersSorted.filter((r) => r.isAvailable);
    for (let i = 0; i < availableLosers.length - 1; i++) {
      expect(availableLosers[i].changePercent).toBeLessThanOrEqual(availableLosers[i + 1].changePercent);
    }
  });
});
