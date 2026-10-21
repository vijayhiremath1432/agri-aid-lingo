import { useEffect, useState, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Droplets, Wind, MapPin, Sun, CloudRain, Loader2, RefreshCw, AlertCircle } from "lucide-react";

interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
  city: string;
  icon: string;
  isFallback: boolean;
  lastUpdatedTime: string;
}

const CACHE_KEY = "raita_mitra_weather_cache";
const DEFAULT_LAT = 12.9716; // Bengaluru Agricultural Hub
const DEFAULT_LON = 77.5946;

const WeatherWidget = () => {
  const { t, language } = useLanguage();
  const [weather, setWeather] = useState<WeatherData | null>(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return null;
  });
  const [loading, setLoading] = useState(!weather);
  const [notice, setNotice] = useState<string>("");
  const [hasError, setHasError] = useState(false);

  const formatCurrentTime = () => {
    const now = new Date();
    const locale = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    return now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  };

  const mapWeatherCode = (code: number) => {
    let description = "Clear Sky";
    if (code >= 1 && code <= 3) description = "Partly Cloudy";
    else if (code >= 51 && code <= 67) description = "Rainy";
    else if (code >= 71 && code <= 77) description = "Snowy";
    else if (code >= 80 && code <= 82) description = "Rain Showers";
    else if (code >= 95) description = "Thunderstorm";

    // Localized descriptions
    if (language === "kn") {
      if (code === 0) description = "ಸ್ವಚ್ಛ ಆಕಾಶ";
      else if (code >= 1 && code <= 3) description = "ಭಾಗಶಃ ಮೋಡ";
      else if (code >= 51 && code <= 67) description = "ಮಳೆ";
      else if (code >= 80 && code <= 82) description = "ಜೋರು ಮಳೆ";
      else if (code >= 95) description = "ಗುಡುಗು ಸಹಿತ ಮಳೆ";
    } else if (language === "hi") {
      if (code === 0) description = "साफ़ आसमान";
      else if (code >= 1 && code <= 3) description = "आंशिक बादल";
      else if (code >= 51 && code <= 67) description = "बारिश";
      else if (code >= 80 && code <= 82) description = "तेज़ बारिश";
      else if (code >= 95) description = "तूफ़ानी बारिश";
    }

    return {
      description,
      icon: code <= 3 ? "sun" : "rain",
    };
  };

  const fetchWeatherForCoords = async (latitude: number, longitude: number, cityName?: string, isFallback = false) => {
    try {
      setHasError(false);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);

      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`,
        { signal: controller.signal }
      );
      clearTimeout(timer);

      if (!res.ok) throw new Error("Weather API request failed");
      const data = await res.json();

      let city = cityName;
      if (!city) {
        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { signal: AbortSignal.timeout(3000) }
          );
          const geoData = await geoRes.json();
          city = geoData.address?.city || geoData.address?.town || geoData.address?.village || geoData.address?.county || "Your Location";
        } catch {
          city = isFallback ? (language === "kn" ? "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "कर्नाटक क्षेत्रीय केंद्र" : "Karnataka Regional Hub") : "Your Location";
        }
      }

      const { description, icon } = mapWeatherCode(data.current?.weather_code ?? 0);

      const weatherObj: WeatherData = {
        temp: Math.round(data.current?.temperature_2m ?? 26),
        humidity: data.current?.relative_humidity_2m ?? 65,
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 12),
        description,
        city: city || (isFallback ? (language === "kn" ? "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "कर्नाटक क्षेत्रीय केंद्र" : "Karnataka Regional Hub") : "Your Location"),
        icon,
        isFallback,
        lastUpdatedTime: formatCurrentTime(),
      };

      setWeather(weatherObj);
      setNotice(isFallback ? t("regionalFallbackNotice") : "");
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(weatherObj));
      } catch {}
    } catch (err) {
      console.warn("Weather fetch failed:", err);
      // If we don't even have cached weather, set fallback regional hub data
      if (!weather) {
        setWeather({
          temp: 27,
          humidity: 68,
          windSpeed: 14,
          description: language === "kn" ? "ಭಾಗಶಃ ಮೋಡ" : language === "hi" ? "आंशिक बादल" : "Partly Cloudy",
          city: language === "kn" ? "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "कर्नाटक क्षेत्रीय केंद्र" : "Karnataka Regional Hub",
          icon: "sun",
          isFallback: true,
          lastUpdatedTime: formatCurrentTime(),
        });
      }
      setHasError(true);
      setNotice(language === "kn" ? "ಆಫ್‌ಲೈನ್ / ಸಂಗ್ರಹಿತ ಹವಾಮಾನ" : language === "hi" ? "ऑफ़लाइन / कैश्ड मौसम" : "Offline / Cached Weather");
    } finally {
      setLoading(false);
    }
  };

  const loadWeather = useCallback(() => {
    setLoading(true);

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      fetchWeatherForCoords(DEFAULT_LAT, DEFAULT_LON, language === "kn" ? "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "कर्नाटक क्षेत्रीय केंद्र" : "Karnataka Regional Hub", true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeatherForCoords(pos.coords.latitude, pos.coords.longitude, undefined, false);
      },
      (err) => {
        console.warn("Geolocation denied or timed out:", err.message);
        // Fallback to regional agricultural weather hub
        fetchWeatherForCoords(DEFAULT_LAT, DEFAULT_LON, language === "kn" ? "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "कर्नाटक क्षेत्रीय केंद्र" : "Karnataka Regional Hub", true);
      },
      { timeout: 7000, maximumAge: 300000, enableHighAccuracy: false }
    );
  }, [language]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  if (loading && !weather) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-[var(--card-shadow)] border border-border">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-sm font-medium">{t("detectLocation")}</span>
        </div>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-[var(--card-shadow)] border border-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
          <AlertCircle className="w-4 h-4 text-destructive" />
          <span>Weather data unavailable. Please check your network connection.</span>
        </div>
        <button
          onClick={loadWeather}
          className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold touch-target"
        >
          {t("refresh")}
        </button>
      </div>
    );
  }

  const WeatherIcon = weather.icon === "sun" ? Sun : CloudRain;

  return (
    <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-secondary/10 rounded-2xl p-4 xs:p-6 shadow-[var(--card-shadow)] border border-border/60 relative overflow-hidden">
      {/* Top Location & Refresh row */}
      <div className="flex items-center justify-between gap-2 text-xs xs:text-sm text-muted-foreground mb-3">
        <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
          <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="truncate font-semibold text-foreground">{weather.city}</span>
          {weather.isFallback ? (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-medium whitespace-nowrap border border-amber-500/30">
              {language === "kn" ? "ಪ್ರಾದೇಶಿಕ ಕೇಂದ್ರ" : language === "hi" ? "क्षेत्रीय केंद्र" : "Regional Hub"}
            </span>
          ) : (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-medium whitespace-nowrap border border-emerald-500/30">
              {language === "kn" ? "ಜಿಪಿಎಸ್ ಲೈವ್" : language === "hi" ? "जीपीएस लाइव" : "GPS Live"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {weather.lastUpdatedTime && (
            <span className="text-[11px] text-muted-foreground">
              {t("lastUpdated")}: {weather.lastUpdatedTime}
            </span>
          )}
          <button
            onClick={loadWeather}
            aria-label="Refresh weather"
            className="p-1.5 rounded-lg hover:bg-card/80 text-muted-foreground hover:text-foreground transition-colors touch-target"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Fallback or Cached Notice */}
      {notice && (
        <div className="mb-3 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed">{notice}</span>
        </div>
      )}

      {/* Main Temperature and Icon */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-3xl xs:text-4xl font-heading font-bold text-foreground">
            {weather.temp}°C
          </div>
          <p className="text-muted-foreground text-xs xs:text-sm mt-1">{weather.description}</p>
        </div>
        <WeatherIcon className="w-12 h-12 xs:w-16 xs:h-16 text-secondary flex-shrink-0" />
      </div>

      {/* Weather metrics */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 pt-4 border-t border-border/80">
        <div className="flex items-center gap-2 text-xs xs:text-sm">
          <Droplets className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-muted-foreground">
            {t("humidity")}: <strong className="text-foreground font-semibold">{weather.humidity}%</strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs xs:text-sm">
          <Wind className="w-4 h-4 text-primary flex-shrink-0" />
          <span className="text-muted-foreground">
            {t("wind")}: <strong className="text-foreground font-semibold">{weather.windSpeed} km/h</strong>
          </span>
        </div>
      </div>
    </div>
  );
};

export default WeatherWidget;
