/**
 * Resilient Agricultural Advisory Knowledgebase Engine
 * Provides instant, expert, localized agronomic advisory in English, Kannada, and Hindi
 * when network connection drops, edge functions time out, or rural connectivity is offline.
 */

export interface AdvisoryTopic {
  id: string;
  keywords: string[];
  en: string;
  kn: string;
  hi: string;
}

const ADVISORY_TOPICS: AdvisoryTopic[] = [
  // 1. Paddy / Rice
  {
    id: "paddy",
    keywords: ["paddy", "rice", "bhatta", "dhan", "chawal", "ಭತ್ತ", "ಬತ್ತ", "ಅಕ್ಕಿ", "धान", "चावल"],
    en: `### 🌾 Comprehensive Guide for Paddy (Rice) Cultivation

**1. Sowing & Season:**
* **Seasons:** Kharif (June–November) and Rabi/Summer (November–May).
* **Recommended Varieties:** BPT 5204 (Samba Mahsuri), IR 64, MTU 1010, Jaya, Tellahamsa, RNR 15048 (Sugar-free).
* **Seed Rate:** 20–25 kg/acre for line transplanting; 5–7 kg/acre for SRI (System of Rice Intensification).

**2. Land Preparation & Transplanting:**
* Puddle field thoroughly and level evenly to conserve water and control weeds.
* Transplant 20–25 day-old seedlings at **20 × 15 cm** spacing (2–3 seedlings per hill).

**3. Nutrient & Fertilizer Management (per acre):**
* **Basal Dose (at transplanting):** 50 kg DAP + 25 kg MOP (Potash) + 10 kg Zinc Sulphate (ZnSO₄).
* **First Top Dressing (active tillering, 20–25 days):** 25–30 kg Urea.
* **Second Top Dressing (panicle initiation, 40–45 days):** 25 kg Urea + 15 kg MOP.

**4. Major Pests & Integrated Management:**
* **Yellow Stem Borer (Dead Hearts/White Ears):** Install pheromone traps @ 5/acre. Apply Cartap Hydrochloride 4G @ 7–8 kg/acre or spray Chlorantraniliprole 18.5% SC @ 60 ml/acre.
* **Brown Plant Hopper (BPH / Hopper Burn):** Form alleyways (1 foot gap every 2 meters). Drain standing water for 2–3 days. Spray Pymetrozine 50% WDG @ 120 g/acre or Triflumezopyrim 10% SC @ 94 ml/acre.
* **Blast Disease (*Magnaporthe oryzae*):** Spray Tricyclazole 75% WP @ 120 g/acre in 200 liters of water.
* **Sheath Blight:** Spray Hexaconazole 5% SC @ 2 ml/liter or Validamycin 3% L @ 2 ml/liter.

**5. Water Management & Harvesting:**
* Maintain shallow standing water (2–3 cm) during vegetative phase. Adopt Alternate Wetting and Drying (AWD).
* Drain water completely 10–12 days prior to harvest.
* Harvest when 80–85% grains turn golden yellow. Expected yield: 22–28 quintals/acre.

📞 *Need specific variety guidance? Call Kisan Call Centre Toll-Free: 1800-180-1551 or visit your nearest Krishi Vigyan Kendra (KVK).*`,

    kn: `### 🌾 ಭತ್ತ (Paddy/Rice) ಕೃಷಿಯ ಸಮಗ್ರ ಮಾರ್ಗದರ್ಶಿ

**1. ಋತು ಮತ್ತು ಸುಧಾರಿತ ತಳಿಗಳು:**
* **ಋತುಗಳು:** ಮುಂಗಾರು (ಜೂನ್-ನವೆಂಬರ್) ಮತ್ತು ಬೇಸಿಗೆ/ಹಿಂಗಾರು (ನವೆಂಬರ್-ಏಪ್ರಿಲ್).
* **ಶಿಫಾರಸು ಮಾಡಿದ ತಳಿಗಳು:** ಬಿಪಿಟಿ 5204 (ಸಾಂಬಾ ಮಸೂರಿ), ಐಆರ್ 64, ಎಂಟಿಯು 1010, ಜಯ, ಆರ್ಎನ್ಆರ್ 15048, ತನೂ.
* **ಬೀಜ ಪ್ರಮಾಣ:** ಸಾಮಾನ್ಯ ನಾಟಿಗೆ ಎಕರೆಗೆ 20-25 ಕೆಜಿ; ಶ್ರೀ (SRI) ಪದ್ಧತಿಗೆ ಎಕರೆಗೆ 5-6 ಕೆಜಿ.

**2. ಭೂಮಿ ಸಿದ್ಧತೆ ಮತ್ತು ನಾಟಿ:**
* ಗದ್ದೆಯನ್ನು ಚೆನ್ನಾಗಿ ಕೆಸರು ಮಾಡಿ ಹದಗೊಳಿಸಿ ಸಮತಟ್ಟು ಮಾಡಿ.
* 20 ರಿಂದ 25 ದಿನಗಳ ಸಸಿಗಳನ್ನು **20 × 15 ಸೆಂ.ಮೀ** ಅಂತರದಲ್ಲಿ (ಗುಚ್ಛಕ್ಕೆ 2-3 ಸಸಿಗಳು) ನಾಟಿ ಮಾಡಿ.

**3. ರಸಗೊಬ್ಬರ ನಿರ್ವಹಣೆ (ಪ್ರತಿ ಎಕರೆಗೆ):**
* **ಬುಡಗೊಬ್ಬರ (ನಾಟಿ ವೇಳೆ):** 50 ಕೆಜಿ ಡಿಎಪಿ (DAP) + 25 ಕೆಜಿ ಪೊಟ್ಯಾಶ್ (MOP) + 10 ಕೆಜಿ ಜಿಂಕ್ ಸಲ್ಫೇಟ್.
* **ಮೊದಲ ಮೇಲುಗೊಬ್ಬರ (ಕವಲೊಡೆಯುವ ಹಂತ, 20-25 ದಿನ):** 25-30 ಕೆಜಿ ಯೂರಿಯಾ.
* **ಎರಡನೇ ಮೇಲುಗೊಬ್ಬರ (ತೆನೆ ಮೂಡುವ ಹಂತ, 40-45 ದಿನ):** 20 ಕೆಜಿ ಯೂರಿಯಾ + 15 ಕೆಜಿ ಪೊಟ್ಯಾಶ್.

**4. ಪ್ರಮುಖ ಕೀಟ ಮತ್ತು ರೋಗ ನಿಯಂತ್ರಣ:**
* **ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು (ಒಣಗಿದ ಸುಳಿ/ಬಿಳಿ ತೆನೆ):** ಎಕರೆಗೆ 5 ಮೋಹಕ ಬಲೆ (Pheromone traps) ಅಳವಡಿಸಿ. ಕಾರ್ಟಾಪ್ ಹೈಡ್ರೋಕ್ಲೋರೈಡ್ 4G (7-8 ಕೆಜಿ/ಎಕರೆ) ಅಥವಾ ಕೋರಾಜನ್ (Chlorantraniliprole) 60 ಮಿ.ಲೀ/ಎಕರೆ ಸಿಂಪಡಿಸಿ.
* **ಸುಳಿ ನುಸಿ / ಕಂದು ಜಿಗಿಹುಳು (BPH):** ಗದ್ದೆಯಲ್ಲಿ ಸೂರ್ಯನ ಬೆಳಕು ಬೀಳಲು ಪ್ರತಿ 2 ಮೀಟರ್‌ಗೆ ಕಾಲುದಾರಿ (ಅಲಿ) ಬಿಡಿ. ನಿಂತ ನೀರನ್ನು 2-3 ದಿನ ಬಸಿದು ತೆಗೆಯಿರಿ. ಪೈಮೆಟ್ರೋಜೈನ್ 50% WDG (120 ಗ್ರಾಂ/ಎಕರೆ) ಸಿಂಪಡಿಸಿ.
* **ಬೆಂಕಿ ರೋಗ (Blast Disease):** ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ 75% WP ಅನ್ನು ಎಕರೆಗೆ 120 ಗ್ರಾಂ ನಂತೆ 200 ಲೀಟರ್ ನೀರಿನಲ್ಲಿ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.
* **ಬುಡ ಕೊಳೆ ರೋಗ (Sheath Blight):** ಹೆಕ್ಸಾಕೊನಾಜೋಲ್ 5% SC (2 ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.

**5. ನೀರು ನಿರ್ವಹಣೆ ಮತ್ತು ಕಟಾವು:**
* ಬೆಳೆಯ ಬೆಳವಣಿಗೆಯ ಹಂತದಲ್ಲಿ 2-3 ಸೆಂ.ಮೀ ನೀರು ನಿಲ್ಲಿಸಿ. ಕಟಾವಿಗೆ 10-12 ದಿನ ಮುಂಚಿತವಾಗಿ ನೀರು ಸಂಪೂರ್ಣ ಬಸಿದುಬಿಡಿ.
* 80-85% ತೆನೆಗಳು ಚಿನ್ನದ ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದಾಗ ಕಟಾವು ಮಾಡಿ. ಎಕರೆ ಇಳುವರಿ: 22 ರಿಂದ 28 ಕ್ವಿಂಟಾಲ್.

📞 *ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಉಚಿತ ಸಹಾಯವಾಣಿ 1800-180-1551 ಅಥವಾ ಸ್ಥಳೀಯ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರವನ್ನು (RSK) ಸಂಪರ್ಕಿಸಿ.*`,

    hi: `### 🌾 धान (Paddy/Rice) की उन्नत वैज्ञानिक खेती की संपूर्ण जानकारी

**1. बुवाई का समय व उन्नत किस्में:**
* **मौसम:** खरीफ (जून-जुलाई) और जायद/रबी (दिसंबर-जनवरी)।
* **प्रमुख किस्में:** बीपीटी 5204 (सांभा महसूरी), आईआर 64, एमटीयू 1010, जया, पूसा बासमती 1509, पूसा 1121।
* **बीज दर:** रोपाई हेतु 20-25 किग्रा/एकड़; श्री (SRI) विधि हेतु 5-6 किग्रा/एकड़।

**2. खेत की तैयारी व रोपाई:**
* खेत की 2-3 बार जुताई कर पाटा लगाएं और लेह (Puddling) तैयार करें।
* 20-25 दिन की स्वस्थ पौध को **20 × 15 सेमी** की दूरी पर (प्रति हिल 2-3 पौधे) लगाएं।

**3. संतुलित खाद एवं उर्वरक प्रबंधन (प्रति एकड़):**
* **बुवाई/रोपाई के समय (बेसल):** 50 किग्रा डीएपी (DAP) + 25 किग्रा पोटाश (MOP) + 10 किग्रा जिंक सल्फेट (21%)।
* **पहला टॉप ड्रेसिंग (कल्ले फूटते समय, 20-25 दिन):** 25-30 किग्रा यूरिया।
* **दूसरा टॉप ड्रेसिंग (बाली बनते समय, 40-45 दिन):** 20 किग्रा यूरिया + 15 किग्रा पोटाश।

**4. प्रमुख कीट एवं रोग प्रबंधन:**
* **तना छेदक कीट (Dead Heart / White Earhead):** 5 फेरोमोन ट्रैप प्रति एकड़ लगाएं। कार्तप हाइड्रोक्लोराइड 4G @ 7-8 किग्रा प्रति एकड़ डालें या क्लोरेंट्रानिलीप्रोल (कोराजन) @ 60 मिली प्रति एकड़ छिड़कें।
* **भूरा फुदका / बीपीएच (Brown Plant Hopper):** खेत से 2-3 दिन पानी निकाल दें; पाइमेट्रोज़िन 50% WDG @ 120 ग्राम प्रति एकड़ छिड़कें।
* **झुलसा / ब्लास्ट रोग (Blast):** ट्राइसाइक्लाजोल 75% WP @ 120 ग्राम प्रति एकड़ 200 लीटर पानी में मिलाकर छिड़कें।
* **शीथ ब्लाइट:** हेक्साकोनाजोल 5% SC @ 2 मिली प्रति लीटर पानी में छिड़कें।

**5. सिंचाई एवं कटाई:**
* वानस्पतिक वृद्धि तक 2-3 सेमी पानी बनाए रखें। कटाई से 10-12 दिन पहले खेत का पानी निकाल दें।
* जब 80-85% बालियां सुनहरी पीली हो जाएं, तब कटाई करें। अनुमानित उपज: 22-28 क्विंटल प्रति एकड़।

📞 *निःशुल्क कृषि सलाह हेतु किसान कॉल सेंटर: 1800-180-1551 पर संपर्क करें।*`
  },

  // 2. Maize / Corn
  {
    id: "maize",
    keywords: ["maize", "corn", "mekkejola", "jola", "makka", "bhutta", "ಮೆಕ್ಕೆಜೋಳ", "ಜೋಳ", "ಮಕ್ಕೆಜೋಳ", "मक्का", "भुट्टा"],
    en: `### 🌽 Complete Advisory for Maize (Corn) Cultivation

**1. Sowing & Varieties:**
* **Season:** Kharif (June–July) and Rabi (October–November).
* **Hybrids:** NK 6240, Pioneer P3396, DKC 9108, CP 818.
* **Seed Rate:** 7–8 kg/acre. Spacing: **60 cm × 20 cm**.

**2. Nutrient Management (per acre):**
* **Basal:** 50 kg DAP + 25 kg MOP + 10 kg Zinc Sulphate + 4–5 tonnes Farmyard Manure.
* **Top Dressing (Knee-high stage, 30 days):** 35 kg Urea.
* **Tasseling Stage (50–55 days):** 25 kg Urea.

**3. Fall Armyworm (FAW) & Pest Management:**
* **Fall Armyworm (*Spodoptera frugiperda*):** Spray Emamectin Benzoate 5% SG @ 0.4 g/liter or Chlorantraniliprole 18.5% SC @ 0.4 ml/liter directly into the plant whorls.
* **Common Smut (Fungal Galls on Cob):** Collect and burn infected galls before they rupture. Treat seed with Carbendazim @ 2 g/kg.

📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### 🌽 ಮೆಕ್ಕೆಜೋಳ (Maize) ಕೃಷಿಯ ಸಮಗ್ರ ಮಾರ್ಗದರ್ಶಿ

**1. ಬಿತ್ತನೆ ಮತ್ತು ತಳಿಗಳು:**
* **ಋತು:** ಮುಂಗಾರು (ಜೂನ್-ಜುಲೈ) ಮತ್ತು ಹಿಂಗಾರು (ಅಕ್ಟೋಬರ್-ನವೆಂಬರ್).
* **ಶಿಫಾರಸು ಮಾಡಿದ ಹೈಬ್ರಿಡ್ ತಳಿಗಳು:** ಎನ್.ಕೆ 6240, ಪಯೋನೀರ್ 3396, ಡಿಕಾಲ್ಬ್ 9108, ಸಿ.ಪಿ 818.
* **ಬೀಜ ಪ್ರಮಾಣ:** ಎಕರೆಗೆ 7-8 ಕೆಜಿ. ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ 60 ಸೆಂ.ಮೀ, ಗಿಡದಿಂದ ಗಿಡಕ್ಕೆ 20 ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ.

**2. ರಸಗೊಬ್ಬರ ನಿರ್ವಹಣೆ (ಪ್ರತಿ ಎಕರೆಗೆ):**
* **ಬುಡಗೊಬ್ಬರ (ಬಿತ್ತನೆ ವೇಳೆ):** 50 ಕೆಜಿ ಡಿಎಪಿ + 25 ಕೆಜಿ ಪೊಟ್ಯಾಶ್ + 10 ಕೆಜಿ ಜಿಂಕ್ ಸಲ್ಫೇಟ್.
* **ಮೊದಲ ಮೇಲುಗೊಬ್ಬರ (ಮಂಡಿಮಟ್ಟದ ಹಂತ, 30 ದಿನ):** 35 ಕೆಜಿ ಯೂರಿಯಾ.
* **ಎರಡನೇ ಮೇಲುಗೊಬ್ಬರ (ತೆನೆ/ಹೂವಾಡುವ ಹಂತ, 50 ದಿನ):** 25 ಕೆಜಿ ಯೂರಿಯಾ.

**3. ಕತ್ತರಿ ಹುಳು (Fall Armyworm) ಮತ್ತು ರೋಗ ನಿಯಂತ್ರಣ:**
* **ಕತ್ತರಿ ಹುಳು ಬಾಧೆ:** ಸುಳಿಯೊಳಗೆ ಬೀಳುವಂತೆ ಇಮಾಮೆಕ್ಟಿನ್ ಬೆಂಜೋಯೆಟ್ 5% SG (0.4 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಕೋರಾಜನ್ (0.4 ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.
* **ಕಾಡಿಗೆ ರೋಗ / ಗಡ್ಡೆ ರೋಗ (Common Smut):** ರೋಗಪೀಡಿತ ತೆನೆಗಳನ್ನು ಕಿತ್ತು ಸುಟ್ಟುಹಾಕಿ. ಬಿತ್ತನೆಗೆ ಮುನ್ನ ಕಾರ್ಬೆಂಡಾಜಿಮ್ 2 ಗ್ರಾಂ/ಕೆಜಿ ಬೀಜೋಪಚಾರ ಮಾಡಿ.

📞 *ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### 🌽 मक्का (Maize) की उन्नत वैज्ञानिक खेती

**1. बुवाई व उन्नत संकर किस्में:**
* **मौसम:** खरीफ (जून-जुलाई) और रबी (अक्टूबर-नवंबर)।
* **संकर किस्में:** एनके 6240, पायनियर 3396, डीकेसी 9108, सीपीडब्ल्यू 818।
* **बीज दर:** 7-8 किग्रा/एकड़। कतार से कतार **60 सेमी** और पौधे से पौधा **20 सेमी** रखें।

**2. खाद व उर्वरक (प्रति एकड़):**
* **बुवाई के समय:** 50 किग्रा डीएपी + 25 किग्रा पोटाश + 10 किग्रा जिंक सल्फेट।
* **घुटने की ऊंचाई पर (30 दिन):** 35 किग्रा यूरिया टॉप ड्रेसिंग करें।
* **नर मंजरी (Tasseling) निकलते समय:** 25 किग्रा यूरिया डालें।

**3. फॉल आर्मीवर्म (सैनिक कीट) व रोग नियंत्रण:**
* **फॉल आर्मीवर्म (Whorl borer):** पौधे की पोंगी में इमामेक्टिन बेंजोएट 5% SG @ 0.4 ग्राम/लीटर या क्लोरेंट्रानिलीप्रोल @ 0.4 मिली/लीटर का छिड़काव करें।
* **कंडुआ रोग (Smut):** ग्रसित भुट्टों को तोड़कर नष्ट करें; बीजोपचार कार्बेन्डाजिम 2 ग्राम/किग्रा से करें।

📞 *किसान हेल्पलाइन टोल फ्री: 1800-180-1551.*`
  },

  // 3. Wheat
  {
    id: "wheat",
    keywords: ["wheat", "godhi", "gehun", "gehu", "ಗೋಧಿ", "गेहूं", "गेहुँ"],
    en: `### 🌾 Wheat Cultivation & Crop Care Guide

**1. Sowing Time & Varieties:**
* **Best Window:** November 1–20 (timely sown); up to December 15 (late sown).
* **Top Varieties:** HD 2967, HD 3086, PBW 550, GW 322, Shriram 303.
* **Seed Rate:** 40 kg/acre (100 kg/ha). Spacing: 20 cm between rows.

**2. Nutrient & Irrigation Management:**
* **Fertilizer per acre:** 50 kg DAP + 25 kg MOP at sowing + 25 kg Urea in 2 splits.
* **Critical Irrigation:** First irrigation at Crown Root Initiation (CRI) stage (20–22 days after sowing) is mandatory! Subsequent irrigations at tillering, flowering, and grain filling.

**3. Disease Management:**
* **Yellow/Brown Rust:** Spray Propiconazole 25% EC @ 1 ml/liter or Tebuconazole @ 1 ml/liter.

📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### 🌾 ಗೋಧಿ (Wheat) ಬೆಳೆ ನಿರ್ವಹಣೆ ಮಾರ್ಗದರ್ಶಿ

**1. ಬಿತ್ತನೆ ಸಮಯ ಮತ್ತು ತಳಿಗಳು:**
* **ಸರಿಯಾದ ಸಮಯ:** ನವೆಂಬರ್ 1 ರಿಂದ 20.
* **ಉತ್ತಮ ತಳಿಗಳು:** ಎಚ್‌ಡಿ 2967, ಪಿಬಿಡಬ್ಲ್ಯೂ 550, ಜಿಡಬ್ಲ್ಯೂ 322, ಡಿಡಬ್ಲ್ಯೂಆರ್ 162.
* **ಬೀಜ ಪ್ರಮಾಣ:** ಎಕರೆಗೆ 40 ಕೆಜಿ. ಸಾಲುಗಳ ನಡುವಿನ ಅಂತರ 20 ಸೆಂ.ಮೀ.

**2. ನೀರು ಮತ್ತು ಗೊಬ್ಬರ ನಿರ್ವಹಣೆ:**
* **ಗೊಬ್ಬರ (ಎಕರೆಗೆ):** ಬಿತ್ತನೆ ವೇಳೆ 50 ಕೆಜಿ ಡಿಎಪಿ + 25 ಕೆಜಿ ಪೊಟ್ಯಾಶ್. 20 ದಿನ ಮತ್ತು 45 ದಿನಗಳಲ್ಲಿ ತಲಾ 25 ಕೆಜಿ ಯೂರಿಯಾ.
* **ಪ್ರಮುಖ ನೀರಾವರಿ:** ಬಿತ್ತಿದ 21 ದಿನಗಳಿಗೆ ಕಿರೀಟ ಬೇರು ಬಿಡುವ ಹಂತದಲ್ಲಿ (CRI Stage) ತಪ್ಪದೇ ಮೊದಲ ನೀರು ಕೊಡಬೇಕು.

**3. ರೋಗ ನಿಯಂತ್ರಣ:**
* **ತುಕ್ಕು ರೋಗ (Rust):** ಪ್ರೊಪಿಕೊನಾಜೋಲ್ 25% EC ಅನ್ನು ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 1 ಮಿ.ಲೀ ನಂತೆ ಸಿಂಪಡಿಸಿ.

📞 *ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### 🌾 गेहूं (Wheat) की उन्नत खेती और रोग प्रबंधन

**1. बुवाई का समय व उन्नत किस्में:**
* **समय:** 1 से 20 नवंबर (समय पर बुवाई)।
* **प्रमुख किस्में:** एचडी 2967, एचडी 3086, पीबीडब्ल्यू 550, जीडब्ल्यू 322, श्रीराम 303।
* **बीज दर:** 40 किग्रा/एकड़। कतार की दूरी 20-22 सेमी रखें।

**2. खाद एवं महत्वपूर्ण सिंचाई:**
* **प्रति एकड़:** 50 किग्रा डीएपी + 25 किग्रा पोटाश बुवाई के समय। 25 किग्रा यूरिया पहली व दूसरी सिंचाई पर।
* **पहली सिंचाई (CRI क्राउन रूट स्टेज):** बुवाई के 21 दिन बाद पहली सिंचाई अति आवश्यक है।

**3. रतुआ/गेरुआ (Rust) रोग:**
* प्रोपिकोनाजोल 25% EC (टिल्ट) @ 1 मिली/लीटर पानी में घोलकर छिड़कें।

📞 *टोल फ्री किसान कॉल सेंटर: 1800-180-1551.*`
  },

  // 4. Tomato
  {
    id: "tomato",
    keywords: ["tomato", "tamatar", "tometo", "ಟೊಮೆಟೊ", "ಟೊಮ್ಯಾಟೊ", "ಟೊಮಾಟೊ", "टमाटर"],
    en: `### 🍅 Scientific Tomato Cultivation & Pest Advisory

**1. Transplanting & Staking:**
* Transplant 25-day-old seedlings on raised beds with drip irrigation and silver-black plastic mulch.
* Provide bamboo/wire staking to prevent fruit rot and increase marketable yield.

**2. Key Pests & Disease Management:**
* **Early & Late Blight:** Concentric rings or dark water-soaked leaf spots. Spray Mancozeb 75% WP @ 2.5 g/L or Azoxystrobin + Difenoconazole @ 1 ml/L.
* **Leaf Curl Virus (Whitefly transmitted):** Install 20 yellow sticky traps/acre. Spray Acetamiprid 20% SP @ 0.3 g/L or Diafenthiuron @ 1 g/L.
* **Blossom End Rot (Black base on fruit):** Calcium deficiency. Spray Calcium Nitrate @ 5 g/L + Boron @ 1 g/L.

📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### 🍅 ಟೊಮೆಟೊ (Tomato) ಬೆಳೆ ರಕ್ಷಣೆ ಮತ್ತು ನಿರ್ವಹಣೆ

**1. ನಾಟಿ ಮತ್ತು ಪೋಷಣೆ:**
* ಏರುಮಡಿಗಳಲ್ಲಿ ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಮಲ್ಚಿಂಗ್ ಹಾಳೆ ಬಳಸಿ 25 ದಿನದ ಸಸಿಗಳನ್ನು ನಾಟಿ ಮಾಡಿ.
* ಗಿಡಗಳು ಬಾಗದಂತೆ ಬಿದಿರಿನ ಕಡ್ಡಿ/ತಂತಿಯ ಆಸರೆ (Staking) ನೀಡಿ.

**2. ಪ್ರಮುಖ ರೋಗ ಮತ್ತು ಕೀಟಗಳ ನಿರ್ವಹಣೆ:**
* **ಎಲೆ ಚುಕ್ಕೆ ಮತ್ತು ತಡ ಅಂಗಮಾರಿ ರೋಗ:** ಮ್ಯಾಂಕೋಜೆಬ್ (2.5 ಗ್ರಾಂ/ಲೀ) ಅಥವಾ ಕ್ಯಾಬ್ರಿಯೋಟಾಪ್ (2 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.
* **ಎಲೆ ಮುದುರು ರೋಗ (Whitefly ಜಿಗಿಹುಳುಗಳಿಂದ ಹರಡುವ ನಂಜುರೋಗ):** ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು (ಎಕರೆಗೆ 15-20) ಕಟ್ಟಿ. ಅಸಿಟಾಮಿಪ್ರಿಡ್ (0.3 ಗ್ರಾಂ/ಲೀ) ಸಿಂಪಡಿಸಿ.
* **ಹಣ್ಣಿನ ಬುಡ ಕೊಳೆತ (ಕ್ಯಾಲ್ಸಿಯಂ ಕೊರತೆ):** ಕ್ಯಾಲ್ಸಿಯಂ ನೈಟ್ರೇಟ್ 5 ಗ್ರಾಂ + ಬೋರಾನ್ 1 ಗ್ರಾಂ ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ ಬೆರೆಸಿ ಎಲೆಗಳ ಮೇಲೆ ಸಿಂಪಡಿಸಿ.

📞 *ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### 🍅 टमाटर (Tomato) की आधुनिक खेती व रोग नियंत्रण

**1. रोपाई एवं सहारा (Staking):**
* मेड़ों पर ड्रिप और मल्चिंग के साथ 25 दिन की पौध लगाएं। बांस-तार से सहारा दें।

**2. प्रमुख रोग एवं कीट नियंत्रण:**
* **अगेती व पछेती झुलसा (Blight):** मैंकोजेब @ 2.5 ग्राम/लीटर या एजोक्सीस्ट्रोबिन @ 1 मिली/लीटर का छिड़काव करें।
* **पर्ण कुंचन / लीफ कर्ल (सफेद मक्खी जनित):** पीले चिपचिपे कार्ड (15-20/एकड़) लगाएं। एसिटामिप्रिड @ 0.3 ग्राम/लीटर छिड़कें।
* **फल का निचला हिस्सा काला पड़ना (कैल्शियम कमी):** कैल्शियम नाइट्रेट 5 ग्राम + बोरॉन 1 ग्राम प्रति लीटर पानी का छिड़काव करें।

📞 *किसान हेल्पलाइन: 1800-180-1551.*`
  },

  // 5. Cotton
  {
    id: "cotton",
    keywords: ["cotton", "hatti", "kapas", "ಹತ್ತಿ", "ಕಪಾಸ್", "कपास", "कपास की खेती"],
    en: `### ☁️ Cotton Cultivation & Pink Bollworm Control

**1. Sowing & Fertilizer:**
* Spacing: 90 × 60 cm. Basal fertilizer: 50 kg DAP + 30 kg Potash + 10 kg Magnesium Sulphate.
* Apply Nitrogen in 3 splits at 30, 60, and 90 days after sowing.

**2. Pink Bollworm Management (*Pectinophora gossypiella*):**
* Install pink bollworm pheromone traps @ 5/acre for monitoring, 16/acre for mass trapping.
* At 60–90 days (flowering/boll stage), spray Profenofos 50% EC @ 2 ml/L or Chlorantraniliprole 18.5% SC @ 0.3 ml/L.
* Sucking pests: Spray Neem oil (10,000 ppm) @ 2 ml/L or Imidacloprid 17.8% SL @ 0.3 ml/L.

📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### ☁️ ಹತ್ತಿ (Cotton) ಬೆಳೆ ಮತ್ತು ಗುಲಾಬಿ ಕಾಯಿಕೊರೆಯುವ ಹುಳು ನಿರ್ವಹಣೆ

**1. ಬಿತ್ತನೆ ಮತ್ತು ಪೋಷಕಾಂಶ:**
* ಸಾಲಿನಿಂದ ಸಾಲಿಗೆ 90 ಸೆಂ.ಮೀ, ಗಿಡದಿಂದ ಗಿಡಕ್ಕೆ 60 ಸೆಂ.ಮೀ ಅಂತರವಿರಲಿ. ಬಿತ್ತನೆ ವೇಳೆ ಡಿಎಪಿ 50 ಕೆಜಿ + ಪೊಟ್ಯಾಶ್ 30 ಕೆಜಿ + ಮೆಗ್ನೀಷಿಯಂ ಸಲ್ಫೇಟ್ 10 ಕೆಜಿ ನೀಡಿ.

**2. ಗುಲಾಬಿ ಕಾಯಿಕೊರೆಯುವ ಹುಳು (Pink Bollworm) ನಿಯಂತ್ರಣ:**
* ಎಕರೆಗೆ 5 ರಿಂದ 8 ಮೋಹಕ ಬಲೆಗಳನ್ನು (Pheromone traps) ಕಡ್ಡಾಯವಾಗಿ ಅಳವಡಿಸಿ.
* ಹೂವಾಡುವ ಹಂತದಲ್ಲಿ ಪ್ರೊಫೆನೋಫಾಸ್ 50% EC (2 ಮಿ.ಲೀ/ಲೀ) ಅಥವಾ ಕೋರಾಜನ್ (0.3 ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.
* ರಸ ಹೀರುವ ಕೀಟಗಳಿಗೆ ಬೇವಿನ ಎಣ್ಣೆ (10,000 ppm) 2 ಮಿ.ಲೀ ಅಥವಾ ಇಮಿಡಾಕ್ಲೋಪ್ರಿಡ್ 0.3 ಮಿ.ಲೀ/ಲೀ ಸಿಂಪಡಿಸಿ.

📞 *ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### ☁️ कपास (Cotton) की खेती और गुलाबी सुंडी नियंत्रण

**1. बुवाई व खाद प्रबंधन:**
* कतार से कतार 90 सेमी, पौधे से पौधा 60 सेमी रखें। डीएपी 50 किग्रा + पोटाश 30 किग्रा बेसल में दें।

**2. गुलाबी सुंडी (Pink Bollworm) से बचाव:**
* खेत में 5 फेरोमोन ट्रैप प्रति एकड़ लगाएं।
* फूल व गूलर बनते समय प्रोफेनोफॉस 50% EC @ 2 मिली/लीटर या कोराजन @ 0.3 मिली/लीटर पानी का छिड़काव करें।
* रस चूसक कीटों के लिए नीम तेल (10,000 ppm) 2 मिली या इमिडाक्लोप्रिड 0.3 मिली/लीटर डालें।

📞 *किसान हेल्पलाइन: 1800-180-1551.*`
  },

  // 6. Fertilizers & Soil Health
  {
    id: "fertilizer",
    keywords: ["fertilizer", "urea", "dap", "potash", "manure", "compost", "soil", "gobbara", "khad", "rasagobbara", "ರಸಗೊಬ್ಬರ", "ಯೂರಿಯಾ", "ಗೊಬ್ಬರ", "ಮಣ್ಣು", "खाद", "उर्वरक", "यूरिया", "डीएपी", "मिट्टी"],
    en: `### 🧪 Balanced Fertilizer & Soil Health Advisory

**1. Primary Nutrients (NPK):**
* **Nitrogen (Urea - 46% N):** Promotes green vegetative growth and tillering. Always apply in 2–3 split doses to prevent leaching.
* **Phosphorus (DAP - 18:46:0 / SSP - 16% P):** Essential for vigorous root development. Apply 100% as basal dose at sowing/planting.
* **Potassium (MOP - 60% K₂O):** Builds disease resistance, drought tolerance, and improves grain/fruit weight and shine.

**2. Organic & Micronutrient Management:**
* Apply 5–10 tons of well-decomposed Farmyard Manure (FYM) or 2 tons Vermicompost per acre annually.
* **Zinc & Micronutrients:** Apply Zinc Sulphate (ZnSO₄) @ 10–15 kg/acre once a year. Do not mix Zinc Sulphate directly with DAP in the same bag.
* Get your **Soil Health Card** tested every 2 years at your local RSK/KVK.

📞 *Kisan Call Centre: 1800-180-1551.*`,

    kn: `### 🧪 ಸಮತೋಲಿತ ರಸಗೊಬ್ಬರ ಮತ್ತು ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಸಲಹೆಗಳು

**1. ಮುಖ್ಯ ಪೋಷಕಾಂಶಗಳು (NPK):**
* **ಸಾರಜನಕ (ಯೂರಿಯಾ - 46% N):** ಗಿಡದ ಹುಲುಸಾದ ಬೆಳವಣಿಗೆಗೆ ಬೇಕು. ಒಮ್ಮೆಲೆ ಹಾಕದೆ 2-3 ಕಂತುಗಳಲ್ಲಿ ಮಣ್ಣಿಗೆ ಸೇರಿಸಿ.
* **ರಂಜಕ (ಡಿಎಪಿ / ಸಿಂಗಲ್ ಸೂಪರ್ ಫಾಸ್ಫೇಟ್ - SSP):** ಗಿಡದ ಬೇರುಗಳ ಆಳವಾದ ಬೆಳವಣಿಗೆಗೆ ಅಗತ್ಯ. ಇದನ್ನು ಬಿತ್ತನೆ ಅಥವಾ ನಾಟಿಯ ಸಮಯದಲ್ಲೇ ಸಂಪೂರ್ಣವಾಗಿ ಕೊಡಬೇಕು.
* **ಪೊಟ್ಯಾಶ್ (MOP - 60% K):** ರೋಗ ನಿರೋಧಕ ಶಕ್ತಿ, ಕಾಳು/ಹಣ್ಣಿನ ತೂಕ ಮತ್ತು ಹೊಳಪಿಗೆ ಅತ್ಯಗತ್ಯ.

**2. ಸಾವಯವ ಮತ್ತು ಲಘು ಪೋಷಕಾಂಶಗಳು:**
* ಎಕರೆಗೆ ಕನಿಷ್ಠ 4-5 ಟನ್ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಅಥವಾ 2 ಟನ್ ಎರೆಹುಳು ಗೊಬ್ಬರ ಬಳಸಿ.
* **ಜಿಂಕ್ ಪೋಷಕಾಂಶ:** ಎಕರೆಗೆ 10 ಕೆಜಿ ಜಿಂಕ್ ಸಲ್ಫೇಟ್ ಹಾಕಿ (ಡಿಎಪಿ ಜೊತೆ ನೇರವಾಗಿ ಬೆರೆಸಬೇಡಿ).
* ಪ್ರತಿ 2 ವರ್ಷಕ್ಕೊಮ್ಮೆ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮಾಡಿಸಿ "ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್" (Soil Health Card) ಪಡೆಯಿರಿ.

📞 *ಕಿಸಾನ್ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### 🧪 संतुलित उर्वरक और मिट्टी स्वास्थ्य प्रबंधन

**1. मुख्य पोषक तत्व (NPK):**
* **नाइट्रोजन (यूरिया - 46% N):** पौधों की बढ़वार और कल्ले फूटने के लिए। इसे 2-3 बार में बांटकर दें।
* **फास्फोरस (डीएपी / एसएसपी):** मजबूत जड़ों के विकास के लिए। 100% मात्रा बुवाई के समय ही दें।
* **पोटाश (MOP - 60% K):** दाने के भराव, चमक और रोग प्रतिरोधक क्षमता बढ़ाने हेतु।

**2. जैविक खाद व सूक्ष्म पोषक तत्व:**
* प्रति एकड़ 4-5 ट्रॉली गोबर की सड़ी खाद या 2 टन केंचुआ खाद (वर्मीकम्पोस्ट) अवश्य डालें।
* **जिंक:** 10 किग्रा जिंक सल्फेट प्रति एकड़ डालें (इसे डीएपी के साथ मिलाकर न डालें)।
* हर 2 साल में नजदीकी कृषि विज्ञान केंद्र से मिट्टी की जांच कराएं।

📞 *किसान कॉल सेंटर: 1800-180-1551.*`
  },

  // 7. Government Schemes
  {
    id: "schemes",
    keywords: ["scheme", "pm kisan", "pmfby", "kcc", "subsidy", "yojane", "yojana", "bima", "ಯೋಜನೆ", "ಪಿಎಂ ಕಿಸಾನ್", "ಸಬ್ಸಿಡಿ", "ವಿಮೆ", "योजना", "पीएम किसान", "सब्सिडी", "बीमा"],
    en: `### 🏛️ Key Government Schemes for Farmers

**1. PM-KISAN (Pradhan Mantri Kisan Samman Nidhi):**
* Income support of **₹6,000 per year** deposited directly into farmers' bank accounts in three 4-monthly installments of ₹2,000 each.
* Check beneficiary status on pmkisan.gov.in using Aadhaar or Mobile Number.

**2. PMFBY (Pradhan Mantri Fasal Bima Yojana):**
* Comprehensive crop insurance covering drought, flood, pests, and unseasonal rainfall.
* Nominal farmer premium: **2% for Kharif crops, 1.5% for Rabi crops, and 5% for horticultural/commercial crops**.

**3. Kisan Credit Card (KCC):**
* Subsidized crop loan credit up to ₹3 Lakhs at an effective annual interest rate of **4%** (with prompt repayment incentive).

**4. Karnataka State Schemes (Raitha Siri & Krishi Bhagya):**
* Millet cultivation incentive of ₹10,000/ha under Raitha Siri. Farm pond and polyhouse subsidies under Krishi Bhagya.

📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### 🏛️ ರೈತರಿಗಾಗಿ ಪ್ರಮುಖ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು

**1. ಪಿಎಂ-ಕಿಸಾನ್ (PM-KISAN):**
* ಅರ್ಹ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ **₹6,000** ಆರ್ಥಿಕ ನೆರವು. ಪ್ರತಿ 4 ತಿಂಗಳಿಗೊಮ್ಮೆ ₹2,000 ರಂತೆ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮಾ.

**2. ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (PMFBY):**
* ಬರ, ಅತಿವೃಷ್ಟಿ, ಕೀಟಬಾಧೆ ಇತ್ಯಾದಿ ನೈಸರ್ಗಿಕ ವಿಕೋಪಗಳಿಂದ ಬೆಳೆ ನಷ್ಟವಾದರೆ ವಿಮಾ ಪರಿಹಾರ.
* ರೈತರು ಪಾವತಿಸಬೇಕಾದ ಕಂತು: ಮುಂಗಾರು ಬೆಳೆಗೆ 2%, ಹಿಂಗಾರು ಬೆಳೆಗೆ 1.5%, ತೋಟಗಾರಿಕಾ ಬೆಳೆಗೆ 5%.

**3. ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC):**
* ಕಡಿಮೆ ಬಡ್ಡಿದರದಲ್ಲಿ (ಶೇ. 4% ಬಡ್ಡಿ) ₹3 ಲಕ್ಷದವರೆಗೆ ಕೃಷಿ ಸಾಲ ಸೌಲಭ್ಯ.

**4. ರಾಜ್ಯ ಯೋಜನೆಗಳು (ರೈತ ಸಿರಿ ಮತ್ತು ಕೃಷಿ ಭಾಗ್ಯ):**
* ಸಿರಿಧಾನ್ಯ ಬೆಳೆಯುವ ರೈತರಿಗೆ ಹೆಕ್ಟೇರಿಗೆ ₹10,000 ಪ್ರೋತ್ಸಾಹ ಧನ. ಕೃಷಿ ಹೊಂಡ, ಡೀಸೆಲ್ ಪಂಪ್‌ಸೆಟ್ ಮತ್ತು ಪಾಲಿಹೌಸ್‌ಗೆ ಸಬ್ಸಿಡಿ.

📞 *ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗೆ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್: 1800-180-1551.*`,

    hi: `### 🏛️ किसानों के लिए प्रमुख लाभकारी सरकारी योजनाएं

**1. पीएम किसान सम्मान निधि (PM-KISAN):**
* किसानों को प्रति वर्ष **₹6,000** की आर्थिक सहायता (₹2,000 की तीन समान किस्तों में) सीधे बैंक खाते में।

**2. प्रधानमंत्री फसल बीमा योजना (PMFBY):**
* सूखा, बाढ़, बेमौसम बारिश व कीट रोगों से फसल नुकसान होने पर सुरक्षा कवच।
* प्रीमियम: खरीफ 2%, रबी 1.5%, बागवानी/व्यावसायिक फसल 5%।

**3. किसान क्रेडिट कार्ड (KCC):**
* समय पर चुकाने पर मात्र **4% ब्याज दर** पर ₹3 लाख तक का कृषि ऋण।

**4. सॉयल हेल्थ कार्ड (मृदा स्वास्थ्य कार्ड):**
* खेत की मिट्टी में 12 पोषक तत्वों की जांच कर खाद की सही मात्रा की सिफारिश।

📞 *टोल-फ्री किसान कॉल सेंटर: 1800-180-1551.*`
  },

  // 8. General Greetings / Identity
  {
    id: "greetings",
    keywords: ["hi", "hello", "namaste", "namaskara", "who are you", "help", "raita mitra", "ನಮಸ್ಕಾರ", "ಹಲೋ", "ಯಾರು ನೀವು", "नमस्ते", "हेलो", "आप कौन हैं"],
    en: `### 🙏 Greetings! I am Raita Mitra, your AI Farming Assistant

I am here to help you 24/7 with expert agricultural advisory:
* 🌾 **Crops & Cultivation:** Paddy, Maize, Wheat, Cotton, Sugarcane, Tomato, Chilli, and Pulses
* 🐛 **Pest & Disease Control:** Safe organic bio-remedies and IPM chemical treatments
* 🧪 **Fertilizer & Soil Health:** Balanced NPK doses, Urea, DAP, Micronutrients, and Vermicompost
* 🏛️ **Government Schemes:** PM-KISAN, Crop Insurance (PMFBY), Kisan Credit Card (KCC)
* 📈 **Mandi Prices:** APMC market rates and Minimum Support Prices (MSP)

*How can I help your farm today? Speak or type your crop question!*
📞 *Kisan Call Centre Toll-Free: 1800-180-1551.*`,

    kn: `### 🙏 ನಮಸ್ಕಾರ! ನಾನು "ರೈತ ಮಿತ್ರ" ಕೃಷಿ AI ಸಹಾಯಕ

ನಿಮ್ಮ ಕೃಷಿ ಕೆಲಸಗಳಿಗೆ ಸಹಾಯ ಮಾಡಲು ನಾನು ಸದಾ ಸಿದ್ಧ:
* 🌾 **ಬೆಳೆಗಳು:** ಭತ್ತ, ಮೆಕ್ಕೆಜೋಳ, ಗೋಧಿ, ಹತ್ತಿ, ಕಬ್ಬು, ತರಕಾರಿ ಮತ್ತು ದ್ವಿದಳ ಧಾನ್ಯಗಳ ಸಮಗ್ರ ಕೃಷಿ ಮಾಹಿತಿ
* 🐛 **ಕೀಟ ಮತ್ತು ರೋಗ ನಿಯಂತ್ರಣ:** ರೋಗ ಲಕ್ಷಣಗಳ ಗುರುತಿಸುವಿಕೆ, ಬೇವಿನ ಎಣ್ಣೆ ಹಾಗೂ ಶಿಫಾರಸು ಮಾಡಿದ ಔಷಧಿಗಳು
* 🧪 **ರಸಗೊಬ್ಬರ ಮತ್ತು ಮಣ್ಣು:** ಯೂರಿಯಾ, ಡಿಎಪಿ, ಪೊಟ್ಯಾಶ್, ಎರೆಹುಳು ಗೊಬ್ಬರ ಮತ್ತು ಲಘು ಪೋಷಕಾಂಶಗಳ ಸಮರ್ಪಕ ಬಳಕೆ
* 🏛️ **ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು:** ಪಿಎಂ-ಕಿಸಾನ್, ಬೆಳೆ ವಿಮೆ (ಫಸಲ್ ಬಿಮಾ), ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಮಾಹಿತಿ
* 📈 **ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ:** ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳು

*ನಿಮ್ಮ ಹೊಲದ ಬೆಳೆ ಅಥವಾ ಸಮಸ್ಯೆಯ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ ಕೇಳಿ!*
📞 *ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಉಚಿತ ಸಹಾಯವಾಣಿ: 1800-180-1551.*`,

    hi: `### 🙏 नमस्ते! मैं "रैथा मित्र" (Raita Mitra) AI किसान मित्र हूँ

मैं आपकी खेती-किसानी से जुड़े हर सवाल का जवाब देने के लिए तैयार हूँ:
* 🌾 **फसल प्रबंधन:** धान, मक्का, गेहूं, कपास, गन्ना, टमाटर, मिर्च व दलहनी फसलों की वैज्ञानिक खेती
* 🐛 **कीट व रोग नियंत्रण:** रोगों के लक्षण, जैविक उपाय व अनुशंसित कीटनाशक
* 🧪 **खाद व उर्वरक:** यूरिया, डीएपी, पोटाश, वर्मीकम्पोस्ट व सूक्ष्म पोषक तत्वों का सही उपयोग
* 🏛️ **सरकारी योजनाएं:** पीएम किसान, फसल बीमा योजना, किसान क्रेडिट कार्ड (KCC)
* 📈 **मंडी भाव:** नजदीकी मंडियों के ताजा बाजार भाव व एमएसपी (MSP)

*अपनी फसल या खेती से जुड़ा कोई भी प्रश्न पूछें!*
📞 *टोल-फ्री किसान कॉल सेंटर: 1800-180-1551.*`
  }
];

/**
 * Searches the offline agricultural knowledgebase and returns structured, actionable advisory
 */
export function getOfflineFarmerAdvisory(
  query: string,
  language: "en" | "hi" | "kn" = "en"
): string {
  const normalizedQuery = (query || "").toLowerCase().trim();

  // 1. Try finding an exact or partial match across topic keywords
  for (const topic of ADVISORY_TOPICS) {
    for (const kw of topic.keywords) {
      if (normalizedQuery.includes(kw.toLowerCase())) {
        return topic[language] || topic.en;
      }
    }
  }

  // 2. Default comprehensive agricultural fallback
  if (language === "kn") {
    return `### 🌱 ರೈತ ಮಿತ್ರ ಕೃಷಿ ಸಲಹೆಗಾರ

ನಿಮ್ಮ ಪ್ರಶ್ನೆ: **"${query}"**

**ಕೃಷಿ ಸಲಹೆಗಳು:**
* **ಬೆಳೆ ರಕ್ಷಣೆ:** ಕೀಟ ಅಥವಾ ರೋಗದ ಆರಂಭಿಕ ಹಂತದಲ್ಲೇ ಬೇವಿನ ಎಣ್ಣೆ (10,000 ppm @ 2 ಮಿ.ಲೀ/ಲೀ) ಸಿಂಪಡಿಸಿ.
* **ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ:** ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿಯ ಆಧಾರದ ಮೇಲೆ ಸಮತೋಲಿತ NPK ರಸಗೊಬ್ಬರ ಹಾಗೂ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ನೀಡಿ.
* **ನೀರಾವರಿ:** ಬೆಳೆಯ ಪ್ರಮುಖ ಹಂತಗಳಲ್ಲಿ ತೇವಾಂಶ ಕಾಪಾಡಿಕೊಳ್ಳಿ ಮತ್ತು ಹನಿ ನೀರಾವರಿ ಪದ್ಧತಿ ಅಳವಡಿಸಿಕೊಳ್ಳಿ.
* **ತಜ್ಞರ ಸಂಪರ್ಕ:** ಗಂಭೀರ ಬೆಳೆ ರೋಗಗಳಿಗೆ ನಿಮ್ಮ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK) ಅಥವಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರದ (KVK) ವಿಜ್ಞಾನಿಗಳನ್ನು ಭೇಟಿ ಮಾಡಿ.

📞 **ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ ಉಚಿತ ಸಹಾಯವಾಣಿ:** **1800-180-1551** (ಬೆಳಿಗ್ಗೆ 6 ರಿಂದ ರಾತ್ರಿ 10 ರವರೆಗೆ)`;
  }

  if (language === "hi") {
    return `### 🌱 रैथा मित्र किसान सलाहकार

आपका प्रश्न: **"${query}"**

**महत्वपूर्ण कृषि सुझाव:**
* **फसल सुरक्षा:** कीट या बीमारी के शुरुआती लक्षणों पर 10,000 ppm नीम तेल @ 2 मिली/लीटर का छिड़काव करें।
* **उर्वरक प्रबंधन:** मिट्टी जांच के आधार पर संतुलित नाइट्रोजन, फास्फोरस, पोटाश व गोबर की खाद का प्रयोग करें।
* **सिंचाई:** फसल की क्रांतिक अवस्थाओं पर उचित नमी बनाए रखें; ड्रिप या स्प्रिंकलर सिंचाई अपनाएं।
* **विशेषज्ञ सलाह:** गंभीर कीट या रोग के समाधान हेतु अपने नजदीकी कृषि विज्ञान केंद्र (KVK) के विशेषज्ञ से सलाह लें।

📞 **टोल-फ्री किसान कॉल सेंटर:** **1800-180-1551** (सुबह 6:00 से रात 10:00 तक)`;
  }

  return `### 🌱 Raita Mitra Agricultural Advisory

Your query: **"${query}"**

**Key Recommendations:**
* **Crop Protection:** At the first sign of pests or foliage symptoms, apply organic Neem oil (10,000 ppm @ 2 ml/L) or consult your local agricultural officer.
* **Nutrient Management:** Follow balanced NPK fertilizer application based on your Soil Health Card, combined with 4–5 tonnes of organic farmyard manure per acre.
* **Irrigation:** Maintain optimum soil moisture during critical vegetative, flowering, and grain/fruit filling stages.
* **Expert Support:** For severe field infestations, visit your nearest Krishi Vigyan Kendra (KVK) or Agriculture Extension Office.

📞 **Kisan Call Centre Toll-Free:** **1800-180-1551** (6:00 AM to 10:00 PM daily)`;
}
