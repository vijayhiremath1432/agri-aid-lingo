import { useLanguage } from "@/contexts/LanguageContext";
import { Language, languageNativeLabels } from "@/lib/translations";
import { Globe } from "lucide-react";

const flags: Record<Language, string> = { en: "🇬🇧", hi: "🇮🇳", kn: "🇮🇳" };

const LanguageSelector = () => {
  const { language, setLanguage, t, setIsLanguageSelected } = useLanguage();

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="animate-float mb-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Globe className="w-10 h-10 text-primary" />
        </div>
      </div>

      <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2 text-center">
        🌾 {t("appName")}
      </h1>
      <p className="text-muted-foreground text-lg mb-10 text-center">{t("selectLanguage")}</p>

      <div className="flex flex-col gap-4 w-full max-w-sm">
        {(Object.keys(languageNativeLabels) as Language[]).map((lang) => (
          <button
            key={lang}
            onClick={() => handleSelect(lang)}
            className={`flex items-center gap-4 px-6 py-5 rounded-xl border-2 transition-all duration-200 text-left ${
              language === lang
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border bg-card hover:border-primary/40 hover:shadow-sm"
            }`}
          >
            <span className="text-3xl">{flags[lang]}</span>
            <span className="text-lg font-semibold text-foreground">{languageNativeLabels[lang]}</span>
            {language === lang && (
              <span className="ml-auto w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground text-xs">✓</span>
              </span>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={() => setIsLanguageSelected(true)}
        className="mt-8 w-full max-w-sm py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg transition-all hover:opacity-90 active:scale-[0.98]"
      >
        {t("continue")} →
      </button>
    </div>
  );
};

export default LanguageSelector;
