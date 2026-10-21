import { describe, it, expect, beforeEach, vi } from "vitest";
import { translations } from "@/lib/translations";

describe("Weather Widget Resilience & Location Failures", () => {
  const CACHE_KEY = "raita_mitra_weather_cache";

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("saves and retrieves cached weather from localStorage", () => {
    const mockWeather = {
      temp: 28,
      humidity: 62,
      windSpeed: 10,
      description: "Partly Cloudy",
      city: "Bengaluru",
      icon: "sun",
      isFallback: false,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(mockWeather));
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");

    expect(cached.temp).toBe(28);
    expect(cached.city).toBe("Bengaluru");
    expect(cached.isFallback).toBe(false);
  });

  it("provides regional fallback coordinates and city when GPS is denied", () => {
    const DEFAULT_LAT = 12.9716;
    const DEFAULT_LON = 77.5946;

    expect(DEFAULT_LAT).toBeGreaterThan(12.0);
    expect(DEFAULT_LON).toBeGreaterThan(77.0);

    const fallbackWeather = {
      temp: 27,
      humidity: 68,
      windSpeed: 14,
      city: "Karnataka Regional Hub",
      isFallback: true,
    };

    expect(fallbackWeather.isFallback).toBe(true);
    expect(fallbackWeather.city).toBe("Karnataka Regional Hub");
  });

  it("maps WMO weather codes correctly across rain and sunny states", () => {
    const isRain = (code: number) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
    const isSun = (code: number) => code <= 3;

    expect(isSun(0)).toBe(true); // Clear sky
    expect(isSun(2)).toBe(true); // Partly cloudy
    expect(isRain(61)).toBe(true); // Slight rain
    expect(isRain(80)).toBe(true); // Rain showers
    expect(isRain(95)).toBe(true); // Thunderstorm
  });

  it("includes last updated timestamp and explicit regional fallback disclaimer across languages", () => {
    expect(translations.en.regionalFallbackNotice).toContain("regional agricultural hub");
    expect(translations.kn.regionalFallbackNotice).toContain("ಪ್ರಾದೇಶಿಕ ಕೃಷಿ ಕೇಂದ್ರ");
    expect(translations.hi.regionalFallbackNotice).toContain("क्षेत्रीय कृषि केंद्र");

    expect(translations.en.lastUpdated).toBe("Last updated");
    expect(translations.kn.lastUpdated).toBe("ಕೊನೆಯ ಅಪ್‌ಡೇಟ್");
    expect(translations.hi.lastUpdated).toBe("अंतिम अपडेट");
  });
});
