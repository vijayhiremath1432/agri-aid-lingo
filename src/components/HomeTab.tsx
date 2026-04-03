import { useLanguage } from "@/contexts/LanguageContext";
import WeatherWidget from "./WeatherWidget";
import SmartAlerts from "./SmartAlerts";
import { ScanLine, Mic, Landmark, HeadphonesIcon } from "lucide-react";
import heroImg from "@/assets/hero-farm.jpg";
import iconCropScan from "@/assets/icon-crop-scan.png";
import iconVoice from "@/assets/icon-voice.png";
import iconSchemes from "@/assets/icon-schemes.png";

interface HomeTabProps {
  onTabChange: (tab: string) => void;
}

const HomeTab = ({ onTabChange }: HomeTabProps) => {
  const { t } = useLanguage();

  const actions = [
    { id: "scan", label: t("cropScan"), description: t("cropAnalysis"), img: iconCropScan, icon: ScanLine },
    { id: "voice", label: t("voiceAssistant"), description: t("diseaseDetection"), img: iconVoice, icon: Mic },
    { id: "schemes", label: t("govSchemes"), description: t("schemesDescription"), img: iconSchemes, icon: Landmark },
    { id: "helpline", label: t("helpline"), description: t("helplineDescription"), img: null, icon: HeadphonesIcon },
  ];

  return (
    <div className="pb-24">
      {/* Hero */}
      <div className="relative h-48 overflow-hidden rounded-b-3xl">
        <img src={heroImg} alt="Farm landscape" className="w-full h-full object-cover" width={1920} height={800} />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/60 to-primary/90 flex flex-col justify-end p-6">
          <h1 className="text-2xl font-heading font-bold text-primary-foreground">
            🌾 {t("welcomeBack")}
          </h1>
          <p className="text-primary-foreground/80 text-sm mt-1">{t("tagline")}</p>
        </div>
      </div>

      <div className="px-4 mt-6 space-y-6">
        {/* Smart Alerts */}
        <SmartAlerts />

        {/* Weather */}
        <div>
          <h2 className="text-lg font-heading font-bold text-foreground mb-3">☀️ {t("todayWeather")}</h2>
          <WeatherWidget />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-heading font-bold text-foreground mb-3">⚡ {t("quickActions")}</h2>
          <div className="grid grid-cols-2 gap-3">
            {actions.map(({ id, label, description, img, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className="bg-card rounded-2xl p-4 shadow-[var(--card-shadow)] hover:shadow-[var(--card-hover-shadow)] transition-all text-left active:scale-[0.97] border border-border"
              >
                {img ? (
                  <img src={img} alt={label} className="w-12 h-12 mb-3 object-contain" loading="lazy" width={48} height={48} />
                ) : (
                  <div className="w-12 h-12 mb-3 rounded-full bg-accent/20 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                )}
                <h3 className="font-heading font-bold text-foreground text-sm">{label}</h3>
                <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeTab;
