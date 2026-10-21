import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import WeatherWidget from "./WeatherWidget";
import SmartAlerts from "./SmartAlerts";
import PrivacyDialog from "./PrivacyDialog";
import { ScanLine, Mic, Landmark, HeadphonesIcon, ShieldCheck, PhoneCall, ChevronRight } from "lucide-react";
import heroImg from "@/assets/hero-farm.jpg";
import iconCropScan from "@/assets/icon-crop-scan.png";
import iconVoice from "@/assets/icon-voice.png";
import iconSchemes from "@/assets/icon-schemes.png";

interface HomeTabProps {
  onTabChange: (tab: string) => void;
}

const HomeTab = ({ onTabChange }: HomeTabProps) => {
  const { t, language } = useLanguage();
  const [showPrivacy, setShowPrivacy] = useState(false);

  const actions = [
    { id: "scan", label: t("cropScan"), description: t("cropAnalysis"), img: iconCropScan, icon: ScanLine },
    { id: "voice", label: t("voiceAssistant"), description: t("diseaseDetection"), img: iconVoice, icon: Mic },
    { id: "schemes", label: t("govSchemes"), description: t("schemesDescription"), img: iconSchemes, icon: Landmark },
    { id: "helpline", label: t("helpline"), description: t("helplineDescription"), img: null, icon: HeadphonesIcon },
  ];

  return (
    <div className="pb-28 tablet:pb-32 w-full">
      {/* Hero */}
      <div className="relative h-48 xs:h-52 sm:h-56 tablet:h-64 overflow-hidden rounded-b-3xl shadow-sm">
        <img src={heroImg} alt="Farm landscape" className="w-full h-full object-cover" width={1920} height={800} />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/50 via-primary/75 to-primary/95 flex flex-col justify-end p-4 xs:p-6">
          <div className="max-w-4xl w-full mx-auto">
            <h1 className="text-xl xs:text-2xl sm:text-3xl font-heading font-bold text-primary-foreground leading-tight">
              🌾 {t("welcomeBack")}
            </h1>
            <p className="text-primary-foreground/90 text-xs xs:text-sm mt-1 max-w-xl">{t("tagline")}</p>
          </div>
        </div>
      </div>

      <div className="px-4 xs:px-5 mt-6 space-y-6 max-w-lg tablet:max-w-3xl lg:max-w-4xl mx-auto w-full">
        {/* Smart Alerts */}
        <SmartAlerts />

        {/* Weather */}
        <div>
          <h2 className="text-lg xs:text-xl font-heading font-bold text-foreground mb-3 flex items-center gap-2">
            <span>☀️</span>
            <span>{t("todayWeather")}</span>
          </h2>
          <WeatherWidget />
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg xs:text-xl font-heading font-bold text-foreground mb-3 flex items-center gap-2">
            <span>⚡</span>
            <span>{t("quickActions")}</span>
          </h2>
          <div className="grid grid-cols-1 xs:grid-cols-2 tablet:grid-cols-4 gap-3 sm:gap-4">
            {actions.map(({ id, label, description, img, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className="bg-card rounded-2xl p-4 shadow-[var(--card-shadow)] hover:shadow-[var(--card-hover-shadow)] transition-all text-left active:scale-[0.98] border border-border flex flex-col justify-between min-h-[120px] touch-target"
              >
                <div>
                  {img ? (
                    <img src={img} alt={label} className="w-10 h-10 xs:w-12 xs:h-12 mb-3 object-contain" loading="lazy" width={48} height={48} />
                  ) : (
                    <div className="w-10 h-10 xs:w-12 xs:h-12 mb-3 rounded-full bg-accent/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 xs:w-6 xs:h-6 text-accent" />
                    </div>
                  )}
                  <h3 className="font-heading font-bold text-foreground text-sm xs:text-base leading-snug">{label}</h3>
                </div>
                <p className="text-muted-foreground text-xs mt-1 line-clamp-2">{description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Kisan Call Centre & Privacy Transparency Card */}
        <div className="mt-6 pt-6 border-t border-border space-y-3">
          <div className="bg-card rounded-2xl p-4 border border-border flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center flex-shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  {language === "kn" ? "ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ (ಉಚಿತ ಸಹಾಯವಾಣಿ)" : language === "hi" ? "किसान कॉल सेंटर (टोल-फ्री हेल्पलाइन)" : "Kisan Call Centre (Govt. of India)"}
                </p>
                <a href="tel:18001801551" className="text-sm font-bold text-primary hover:underline">
                  1800-180-1551
                </a>
              </div>
            </div>
            <a
              href="tel:18001801551"
              className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
            >
              {language === "kn" ? "ಕರೆ ಮಾಡಿ" : language === "hi" ? "कॉल करें" : "Call"}
            </a>
          </div>

          <button
            onClick={() => setShowPrivacy(true)}
            className="w-full p-3.5 bg-muted/40 hover:bg-muted/70 active:scale-[0.99] transition-all rounded-xl border border-border/60 text-xs text-muted-foreground flex items-center justify-between gap-3 text-left touch-target min-h-[48px]"
          >
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground text-xs mb-0.5">
                  {language === "kn" ? "ಗೌಪ್ಯತೆ ಮತ್ತು ಭದ್ರತಾ ನೀತಿ" : language === "hi" ? "गोपनीयता और सुरक्षा नीति" : "Privacy & Permissions Transparency"}
                </p>
                <p className="text-[11px] leading-relaxed line-clamp-2">
                  {language === "kn"
                    ? "ನಿಮ್ಮ ಧ್ವನಿ ಮತ್ತು ಬೆಳೆ ಫೋಟೋಗಳನ್ನು AI ವಿಶ್ಲೇಷಣೆಗೆ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಡೇಟಾವನ್ನು ಎಂದಿಗೂ ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ."
                    : language === "hi"
                    ? "आपकी आवाज और फसल की तस्वीरों का उपयोग केवल वास्तविक समय AI विश्लेषण के लिए किया जाता है।"
                    : "Photos, audio, and location are processed ephemerally. Device permissions are optional and under your control."}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </button>
        </div>
      </div>

      <PrivacyDialog isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
};

export default HomeTab;
