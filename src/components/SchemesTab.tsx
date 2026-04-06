import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink, Calendar, IndianRupee, Filter, RotateCcw, CheckCircle2, XCircle } from "lucide-react";
import type { Language } from "@/lib/translations";

interface Scheme {
  id: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  date: string;
  amount: string;
  url: string;
  eligibility: {
    maxIncome?: number;
    maxLandAcres?: number;
    farmerTypes?: string[];
    minAge?: number;
    maxAge?: number;
  };
}

const schemes: Scheme[] = [
  {
    id: 1,
    title: { en: "PM-KISAN Samman Nidhi", hi: "पीएम-किसान सम्मान निधि", kn: "ಪಿಎಂ-ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ" },
    description: {
      en: "₹6,000 per year in 3 installments to all farmer families with cultivable land.",
      hi: "खेती योग्य भूमि वाले सभी किसान परिवारों को 3 किस्तों में प्रति वर्ष ₹6,000।",
      kn: "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ಮೂರು ಕಂತುಗಳಲ್ಲಿ.",
    },
    date: "2025-12-01",
    amount: "₹6,000/year",
    url: "https://pmkisan.gov.in",
    eligibility: { farmerTypes: ["small", "marginal", "large"], maxLandAcres: 100 },
  },
  {
    id: 2,
    title: { en: "Pradhan Mantri Fasal Bima Yojana", hi: "प्रधानमंत्री फसल बीमा योजना", kn: "ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ" },
    description: {
      en: "Crop insurance at low premium rates. Kharif: 2%, Rabi: 1.5%, Commercial: 5%.",
      hi: "कम प्रीमियम दरों पर फसल बीमा। खरीफ: 2%, रबी: 1.5%, वाणिज्यिक: 5%।",
      kn: "ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ ದರಗಳಲ್ಲಿ ಬೆಳೆ ವಿಮೆ. ಖಾರಿಫ್: 2%, ರಾಬಿ: 1.5%, ವಾಣಿಜ್ಯ: 5%.",
    },
    date: "2025-11-15",
    amount: "Up to ₹2,00,000",
    url: "https://pmfby.gov.in",
    eligibility: { farmerTypes: ["small", "marginal", "large"] },
  },
  {
    id: 3,
    title: { en: "Kisan Credit Card (KCC)", hi: "किसान क्रेडिट कार्ड (KCC)", kn: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC)" },
    description: {
      en: "Short-term credit for crop cultivation at subsidized interest rate of 4% per annum.",
      hi: "4% वार्षिक ब्याज दर पर फसल उगाने के लिए अल्पकालिक ऋण।",
      kn: "ವಾರ್ಷಿಕ 4% ಬಡ್ಡಿ ದರದಲ್ಲಿ ಬೆಳೆ ಬೆಳೆಯಲು ಅಲ್ಪಾವಧಿ ಸಾಲ.",
    },
    date: "2025-10-20",
    amount: "Up to ₹3,00,000",
    url: "https://www.nabard.org",
    eligibility: { farmerTypes: ["small", "marginal"], maxIncome: 500000 },
  },
  {
    id: 4,
    title: { en: "Soil Health Card Scheme", hi: "मृदा स्वास्थ्य कार्ड योजना", kn: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ" },
    description: {
      en: "Free soil testing and nutrient-based recommendations for improving crop productivity.",
      hi: "फसल उत्पादकता बढ़ाने के लिए मुफ्त मिट्टी परीक्षण और पोषक तत्व आधारित सिफारिशें।",
      kn: "ಬೆಳೆ ಉತ್ಪಾದಕತೆ ಸುಧಾರಿಸಲು ಉಚಿತ ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಮತ್ತು ಪೋಷಕಾಂಶ ಆಧಾರಿತ ಶಿಫಾರಸುಗಳು.",
    },
    date: "2025-09-10",
    amount: "Free",
    url: "https://soilhealth.dac.gov.in",
    eligibility: { farmerTypes: ["small", "marginal", "large"] },
  },
  {
    id: 5,
    title: { en: "PM Krishi Sinchai Yojana", hi: "पीएम कृषि सिंचाई योजना", kn: "ಪಿಎಂ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ" },
    description: {
      en: "Subsidy up to 55% on micro-irrigation systems like drip and sprinkler irrigation.",
      hi: "ड्रिप और स्प्रिंकलर सिंचाई जैसी सूक्ष्म सिंचाई प्रणालियों पर 55% तक सब्सिडी।",
      kn: "ಹನಿ ಮತ್ತು ಸ್ಪ್ರಿಂಕ್ಲರ್ ನೀರಾವರಿ ಮುಂತಾದ ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆಗಳ ಮೇಲೆ 55% ವರೆಗೆ ಸಬ್ಸಿಡಿ.",
    },
    date: "2025-08-05",
    amount: "Up to 55% subsidy",
    url: "https://pmksy.gov.in",
    eligibility: { farmerTypes: ["small", "marginal"], maxLandAcres: 5, maxIncome: 300000 },
  },
  {
    id: 6,
    title: { en: "Raitha Siri (Karnataka)", hi: "रैथा सिरी (कर्नाटक)", kn: "ರೈತ ಸಿರಿ (ಕರ್ನಾಟಕ)" },
    description: {
      en: "Karnataka state scheme providing ₹10,000/acre for small and marginal farmers for organic farming.",
      hi: "कर्नाटक राज्य योजना - जैविक खेती के लिए छोटे और सीमांत किसानों को ₹10,000/एकड़।",
      kn: "ಸಾವಯವ ಕೃಷಿಗಾಗಿ ಸಣ್ಣ ಮತ್ತು ಅತಿ ಸಣ್ಣ ರೈತರಿಗೆ ₹10,000/ಎಕರೆ ಕರ್ನಾಟಕ ರಾಜ್ಯ ಯೋಜನೆ.",
    },
    date: "2025-07-01",
    amount: "₹10,000/acre",
    url: "https://raitamitra.karnataka.gov.in",
    eligibility: { farmerTypes: ["small", "marginal"], maxLandAcres: 5, maxIncome: 200000 },
  },
];

const SchemesTab = () => {
  const { t, language } = useLanguage();
  const [showFilter, setShowFilter] = useState(false);
  const [filtered, setFiltered] = useState(false);
  const [filteredSchemes, setFilteredSchemes] = useState<Scheme[]>([]);
  const [form, setForm] = useState({ age: "", income: "", landSize: "", farmerType: "small" });

  const handleFilter = () => {
    const age = parseInt(form.age) || 0;
    const income = parseInt(form.income) || 0;
    const land = parseFloat(form.landSize) || 0;

    const eligible = schemes.filter((s) => {
      const e = s.eligibility;
      if (e.minAge && age < e.minAge) return false;
      if (e.maxAge && age > e.maxAge) return false;
      if (e.maxIncome && income > e.maxIncome) return false;
      if (e.maxLandAcres && land > e.maxLandAcres) return false;
      if (e.farmerTypes && !e.farmerTypes.includes(form.farmerType)) return false;
      return true;
    });

    setFilteredSchemes(eligible);
    setFiltered(true);
  };

  const resetFilter = () => {
    setFiltered(false);
    setFilteredSchemes([]);
    setForm({ age: "", income: "", landSize: "", farmerType: "small" });
  };

  const displaySchemes = filtered ? filteredSchemes : schemes;

  return (
    <div className="px-4 pt-6 pb-24">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🏛️ {t("schemesTitle")}</h1>
      <p className="text-muted-foreground mb-4">{t("schemesDescription")}</p>

      {/* Eligibility Filter Toggle */}
      <button
        onClick={() => setShowFilter(!showFilter)}
        className="mb-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent/10 border border-accent/30 text-accent font-semibold text-sm transition-all hover:bg-accent/20"
      >
        <Filter className="w-4 h-4" />
        {t("eligibilityFilter")}
      </button>

      {/* Filter Form */}
      {showFilter && (
        <div className="bg-card rounded-2xl p-5 mb-6 border border-border shadow-[var(--card-shadow)]">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">{t("age")}</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                placeholder="25"
                className="mt-1 w-full bg-muted rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">{t("annualIncome")}</label>
              <input
                type="number"
                value={form.income}
                onChange={(e) => setForm({ ...form, income: e.target.value })}
                placeholder="200000"
                className="mt-1 w-full bg-muted rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">{t("landSize")}</label>
              <input
                type="number"
                value={form.landSize}
                onChange={(e) => setForm({ ...form, landSize: e.target.value })}
                placeholder="2.5"
                className="mt-1 w-full bg-muted rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">{t("farmerType")}</label>
              <select
                value={form.farmerType}
                onChange={(e) => setForm({ ...form, farmerType: e.target.value })}
                className="mt-1 w-full bg-muted rounded-lg px-3 py-2 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="marginal">{t("marginal")}</option>
                <option value="small">{t("small")}</option>
                <option value="large">{t("large")}</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleFilter}
                className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {t("checkEligibility")}
              </button>
              {filtered && (
                <button
                  onClick={resetFilter}
                  className="py-3 px-4 rounded-xl bg-muted text-muted-foreground font-semibold text-sm transition-all hover:bg-muted/80 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t("resetFilter")}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Eligibility Result Banner */}
      {filtered && (
        <div className={`mb-4 p-4 rounded-xl border flex items-center gap-3 ${
          filteredSchemes.length > 0
            ? "bg-primary/10 border-primary/30 text-primary"
            : "bg-destructive/10 border-destructive/30 text-destructive"
        }`}>
          {filteredSchemes.length > 0 ? (
            <>
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span className="font-semibold text-sm">{t("eligibleSchemes")} ({filteredSchemes.length})</span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-semibold text-sm">{t("noSchemesFound")}</span>
            </>
          )}
        </div>
      )}

      {/* Schemes List */}
      <div className="space-y-4">
        {displaySchemes.map((scheme) => (
          <div key={scheme.id} className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
            <h3 className="font-heading font-bold text-foreground mb-2">{scheme.title[language]}</h3>
            <p className="text-muted-foreground text-sm mb-4">{scheme.description[language]}</p>

            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {scheme.date}
              </span>
              <span className="flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5" />
                {scheme.amount}
              </span>
            </div>

            <a
              href={scheme.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold transition-opacity hover:opacity-90"
            >
              {t("learnMore")}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      {filtered && filteredSchemes.length > 0 && (
        <button
          onClick={resetFilter}
          className="mt-6 w-full py-3 rounded-xl bg-muted text-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-muted/80 transition-all"
        >
          {t("showAll")}
        </button>
      )}
    </div>
  );
};

export default SchemesTab;
