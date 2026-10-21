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
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background px-4 xs:px-6 py-8 pt-safe pb-safe w-full">
      <div className="animate-float mb-6 sm:mb-8">
        <img
          src="/app-logo.png"
          alt="Raita Mitra"
          className="w-20 h-20 xs:w-24 xs:h-24 rounded-full shadow-lg border-2 border-primary/20 object-contain bg-white/90"
        />
      </div>

      <h1 className="text-2xl xs:text-3xl tablet:text-4xl font-heading font-bold text-foreground mb-2 text-center">
        {t("appName")}
      </h1>
      <p className="text-muted-foreground text-sm xs:text-base sm:text-lg mb-8 text-center max-w-xs">{t("selectLanguage")}</p>

      <div className="flex flex-col gap-3 sm:gap-4 w-full max-w-sm">
        {(Object.keys(languageNativeLabels) as Language[]).map((lang) => (
          <button
            key={lang}
            onClick={() => handleSelect(lang)}
            className={`flex items-center gap-4 px-5 py-4 xs:py-5 rounded-2xl border-2 transition-all duration-200 text-left min-h-[56px] touch-target active:scale-[0.98] ${
              language === lang
                ? "border-primary bg-primary/5 shadow-md"
                : "border-border bg-card hover:border-primary/40 hover:shadow-sm"
            }`}
          >
            <span className="text-2xl xs:text-3xl">{flags[lang]}</span>
            <span className="text-base xs:text-lg font-semibold text-foreground">{languageNativeLabels[lang]}</span>
            {language === lang && (
              <span className="ml-auto w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-primary-foreground text-xs font-bold">✓</span>
              </span>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={() => setIsLanguageSelected(true)}
        className="mt-8 w-full max-w-sm py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base xs:text-lg transition-all hover:opacity-90 active:scale-[0.98] shadow-md min-h-[52px] touch-target"
      >
        {t("continue")} →
      </button>
    </div>
  );
};

export default LanguageSelector;
