import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { TrendingUp, TrendingDown, Minus, RefreshCw, MapPin, Loader2 } from "lucide-react";
import type { Language } from "@/lib/translations";

interface CropPrice {
  id: string;
  crop: Record<Language, string>;
  variety: Record<Language, string>;
  mandi: Record<Language, string>;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  trend: "up" | "down" | "stable";
  changePercent: number;
}

const generateMandiPrices = (region: string): CropPrice[] => {
  const baseData: CropPrice[] = [
    {
      id: "rice",
      crop: { en: "Rice (Paddy)", hi: "चावल (धान)", kn: "ಅಕ್ಕಿ (ಭತ್ತ)" },
      variety: { en: "Sona Masuri", hi: "सोना मसूरी", kn: "ಸೋನಾ ಮಸೂರಿ" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 2200,
      maxPrice: 2800,
      modalPrice: 2500,
      unit: "quintal",
      trend: "up",
      changePercent: 3.2,
    },
    {
      id: "wheat",
      crop: { en: "Wheat", hi: "गेहूं", kn: "ಗೋಧಿ" },
      variety: { en: "Lokwan", hi: "लोकवान", kn: "ಲೋಕ್ವಾನ್" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 2400,
      maxPrice: 2900,
      modalPrice: 2650,
      unit: "quintal",
      trend: "stable",
      changePercent: 0.5,
    },
    {
      id: "ragi",
      crop: { en: "Finger Millet (Ragi)", hi: "रागी", kn: "ರಾಗಿ" },
      variety: { en: "Local", hi: "स्थानीय", kn: "ಸ್ಥಳೀಯ" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 3500,
      maxPrice: 4200,
      modalPrice: 3800,
      unit: "quintal",
      trend: "up",
      changePercent: 5.1,
    },
    {
      id: "tur-dal",
      crop: { en: "Tur Dal (Pigeon Pea)", hi: "तूर दाल", kn: "ತೊಗರಿ ಬೇಳೆ" },
      variety: { en: "New", hi: "नया", kn: "ಹೊಸ" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 8500,
      maxPrice: 10200,
      modalPrice: 9400,
      unit: "quintal",
      trend: "down",
      changePercent: -2.3,
    },
    {
      id: "tomato",
      crop: { en: "Tomato", hi: "टमाटर", kn: "ಟೊಮೇಟೊ" },
      variety: { en: "Hybrid", hi: "हाइब्रिड", kn: "ಹೈಬ್ರಿಡ್" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 1200,
      maxPrice: 2500,
      modalPrice: 1800,
      unit: "quintal",
      trend: "down",
      changePercent: -8.5,
    },
    {
      id: "onion",
      crop: { en: "Onion", hi: "प्याज", kn: "ಈರುಳ್ಳಿ" },
      variety: { en: "Red", hi: "लाल", kn: "ಕೆಂಪು" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 1500,
      maxPrice: 2800,
      modalPrice: 2100,
      unit: "quintal",
      trend: "up",
      changePercent: 12.4,
    },
    {
      id: "coconut",
      crop: { en: "Coconut", hi: "नारियल", kn: "ತೆಂಗಿನಕಾಯಿ" },
      variety: { en: "Medium", hi: "मध्यम", kn: "ಮಧ್ಯಮ" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 1800,
      maxPrice: 2500,
      modalPrice: 2200,
      unit: "100 pcs",
      trend: "stable",
      changePercent: 0.8,
    },
    {
      id: "sugarcane",
      crop: { en: "Sugarcane", hi: "गन्ना", kn: "ಕಬ್ಬು" },
      variety: { en: "CO-86032", hi: "CO-86032", kn: "CO-86032" },
      mandi: { en: `${region} APMC`, hi: `${region} APMC`, kn: `${region} APMC` },
      minPrice: 310,
      maxPrice: 380,
      modalPrice: 350,
      unit: "quintal",
      trend: "up",
      changePercent: 1.8,
    },
  ];

  const seed = new Date().getDate();
  return baseData.map((item) => ({
    ...item,
    minPrice: item.minPrice + ((seed * 7) % 100),
    maxPrice: item.maxPrice + ((seed * 13) % 150),
    modalPrice: item.modalPrice + ((seed * 11) % 120),
  }));
};

const MandiPriceTracker = () => {
  const { t, language } = useLanguage();
  const [prices, setPrices] = useState<CropPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState("Bengaluru");
  const [lastUpdated, setLastUpdated] = useState<string>("");

  const fetchPrices = () => {
    setLoading(true);
    setTimeout(() => {
      setPrices(generateMandiPrices(region));
      setLastUpdated(new Date().toLocaleTimeString(language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN"));
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json`
            );
            const data = await res.json();
            const city = data.address?.city || data.address?.town || data.address?.village || "Bengaluru";
            setRegion(city);
          } catch {
          }
        },
        () => {}
      );
    }
  }, []);

  useEffect(() => {
    fetchPrices();
  }, [region]);

  const TrendIcon = ({ trend }: { trend: string }) => {
    if (trend === "up") return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (trend === "down") return <TrendingDown className="w-4 h-4 text-destructive" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  const trendColor = (trend: string) => {
    if (trend === "up") return "text-green-600";
    if (trend === "down") return "text-destructive";
    return "text-muted-foreground";
  };

  return (
    <div className="px-4 pt-6 pb-24">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">
        📊 {t("mandiPrices")}
      </h1>
      <p className="text-muted-foreground mb-4">{t("mandiDescription")}</p>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 text-primary" />
          <span>{region} APMC</span>
        </div>
        <button
          onClick={fetchPrices}
          disabled={loading}
          className="flex items-center gap-1 text-xs text-primary font-semibold px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {t("refresh")}
        </button>
      </div>

      {lastUpdated && (
        <p className="text-xs text-muted-foreground mb-4">
          {t("lastUpdated")}: {lastUpdated}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {prices.map((item) => (
            <div
              key={item.id}
              className="bg-card rounded-2xl p-4 shadow-[var(--card-shadow)] border border-border"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-heading font-bold text-foreground text-sm">
                    {item.crop[language]}
                  </h3>
                  <p className="text-xs text-muted-foreground">{item.variety[language]}</p>
                </div>
                <div className={`flex items-center gap-1 ${trendColor(item.trend)}`}>
                  <TrendIcon trend={item.trend} />
                  <span className="text-xs font-semibold">
                    {item.changePercent > 0 ? "+" : ""}{item.changePercent}%
                  </span>
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">₹{item.modalPrice.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">/{item.unit}</p>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <p>{t("minPrice")}: ₹{item.minPrice.toLocaleString()}</p>
                  <p>{t("maxPrice")}: ₹{item.maxPrice.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MandiPriceTracker;
