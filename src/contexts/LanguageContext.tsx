import { createContext, useContext, useState, ReactNode } from "react";
import { Language, translations } from "@/lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isLanguageSelected: boolean;
  setIsLanguageSelected: (selected: boolean) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return (localStorage.getItem("agri_aid_lang") as Language) || "en";
    } catch {
      return "en";
    }
  });

  const [isLanguageSelected, setIsLanguageSelectedState] = useState<boolean>(() => {
    try {
      return localStorage.getItem("agri_aid_lang_selected") === "true";
    } catch {
      return false;
    }
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("agri_aid_lang", lang);
    } catch {}
  };

  const setIsLanguageSelected = (selected: boolean) => {
    setIsLanguageSelectedState(selected);
    try {
      localStorage.setItem("agri_aid_lang_selected", String(selected));
    } catch {}
  };

  const t = (key: string) => translations[language]?.[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isLanguageSelected, setIsLanguageSelected }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
};
