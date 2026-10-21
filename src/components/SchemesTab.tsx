import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ExternalLink, Calendar, IndianRupee, Filter, RotateCcw, CheckCircle2, XCircle, FileText, Clock, ShieldCheck } from "lucide-react";
import type { Language } from "@/lib/translations";

interface Scheme {
  id: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
  date: string;
  deadline: Record<Language, string>;
  amount: Record<Language, string>;
  benefitHighlight: Record<Language, string>;
  url: string;
  portalName: string;
  requiredDocuments: Record<Language, string[]>;
  eligibilitySummary: Record<Language, string>;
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
      en: "Direct income support in 3 equal installments to all landholding farmer families across India.",
      hi: "खेती योग्य भूमि वाले सभी किसान परिवारों को 3 समान किस्तों में प्रत्यक्ष वार्षिक आय सहायता।",
      kn: "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತ ಕುಟುಂಬಗಳಿಗೆ 3 ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ ವಾರ್ಷಿಕ ನೇರ ಆದಾಯ ಬೆಂಬಲ.",
    },
    date: "2026-04-01",
    deadline: {
      en: "Continuous Enrollment (Next Installment Cycle)",
      hi: "निरंतर पंजीकरण (अगली किस्त चक्र)",
      kn: "ನಿರಂತರ ನೋಂದಣಿ (ಮುಂದಿನ ಕಂತಿನ ಚಕ್ರ)",
    },
    amount: {
      en: "₹6,000 / year",
      hi: "₹6,000 / वर्ष",
      kn: "ವರ್ಷಕ್ಕೆ ₹6,000",
    },
    benefitHighlight: {
      en: "₹6,000 annual direct income support in 3 equal installments of ₹2,000",
      hi: "₹2,000 की 3 समान किस्तों में प्रति वर्ष ₹6,000 की प्रत्यक्ष आय सहायता",
      kn: "ವರ್ಷಕ್ಕೆ ₹6,000 ನೇರ ಆದಾಯ ಬೆಂಬಲ (₹2,000 ರ 3 ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ)",
    },
    url: "https://pmkisan.gov.in",
    portalName: "pmkisan.gov.in",
    requiredDocuments: {
      en: ["Aadhaar Card", "Land Record (RTC / Pahani)", "Bank Passbook (Aadhaar linked)", "Active Mobile No."],
      hi: ["आधार कार्ड", "भूमि रिकॉर्ड (खतौनी / खसरा)", "बैंक पासबुक (आधार से लिंक)", "सक्रिय मोबाइल नंबर"],
      kn: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಭೂ ದಾಖಲೆ (ಆರ್‌ಟಿಸಿ / ಪಹಣಿ)", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (ಆಧಾರ್ ಲಿಂಕ್)", "ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ"],
    },
    eligibilitySummary: {
      en: "All landholding farmer families with cultivable land in their names.",
      hi: "अपने नाम पर कृषि भूमि रखने वाले सभी किसान परिवार।",
      kn: "ತಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ಎಲ್ಲಾ ರೈತ ಕುಟುಂಬಗಳು.",
    },
    eligibility: { farmerTypes: ["small", "marginal", "large"], maxLandAcres: 100 },
  },
  {
    id: 2,
    title: { en: "Pradhan Mantri Fasal Bima Yojana (PMFBY)", hi: "प्रधानमंत्री फसल बीमा योजना", kn: "ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ" },
    description: {
      en: "Comprehensive crop loss and damage insurance at ultra-low premium rates (Kharif 2%, Rabi 1.5%).",
      hi: "न्यूनतम प्रीमियम दरों (खरीफ 2%, रबी 1.5%) पर फसल नुकसान एवं क्षति के लिए व्यापक बीमा।",
      kn: "ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ ದರಗಳಲ್ಲಿ (ಖಾರಿಫ್ 2%, ರಾಬಿ 1.5%) ಬೆಳೆ ನಷ್ಟ ಮತ್ತು ಹಾನಿ ಸಮಗ್ರ ವಿಮೆ.",
    },
    date: "2026-07-31",
    deadline: {
      en: "Kharif: 31 July | Rabi: 31 Dec",
      hi: "खरीफ: 31 जुलाई | रबी: 31 दिसंबर",
      kn: "ಖಾರಿಫ್: 31 ಜುಲೈ | ರಾಬಿ: 31 ಡಿಸೆಂಬರ್",
    },
    amount: {
      en: "Sum Insured up to ₹2,00,000",
      hi: "₹2,00,000 तक बीमा राशि",
      kn: "₹2,00,000 ವರೆಗೆ ವಿಮಾ ಮೊತ್ತ",
    },
    benefitHighlight: {
      en: "Sum Insured up to ₹2,00,000 with low premium (Kharif 2%, Rabi 1.5%)",
      hi: "न्यूनतम प्रीमियम (खरीफ 2%, रबी 1.5%) पर ₹2,00,000 तक का व्यापक फसल क्षति कवर",
      kn: "ಕಡಿಮೆ ಪ್ರೀಮಿಯಂನಲ್ಲಿ (ಖಾರಿಫ್ 2%, ರಾಬಿ 1.5%) ₹2,00,000 ವರೆಗೆ ಸಮಗ್ರ ಬೆಳೆ ನಷ್ಟ ಪರಿಹಾರ",
    },
    url: "https://pmfby.gov.in",
    portalName: "pmfby.gov.in",
    requiredDocuments: {
      en: ["Land Record (RTC / Pahani)", "Sowing Certificate / Self-Declaration", "Aadhaar Card", "Bank Passbook"],
      hi: ["भूमि रिकॉर्ड (खतौनी)", "बुआई प्रमाण पत्र / स्व-घोषणा पत्र", "आधार कार्ड", "बैंक पासबुक"],
      kn: ["ಭೂ ದಾಖಲೆ (ಆರ್‌ಟಿಸಿ / ಪಹಣಿ)", "ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ", "ಆಧಾರ್ ಕಾರ್ಡ್", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"],
    },
    eligibilitySummary: {
      en: "All farmers growing notified crops in notified areas (loanee and non-loanee).",
      hi: "अधिसूचित क्षेत्रों में अधिसूचित फसलें उगाने वाले सभी किसान।",
      kn: "ಅಧಿಸೂಚಿತ ಪ್ರದೇಶಗಳಲ್ಲಿ ಅಧಿಸೂಚಿತ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಯುವ ಎಲ್ಲಾ ರೈತರು.",
    },
    eligibility: { farmerTypes: ["small", "marginal", "large"] },
  },
  {
    id: 3,
    title: { en: "Kisan Credit Card (KCC)", hi: "किसान क्रेडिट कार्ड (KCC)", kn: "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC)" },
    description: {
      en: "Subsidized working capital loan for seeds, fertilizers, and cultivation expenses at 4% effective interest.",
      hi: "4% प्रभावी ब्याज दर पर बीज, खाद एवं खेती के खर्चों के लिए रियायती कार्यशील पूंजी ऋण।",
      kn: "4% ಪರಿಣಾಮಕಾರಿ ಬಡ್ಡಿ ದರದಲ್ಲಿ ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಕೃಷಿ ವೆಚ್ಚಗಳಿಗಾಗಿ ರಿಯಾಯಿತಿ ಸಾಲ.",
    },
    date: "2026-12-31",
    deadline: {
      en: "Open All Year at Bank Branches & CSCs",
      hi: "बैंक शाखाओं एवं सीएससी पर पूरे वर्ष खुला",
      kn: "ವರ್ಷಪೂರ್ತಿ ಬ್ಯಾಂಕ್ ಶಾಖೆಗಳು ಮತ್ತು ಸಿಎಸ್‌ಸಿಗಳಲ್ಲಿ ಲಭ್ಯ",
    },
    amount: {
      en: "Limit up to ₹3,00,000",
      hi: "₹3,00,000 तक ऋण सीमा",
      kn: "₹3,00,000 ವರೆಗೆ ಸಾಲದ ಮಿತಿ",
    },
    benefitHighlight: {
      en: "Collateral-free loan up to ₹1,60,000 at 4% effective interest (Limit ₹3,00,000)",
      hi: "4% प्रभावी ब्याज पर ₹1,60,000 तक बिना गारंटी (कोलैटरल-फ्री) ऋण (कुल सीमा ₹3,00,000)",
      kn: "4% ಬಡ್ಡಿದರದಲ್ಲಿ ₹1,60,000 ವರೆಗೆ ಭದ್ರತೆ ರಹಿತ (ಕೊಲ್ಯಾಟರಲ್ ಮುಕ್ತ) ಸಾಲ (ಗರಿಷ್ಠ ಮಿತಿ ₹3,00,000)",
    },
    url: "https://www.myscheme.gov.in/schemes/kcc",
    portalName: "myscheme.gov.in / nabard.org",
    requiredDocuments: {
      en: ["KCC Application Form", "Land Record (Pahani / RTC)", "Identity & Address Proof (Aadhaar)", "Passport Photos"],
      hi: ["केसीसी आवेदन प्रपत्र", "भूमि रिकॉर्ड (खतौनी)", "पहचान एवं पता प्रमाण (आधार)", "पासपोर्ट फोटो"],
      kn: ["ಕೆಸಿಸಿ ಅರ್ಜಿ ನಮೂನೆ", "ಭೂ ದಾಖಲೆ (ಪಹಣಿ / ಆರ್‌ಟಿಸಿ)", "ಗುರುತಿನ ಹಾಗೂ ವಿಳಾಸ ಪುರಾವೆ (ಆಧಾರ್)", "ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಫೋಟೋ"],
    },
    eligibilitySummary: {
      en: "Individual or joint cultivators, tenant farmers, and oral lessees.",
      hi: "व्यक्तिगत या संयुक्त किसान, काश्तकार और पट्टेदार किसान।",
      kn: "ವೈಯಕ್ತಿಕ ಅಥವಾ ಜಂಟಿ ಕೃಷಿಕರು, ಗೇಣಿದಾರರು ಮತ್ತು ರೈತರು.",
    },
    eligibility: { farmerTypes: ["small", "marginal"], maxIncome: 500000 },
  },
  {
    id: 4,
    title: { en: "Soil Health Card Scheme", hi: "मृदा स्वास्थ्य कार्ड योजना", kn: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ" },
    description: {
      en: "Government sponsored soil testing analyzing 12 chemical parameters with exact dosage advice.",
      hi: "12 रासायनिक मापदंडों का विश्लेषण करने वाली मुफ्त मिट्टी जांच एवं सटीक खुराक सलाह।",
      kn: "12 ರಾಸಾಯನಿಕ ನಿಯತಾಂಕಗಳನ್ನು ವಿಶ್ಲೇಷಿಸುವ ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ನಿಖರ ಡೋಸೇಜ್ ಸಲಹೆ.",
    },
    date: "2026-09-30",
    deadline: {
      en: "Continuous Cycle 2025-2026",
      hi: "सतत चक्र 2025-2026",
      kn: "ಪ್ರಸ್ತುತ ಚಕ್ರ 2025-2026",
    },
    amount: {
      en: "100% Free Soil Testing",
      hi: "100% मुफ्त परीक्षण",
      kn: "100% ಉಚಿತ ಪರೀಕ್ಷೆ",
    },
    benefitHighlight: {
      en: "100% free chemical analysis of 12 soil parameters with customized nutrient dosage plan",
      hi: "अनुकूलित पोषक तत्व खुराक सलाह के साथ 12 रासायनिक मापदंडों की 100% मुफ्त प्रयोगशाला जांच",
      kn: "ಬೆಳೆಗನುಗುಣವಾದ ಗೊಬ್ಬರ ಪ್ರಮಾಣ ಸಲಹೆಯೊಂದಿಗೆ 12 ಮಣ್ಣಿನ ನಿಯತಾಂಕಗಳ 100% ಉಚಿತ ಲ್ಯಾಬ್ ವಿಶ್ಲೇಷಣೆ",
    },
    url: "https://soilhealth.dac.gov.in",
    portalName: "soilhealth.dac.gov.in",
    requiredDocuments: {
      en: ["Aadhaar Card", "Farm GPS / Survey Number", "RTC / Land Record"],
      hi: ["आधार कार्ड", "खेत का सर्वे नंबर", "खतौनी / भूमि रिकॉर्ड"],
      kn: ["ಆಧಾರ್ ಕಾರ್ಡ್", "ಸರ್ವೆ ನಂಬರ್", "ಆರ್‌ಟಿಸಿ / ಭೂ ದಾಖಲೆ"],
    },
    eligibilitySummary: {
      en: "All farm owners and operators across India.",
      hi: "भारत भर के सभी खेत मालिक एवं किसान।",
      kn: "ಭಾರತದ ಎಲ್ಲಾ ಜಮೀನು ಮಾಲೀಕರು ಮತ್ತು ಕೃಷಿಕರು.",
    },
    eligibility: { farmerTypes: ["small", "marginal", "large"] },
  },
  {
    id: 5,
    title: { en: "PM Krishi Sinchayee Yojana (Micro-Irrigation)", hi: "पीएम कृषि सिंचाई योजना", kn: "ಪಿಎಂ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ" },
    description: {
      en: "Direct financial subsidy up to 55% for installing water-saving drip and sprinkler irrigation units.",
      hi: "पानी की बचत करने वाले ड्रिप और स्प्रिंकलर सिंचाई यंत्रों की स्थापना पर 55% तक प्रत्यक्ष सब्सिडी।",
      kn: "ಹನಿ ಮತ್ತು ಸ್ಪ್ರಿಂಕ್ಲರ್ ನೀರಾವರಿ ಘಟಕಗಳ ಅಳವಡಿಕೆಗೆ 55% ವರೆಗೆ ನೇರ ಆರ್ಥಿಕ ಸಬ್ಸಿಡಿ.",
    },
    date: "2026-08-31",
    deadline: {
      en: "Open (State Horticulture / Agri Department)",
      hi: "खुला (राज्य बागवानी / कृषि विभाग)",
      kn: "ತೆರೆದಿದೆ (ರಾಜ್ಯ ತೋಟಗಾರಿಕೆ / ಕೃಷಿ ಇಲಾಖೆ)",
    },
    amount: {
      en: "Up to 55% Subsidy",
      hi: "55% तक सब्सिडी",
      kn: "55% ವರೆಗೆ ಸಬ್ಸಿಡಿ",
    },
    benefitHighlight: {
      en: "Direct government financial subsidy up to 55% for Drip & Sprinkler irrigation units",
      hi: "ड्रिप और स्प्रिंकलर सिंचाई प्रणाली लगाने पर 55% तक प्रत्यक्ष सरकारी वित्तीय सहायता",
      kn: "ಹನಿ ಮತ್ತು ತುಂತುರು ನೀರಾವರಿ ಘಟಕಗಳ ಅಳವಡಿಕೆಗೆ 55% ವರೆಗೆ ನೇರ ಸರ್ಕಾರಿ ಆರ್ಥಿಕ ಸಬ್ಸಿಡಿ",
    },
    url: "https://pmksy.gov.in",
    portalName: "pmksy.gov.in",
    requiredDocuments: {
      en: ["Land RTC / Pahani", "Aadhaar Card", "Water Source & Electricity Proof", "Bank Passbook"],
      hi: ["भूमि रिकॉर्ड (खतौनी)", "आधार कार्ड", "जल स्रोत एवं बिजली कनेक्शन प्रमाण", "बैंक पासबुक"],
      kn: ["ಆರ್‌ಟಿಸಿ / ಪಹಣಿ", "ಆಧಾರ್ ಕಾರ್ಡ್", "ನೀರಿನ ಮೂಲ ಮತ್ತು ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಪುರಾವೆ", "ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್"],
    },
    eligibilitySummary: {
      en: "Farmers possessing cultivable land with an assured irrigation water source.",
      hi: "निश्चित सिंचाई जल स्रोत वाली कृषि भूमि रखने वाले किसान।",
      kn: "ಖಚಿತವಾದ ನೀರಾವರಿ ನೀರಿನ ಮೂಲ ಹೊಂದಿರುವ ಕೃಷಿ ಭೂಮಿಯ ರೈತರು.",
    },
    eligibility: { farmerTypes: ["small", "marginal"], maxLandAcres: 5, maxIncome: 300000 },
  },
  {
    id: 6,
    title: { en: "Raitha Siri (Karnataka Millet Scheme)", hi: "रैथा सिरी (कर्नाटक बाजरा योजना)", kn: "ರೈತ ಸಿರಿ (ಕರ್ನಾಟಕ ಸಿರಿಧಾನ್ಯ ಯೋಜನೆ)" },
    description: {
      en: "Direct benefit transfer of ₹10,000 per hectare for farmers growing minor millets (Ragi, Foxtail, etc.).",
      hi: "सिरीधान्य / मोटे अनाज उगाने वाले किसानों को ₹10,000 प्रति हेक्टेयर की प्रत्यक्ष सहायता (डीबीटी)।",
      kn: "ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ರೈತರಿಗೆ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹10,000 ನೇರ ನಗದು ವರ್ಗಾವಣೆ (ಡಿಬಿಟಿ).",
    },
    date: "2026-10-31",
    deadline: {
      en: "Seasonal Kharif Sowing Window",
      hi: "मौसमी खरीफ बुआई अवधि",
      kn: "ಖಾರಿಫ್ ಬಿತ್ತನೆ ಋತುವಿನ ಅವಧಿ",
    },
    amount: {
      en: "₹10,000 / hectare",
      hi: "₹10,000 / हेक्टेयर",
      kn: "ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹10,000",
    },
    benefitHighlight: {
      en: "Direct Benefit Transfer (DBT) of ₹10,000/hectare (maximum 2 hectares) for minor millets",
      hi: "मोटा अनाज उगाने पर प्रति हेक्टेयर ₹10,000 (अधिकतम 2 हेक्टेयर) की सीधी नकद सहायता (DBT)",
      kn: "ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ರೈತರಿಗೆ ಪ್ರತಿ ಹೆಕ್ಟೇರ್‌ಗೆ ₹10,000 ನೇರ ನಗದು ವರ್ಗಾವಣೆ (ಡಿಬಿಟಿ - ಗರಿಷ್ಠ 2 ಹೆಕ್ಟೇರ್)",
    },
    url: "https://raitamitra.karnataka.gov.in",
    portalName: "raitamitra.karnataka.gov.in (FRUITS)",
    requiredDocuments: {
      en: ["FRUITS Farmer ID (FID)", "RTC / Pahani showing Millet Crop", "Aadhaar Card", "Bank Account linked with NPCI"],
      hi: ["FRUITS किसान आईडी (FID)", "मोटा अनाज दर्शाने वाली खतौनी", "आधार कार्ड", "NPCI लिंक बैंक खाता"],
      kn: ["ಫ್ರೂಟ್ಸ್ ರೈತ ಐಡಿ (FID)", "ಸಿರಿಧಾನ್ಯ ಬೆಳೆ ತೋರಿಸುವ ಆರ್‌ಟಿಸಿ", "ಆಧಾರ್ ಕಾರ್ಡ್", "ಎನ್‌ಪಿಸಿಐ ಲಿಂಕ್ ಆದ ಬ್ಯಾಂಕ್ ಖಾತೆ"],
    },
    eligibilitySummary: {
      en: "Registered Karnataka farmers cultivating designated minor millets with valid FID.",
      hi: "वैध FID के साथ निर्दिष्ट मोटा अनाज उगाने वाले पंजीकृत कर्नाटक किसान।",
      kn: "ಮಾನ್ಯವಾದ FID ಹೊಂದಿರುವ ಮತ್ತು ನಿಗದಿತ ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ಕರ್ನಾಟಕದ ರೈತರು.",
    },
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
    <div className="w-full max-w-lg tablet:max-w-3xl lg:max-w-4xl mx-auto px-4 xs:px-6 pt-6 pb-28 tablet:pb-32">
      <h1 className="text-xl xs:text-2xl font-heading font-bold text-foreground mb-2 flex items-center gap-2">
        <span>🏛️</span>
        <span>{t("schemesTitle")}</span>
      </h1>
      <p className="text-muted-foreground text-sm xs:text-base mb-4">{t("schemesDescription")}</p>

      {/* Eligibility Filter Toggle */}
      <button
        onClick={() => setShowFilter(!showFilter)}
        className="mb-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-accent/10 border border-accent/30 text-accent font-semibold text-sm transition-all hover:bg-accent/20 min-h-[48px] touch-target"
      >
        <Filter className="w-4 h-4" />
        <span>{t("eligibilityFilter")}</span>
      </button>

      {/* Filter Form */}
      {showFilter && (
        <div className="bg-card rounded-2xl p-5 mb-6 border border-border shadow-[var(--card-shadow)]">
          <div className="space-y-4">
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">{t("age")}</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  placeholder="25"
                  className="w-full bg-muted rounded-xl px-4 py-3 text-base text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 min-h-[48px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">{t("annualIncome")}</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={form.income}
                  onChange={(e) => setForm({ ...form, income: e.target.value })}
                  placeholder="200000"
                  className="w-full bg-muted rounded-xl px-4 py-3 text-base text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 min-h-[48px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">{t("landSize")}</label>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={form.landSize}
                  onChange={(e) => setForm({ ...form, landSize: e.target.value })}
                  placeholder="2.5"
                  className="w-full bg-muted rounded-xl px-4 py-3 text-base text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 min-h-[48px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">{t("farmerType")}</label>
                <select
                  value={form.farmerType}
                  onChange={(e) => setForm({ ...form, farmerType: e.target.value })}
                  className="w-full bg-muted rounded-xl px-4 py-3 text-base text-foreground outline-none focus:ring-2 focus:ring-primary/30 min-h-[48px]"
                >
                  <option value="marginal">{t("marginal")}</option>
                  <option value="small">{t("small")}</option>
                  <option value="large">{t("large")}</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col xs:flex-row gap-3 pt-2">
              <button
                onClick={handleFilter}
                className="flex-1 py-3 px-4 rounded-xl bg-primary text-primary-foreground font-semibold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2 min-h-[48px] touch-target active:scale-[0.98]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t("checkEligibility")}</span>
              </button>
              {filtered && (
                <button
                  onClick={resetFilter}
                  className="py-3 px-4 rounded-xl bg-muted text-muted-foreground font-semibold text-sm transition-all hover:bg-muted/80 flex items-center justify-center gap-2 min-h-[48px] touch-target"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t("resetFilter")}</span>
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
      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-4">
        {displaySchemes.map((scheme) => (
          <div
            key={scheme.id}
            className="bg-card rounded-2xl p-4 xs:p-5 shadow-[var(--card-shadow)] border border-border flex flex-col justify-between overflow-hidden"
          >
            <div>
              {/* Card Header: Title & Amount Badge */}
              <div className="flex flex-col xs:flex-row xs:items-start xs:justify-between gap-2 mb-2.5">
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading font-bold text-foreground text-base xs:text-lg leading-snug break-words">
                    {scheme.title[language]}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 font-bold text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 flex-shrink-0 self-start max-w-full">
                  <IndianRupee className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="break-words leading-none">{scheme.amount[language]}</span>
                </span>
              </div>

              {/* Financial Benefit / Key Point Highlight - Neatly Aligned within Margins */}
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/25 text-xs xs:text-sm text-foreground mb-3 flex items-start gap-2.5">
                <IndianRupee className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 leading-relaxed">
                  <span className="font-bold text-primary block xs:inline">
                    {t("financialBenefit")}:{" "}
                  </span>
                  <span className="text-foreground/90 font-medium break-words">
                    {scheme.benefitHighlight[language]}
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-muted-foreground text-xs xs:text-sm mb-3.5 leading-relaxed break-words">
                {scheme.description[language]}
              </p>

              {/* Eligibility Criteria */}
              <div className="p-3 rounded-xl bg-accent/10 border border-accent/25 text-xs text-foreground mb-3 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 leading-relaxed">
                  <span className="font-bold text-accent-foreground block xs:inline">
                    {t("eligibilityCriteria")}:{" "}
                  </span>
                  <span className="text-muted-foreground break-words">
                    {scheme.eligibilitySummary[language]}
                  </span>
                </div>
              </div>

              {/* Required Documents - Structured in an Aligned Responsive Grid */}
              <div className="mb-3.5">
                <div className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  <span>{t("requiredDocuments")}:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {scheme.requiredDocuments[language].map((doc, idx) => (
                    <div
                      key={idx}
                      className="text-[11px] xs:text-xs px-2.5 py-1.5 rounded-lg bg-muted/80 text-foreground border border-border/70 font-medium flex items-start gap-2 min-w-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="break-words leading-snug">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Card Bottom: Deadline & Official Portal Link */}
            <div className="pt-3 border-t border-border/60 space-y-3 mt-auto">
              <div className="flex items-start gap-2 text-xs text-muted-foreground min-w-0">
                <Clock className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1 leading-snug break-words">
                  <span>{t("deadline")}: </span>
                  <strong className="text-foreground">{scheme.deadline[language]}</strong>
                </div>
              </div>

              <a
                href={scheme.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs xs:text-sm font-semibold transition-opacity hover:opacity-90 min-h-[44px] touch-target shadow-sm"
              >
                <span className="truncate">{t("officialLink")} ({scheme.portalName})</span>
                <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
              </a>
            </div>
          </div>
        ))}
      </div>

      {filtered && filteredSchemes.length > 0 && (
        <button
          onClick={resetFilter}
          className="mt-6 w-full py-3 rounded-xl bg-muted text-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-muted/80 transition-all min-h-[48px] touch-target"
        >
          {t("showAll")}
        </button>
      )}
    </div>
  );
};

export default SchemesTab;
