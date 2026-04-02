import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink, Calendar, IndianRupee } from "lucide-react";

const schemes = [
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
  },
];

const SchemesTab = () => {
  const { t, language } = useLanguage();

  return (
    <div className="px-4 pt-6 pb-24">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🏛️ {t("schemesTitle")}</h1>
      <p className="text-muted-foreground mb-6">{t("schemesDescription")}</p>

      <div className="space-y-4">
        {schemes.map((scheme) => (
          <div key={scheme.id} className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
            <h3 className="font-heading font-bold text-foreground mb-2">
              {scheme.title[language]}
            </h3>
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
    </div>
  );
};

export default SchemesTab;
