import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { CloudRain, Sun, Bug, Landmark, AlertTriangle, X, Settings2, Bell, BellOff, Check } from "lucide-react";
import type { Language } from "@/lib/translations";

interface Alert {
  id: string;
  type: "weather" | "crop" | "scheme";
  icon: typeof CloudRain;
  title: Record<Language, string>;
  message: Record<Language, string>;
  severity: "warning" | "danger" | "info";
}

const generateAlerts = (weatherData: { temp?: number; humidity?: number; description?: string } | null): Alert[] => {
  const alerts: Alert[] = [];

  if (weatherData) {
    if (weatherData.description === "Rainy" || weatherData.description === "Showers" || weatherData.description === "Thunderstorm") {
      alerts.push({
        id: "rain-alert",
        type: "weather",
        icon: CloudRain,
        title: { en: "Heavy Rain Expected", hi: "भारी बारिश की संभावना", kn: "ಭಾರೀ ಮಳೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ" },
        message: {
          en: "Heavy rain expected. Avoid irrigation and protect harvested crops.",
          hi: "भारी बारिश की संभावना। सिंचाई से बचें और कटी फसलों को सुरक्षित रखें।",
          kn: "ಭಾರೀ ಮಳೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ. ನೀರಾವರಿ ತಪ್ಪಿಸಿ ಮತ್ತು ಕೊಯ್ಲು ಮಾಡಿದ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಿ.",
        },
        severity: "warning",
      });
    }

    if (weatherData.temp && weatherData.temp > 38) {
      alerts.push({
        id: "heat-alert",
        type: "weather",
        icon: Sun,
        title: { en: "High Temperature Alert", hi: "उच्च तापमान चेतावनी", kn: "ಹೆಚ್ಚಿನ ತಾಪಮಾನ ಎಚ್ಚರಿಕೆ" },
        message: {
          en: "Temperature above 38°C. Irrigate during early morning or evening. Protect crops with mulching.",
          hi: "तापमान 38°C से ऊपर। सुबह या शाम को सिंचाई करें। मल्चिंग से फसलों की रक्षा करें।",
          kn: "ತಾಪಮಾನ 38°C ಮೇಲೆ. ಬೆಳಗ್ಗೆ ಅಥವಾ ಸಂಜೆ ನೀರಾವರಿ ಮಾಡಿ. ಮಲ್ಚಿಂಗ್‌ನಿಂದ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಿ.",
        },
        severity: "danger",
      });
    }

    if (weatherData.humidity && weatherData.humidity > 80) {
      alerts.push({
        id: "pest-alert",
        type: "crop",
        icon: Bug,
        title: { en: "Pest & Disease Risk", hi: "कीट और रोग का खतरा", kn: "ಕೀಟ ಮತ್ತು ರೋಗ ಅಪಾಯ" },
        message: {
          en: "High humidity increases risk of fungal diseases. Apply preventive neem oil spray.",
          hi: "अधिक नमी से फफूंद रोगों का खतरा बढ़ता है। निवारक नीम तेल का छिड़काव करें।",
          kn: "ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ ಶಿಲೀಂಧ್ರ ರೋಗಗಳ ಅಪಾಯವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ. ತಡೆಗಟ್ಟುವ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ.",
        },
        severity: "warning",
      });
    }
  }

  // Scheme deadline alert (always show)
  alerts.push({
    id: "scheme-deadline",
    type: "scheme",
    icon: Landmark,
    title: { en: "PM-KISAN Registration Open", hi: "पीएम-किसान पंजीकरण खुला है", kn: "ಪಿಎಂ-ಕಿಸಾನ್ ನೋಂದಣಿ ತೆರೆದಿದೆ" },
    message: {
      en: "Apply for PM-KISAN before the deadline. Get ₹6,000/year direct benefit.",
      hi: "समय सीमा से पहले पीएम-किसान के लिए आवेदन करें। ₹6,000/वर्ष का सीधा लाभ प्राप्त करें।",
      kn: "ಗಡುವಿನ ಮೊದಲು ಪಿಎಂ-ಕಿಸಾನ್‌ಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ. ₹6,000/ವರ್ಷ ನೇರ ಪ್ರಯೋಜನ ಪಡೆಯಿರಿ.",
    },
    severity: "info",
  });

  return alerts;
};

const severityStyles: Record<string, string> = {
  danger: "bg-destructive/10 border-destructive/30 text-destructive",
  warning: "bg-secondary/10 border-secondary/30 text-secondary",
  info: "bg-primary/10 border-primary/30 text-primary",
};

const SmartAlerts = () => {
  const { t, language } = useLanguage();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [showSettings, setShowSettings] = useState(false);
  const [prefs, setPrefs] = useState<{ weather: boolean; crop: boolean; scheme: boolean }>(() => {
    try {
      const saved = localStorage.getItem("raita_mitra_alert_prefs");
      if (saved) return JSON.parse(saved);
    } catch {}
    return { weather: true, crop: true, scheme: true };
  });

  const togglePref = (key: "weather" | "crop" | "scheme") => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      localStorage.setItem("raita_mitra_alert_prefs", JSON.stringify(updated));
    } catch {}
  };

  useEffect(() => {
    if (!navigator.geolocation) {
      setAlerts(generateAlerts(null));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code`
          );
          const data = await res.json();
          const weatherCode = data.current.weather_code;
          let description = "Clear";
          if (weatherCode >= 51 && weatherCode <= 67) description = "Rainy";
          else if (weatherCode >= 80 && weatherCode <= 82) description = "Showers";
          else if (weatherCode >= 95) description = "Thunderstorm";

          setAlerts(generateAlerts({
            temp: data.current.temperature_2m,
            humidity: data.current.relative_humidity_2m,
            description,
          }));
        } catch {
          setAlerts(generateAlerts(null));
        }
      },
      () => setAlerts(generateAlerts(null))
    );
  }, []);

  const visibleAlerts = alerts.filter((a) => !dismissed.has(a.id) && prefs[a.type]);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-heading font-bold text-foreground flex items-center gap-2">
          <span>🔔</span>
          <span>{t("smartAlerts")}</span>
        </h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-xl bg-muted hover:bg-muted/80 text-foreground font-medium transition-colors border border-border min-h-[36px] touch-target"
          aria-label="Alert preferences"
        >
          <Settings2 className="w-3.5 h-3.5 text-primary" />
          <span>{t("alertSettings")}</span>
        </button>
      </div>

      {showSettings && (
        <div className="p-4 mb-3 rounded-2xl bg-card border border-border shadow-sm space-y-3 animate-in fade-in">
          <p className="text-xs font-semibold text-foreground">{t("alertSettings")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              onClick={() => togglePref("weather")}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors min-h-[44px] touch-target ${
                prefs.weather ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"
              }`}
            >
              <span>{t("weatherAlerts")}</span>
              {prefs.weather ? <Check className="w-4 h-4 text-primary" /> : <BellOff className="w-4 h-4 text-muted-foreground" />}
            </button>
            <button
              onClick={() => togglePref("crop")}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors min-h-[44px] touch-target ${
                prefs.crop ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"
              }`}
            >
              <span>{t("cropAlerts")}</span>
              {prefs.crop ? <Check className="w-4 h-4 text-primary" /> : <BellOff className="w-4 h-4 text-muted-foreground" />}
            </button>
            <button
              onClick={() => togglePref("scheme")}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors min-h-[44px] touch-target ${
                prefs.scheme ? "bg-primary/10 border-primary/30 text-primary" : "bg-muted border-border text-muted-foreground"
              }`}
            >
              <span>{t("schemeAlerts")}</span>
              {prefs.scheme ? <Check className="w-4 h-4 text-primary" /> : <BellOff className="w-4 h-4 text-muted-foreground" />}
            </button>
          </div>
        </div>
      )}

      {visibleAlerts.length > 0 ? (
        <div className="space-y-2">
          {visibleAlerts.map((alert) => {
            const Icon = alert.icon;
            return (
              <div key={alert.id} className={`rounded-xl p-4 border flex gap-3 items-start ${severityStyles[alert.severity]}`}>
                <div className="flex-shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{alert.title[language]}</p>
                  <p className="text-xs mt-1 opacity-80">{alert.message[language]}</p>
                </div>
                <button
                  onClick={() => setDismissed((s) => new Set(s).add(alert.id))}
                  className="flex-shrink-0 opacity-50 hover:opacity-100 p-1 min-h-[32px] min-w-[32px] flex items-center justify-center"
                  aria-label="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-3 bg-muted/40 rounded-xl border border-border/50 text-xs text-muted-foreground text-center">
          {t("alertsMuted")} — {t("alertSettings")}
        </div>
      )}
    </div>
  );
};

export default SmartAlerts;

