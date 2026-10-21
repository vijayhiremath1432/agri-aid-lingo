import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import BottomNav from "@/components/BottomNav";
import HomeTab from "@/components/HomeTab";
import CropScanTab from "@/components/CropScanTab";
import VoiceTab from "@/components/VoiceTab";
import SchemesTab from "@/components/SchemesTab";
import HelplineTab from "@/components/HelplineTab";
import MandiPriceTracker from "@/components/MandiPriceTracker";
import { setBackButtonHandler } from "@/lib/mobile";
import { Globe, Mic } from "lucide-react";
import { Language } from "@/lib/translations";

const Index = () => {
  const { isLanguageSelected, setIsLanguageSelected, language, setLanguage, t } = useLanguage();
  const [activeTab, setActiveTab] = useState("home");
  const [showLangMenu, setShowLangMenu] = useState(false);

  // Handle hardware back button on Android
  useEffect(() => {
    setBackButtonHandler(() => {
      if (showLangMenu) {
        setShowLangMenu(false);
        return true;
      }
      if (activeTab !== "home") {
        setActiveTab("home");
        return true;
      }
      return false; // Exit app
    });

    return () => {
      setBackButtonHandler(null);
    };
  }, [activeTab, showLangMenu]);

  if (!isLanguageSelected) {
    return <LanguageSelector />;
  }

  const renderTab = () => {
    switch (activeTab) {
      case "home": return <HomeTab onTabChange={setActiveTab} />;
      case "scan": return <CropScanTab />;
      case "voice": return <VoiceTab />;
      case "schemes": return <SchemesTab />;
      case "helpline": return <HelplineTab />;
      case "prices": return <MandiPriceTracker />;
      default: return <HomeTab onTabChange={setActiveTab} />;
    }
  };

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "kn", label: "ಕನ್ನಡ", flag: "🇮🇳" },
    { code: "hi", label: "हिंदी", flag: "🇮🇳" },
  ];

  const currentLang = languages.find((l) => l.code === language) || languages[0];

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-background overflow-x-hidden">
      {/* Top Mobile & Desktop App Bar */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border/80 pt-safe transition-all shadow-sm">
        <div className="w-full max-w-lg tablet:max-w-3xl lg:max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <button
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 text-left active:scale-95 transition-transform touch-target"
            aria-label="Go to Home"
          >
            <img
              src="/app-logo.png"
              alt="Raita Mitra"
              className="w-9 h-9 rounded-full object-contain bg-white/90 border border-primary/20 shadow-sm"
            />
            <div>
              <span className="font-heading font-bold text-foreground text-base tracking-tight block leading-tight">
                {t("appName")}
              </span>
              <span className="text-[10px] text-primary font-semibold block leading-none">
                {t("tagline")}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {/* Quick Voice Assistant Icon */}
            {activeTab !== "voice" && (
              <button
                onClick={() => setActiveTab("voice")}
                aria-label="Voice Assistant"
                className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 active:scale-90 transition-all touch-target"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}

            {/* Language Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                aria-label="Change Language"
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-muted border border-border text-foreground text-xs font-semibold hover:bg-muted/80 active:scale-95 transition-all touch-target"
              >
                <span>{currentLang.flag}</span>
                <span>{currentLang.label}</span>
              </button>

              {showLangMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40 bg-black/20"
                    onClick={() => setShowLangMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-36 bg-card border border-border rounded-xl shadow-xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95">
                    {languages.map((l) => (
                      <button
                        key={l.code}
                        onClick={() => {
                          setLanguage(l.code);
                          setShowLangMenu(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-xs font-medium flex items-center gap-2 hover:bg-primary/10 transition-colors ${
                          language === l.code ? "bg-primary/10 text-primary font-bold" : "text-foreground"
                        }`}
                      >
                        <span>{l.flag}</span>
                        <span>{l.label}</span>
                        {language === l.code && <span className="ml-auto text-primary text-[10px]">✓</span>}
                      </button>
                    ))}
                    <div className="border-t border-border mt-1 pt-1">
                      <button
                        onClick={() => {
                          setShowLangMenu(false);
                          setIsLanguageSelected(false);
                        }}
                        className="w-full px-3 py-1.5 text-left text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1.5"
                      >
                        <Globe className="w-3 h-3" />
                        <span>All Languages</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 w-full">
        {renderTab()}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
