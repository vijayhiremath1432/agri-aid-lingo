import { useLanguage } from "@/contexts/LanguageContext";
import { ShieldCheck, MapPin, Camera, Mic, MessageSquare, X, Lock, ExternalLink } from "lucide-react";

interface PrivacyDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyDialog = ({ isOpen, onClose }: PrivacyDialogProps) => {
  const { language, t } = useLanguage();

  if (!isOpen) return null;

  const content = {
    en: {
      title: "Privacy & Data Protection",
      subtitle: "Transparent, farmer-first data protection policy",
      intro: "Raita Mitra is committed to preserving your privacy. As an agricultural advisory tool designed for Indian farmers, your data remains under your control.",
      items: [
        {
          icon: MapPin,
          title: "Location Data",
          desc: "Used solely to fetch real-time agricultural weather and locate the nearest APMC mandi. Location is never tracked continuously or in the background. If permission is denied, a regional hub fallback is used with zero loss of core functionality.",
        },
        {
          icon: Camera,
          title: "Crop Photos & Camera",
          desc: "Photos taken or uploaded for crop disease analysis are processed in-memory for plant symptom recognition. We do not perform facial recognition, and photos are never sold or shared with commercial advertisers.",
        },
        {
          icon: Mic,
          title: "Voice Recordings & Microphone",
          desc: "Microphone access is active only while you hold or tap the voice assistant button. Spoken Kannada, Hindi, or English is transcribed into text and immediately discarded. Full text-typing alternatives are provided if you prefer not to use voice.",
        },
        {
          icon: MessageSquare,
          title: "Chat Inquiries & History",
          desc: "Conversations with the AI farming advisor are processed ephemerally during your active session. Transcripts are not monetized or stored in unauthenticated public databases.",
        },
        {
          icon: Lock,
          title: "Permissions Management",
          desc: "All device permissions (Camera, Microphone, Location) are optional. You can grant or revoke them at any time in Android App Settings > Apps > Raita Mitra > Permissions.",
        },
      ],
      helplineNote: "Official National Helpline: If you ever suspect fraudulent advice or need government verification, contact Kisan Call Centre directly at 1800-180-1551 (toll-free).",
      closeBtn: "Understood & Close",
    },
    hi: {
      title: "गोपनीयता और डेटा सुरक्षा",
      subtitle: "पारदर्शी और किसान-हितैषी डेटा नीति",
      intro: "रैथा मित्र आपकी गोपनीयता की रक्षा के लिए पूरी तरह प्रतिबद्ध है। एक कृषि सलाहकार ऐप के रूप में, आपका डेटा हमेशा आपके नियंत्रण में रहता है।",
      items: [
        {
          icon: MapPin,
          title: "स्थान डेटा (Location)",
          desc: "केवल वास्तविक समय मौसम और निकटतम APMC मंडी खोजने के लिए उपयोग किया जाता है। बैकग्राउंड में कभी ट्रैक नहीं किया जाता। यदि अनुमति अस्वीकृत है, तो भी ऐप सामान्य रूप से कार्य करता है।",
        },
        {
          icon: Camera,
          title: "फसल तस्वीरें व कैमरा (Camera)",
          desc: "फसल रोग विश्लेषण के लिए ली गई तस्वीरें केवल पौधों के लक्षणों की पहचान हेतु संसाधित की जाती हैं। तस्वीरें कभी किसी विज्ञापनदाता को नहीं बेची जातीं।",
        },
        {
          icon: Mic,
          title: "आवाज रिकॉर्डिंग व माइक्रोफ़ोन (Microphone)",
          desc: "माइक्रोफ़ोन केवल तभी सक्रिय होता है जब आप वॉइस बटन दबाते हैं। बोली गई कन्नड़, हिंदी या अंग्रेजी को टेक्स्ट में बदलकर ऑडियो तुरंत हटा दिया जाता है। टाइपिंग का पूर्ण विकल्प भी उपलब्ध है।",
        },
        {
          icon: MessageSquare,
          title: "चैट संदेश व परामर्श",
          desc: "AI कृषि सलाहकार के साथ आपकी बातचीत केवल वर्तमान सत्र के दौरान उपयोग की जाती है। डेटा किसी सार्वजनिक डेटाबेस में संग्रहीत नहीं किया जाता।",
        },
        {
          icon: Lock,
          title: "अनुमति प्रबंधन (Permissions)",
          desc: "सभी अनुमतियाँ (कैमरा, माइक, स्थान) वैकल्पिक हैं। आप एंड्रॉइड सेटिंग्स > ऐप्स > Raita Mitra > Permissions में जाकर कभी भी इन्हें बदल सकते हैं।",
        },
      ],
      helplineNote: "राष्ट्रीय किसान हेल्पलाइन: किसी भी सरकारी पुष्टि के लिए टोल-फ्री 1800-180-1551 पर कॉल करें।",
      closeBtn: "समझ गया, बंद करें",
    },
    kn: {
      title: "ಗೌಪ್ಯತೆ ಮತ್ತು ಡೇಟಾ ಸಂರಕ್ಷಣೆ",
      subtitle: "ರೈತರ ಹಿತಾಸಕ್ತಿಯ ಪಾರದರ್ಶಕ ಡೇಟಾ ನೀತಿ",
      intro: "ರೈತ ಮಿತ್ರ ನಿಮ್ಮ ಗೌಪ್ಯತೆಯನ್ನು ರಕ್ಷಿಸಲು ಬದ್ಧವಾಗಿದೆ. ಕೃಷಿ ಸಲಹಾ ಸಾಧನವಾಗಿ, ನಿಮ್ಮ ಡೇಟಾ ಸಂಪೂರ್ಣವಾಗಿ ನಿಮ್ಮ ನಿಯಂತ್ರಣದಲ್ಲಿದೆ.",
      items: [
        {
          icon: MapPin,
          title: "ಸ್ಥಳದ ವಿವರಗಳು (Location)",
          desc: "ನಿಜವಾದ ಹವಾಮಾನ ಮತ್ತು ಹತ್ತಿರದ APMC ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ಹಿನ್ನೆಲೆಯಲ್ಲಿ (Background) ಎಂದಿಗೂ ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗುವುದಿಲ್ಲ. ಅನುಮತಿ ನಿರಾಕರಿಸಿದರೂ ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನದೊಂದಿಗೆ ಅಪ್ಲಿಕೇಶನ್ ಸಂಪೂರ್ಣವಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ.",
        },
        {
          icon: Camera,
          title: "ಬೆಳೆ ಫೋಟೋಗಳು ಮತ್ತು ಕ್ಯಾಮೆರಾ (Camera)",
          desc: "ರೋಗ ಪತ್ತೆಗಾಗಿ ತೆಗೆದ ಫೋಟೋಗಳನ್ನು ಸಸ್ಯದ ರೋಗಲಕ್ಷಣಗಳನ್ನು ಗುರುತಿಸಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ. ಈ ಫೋಟೋಗಳನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳುವುದಿಲ್ಲ ಅಥವಾ ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ.",
        },
        {
          icon: Mic,
          title: "ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಮತ್ತು ಮೈಕ್ರೊಫೋನ್ (Microphone)",
          desc: "ನೀವು ಧ್ವನಿ ಬಟನ್ ಒತ್ತಿದಾಗ ಮಾತ್ರ ಮೈಕ್ರೊಫೋನ್ ಸಕ್ರಿಯವಾಗಿರುತ್ತದೆ. ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್ ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಿದ ನಂತರ ಆಡಿಯೊವನ್ನು ತಕ್ಷಣವೇ ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ. ಟೈಪಿಂಗ್ ಪರ್ಯಾಯವೂ ಲಭ್ಯವಿದೆ.",
        },
        {
          icon: MessageSquare,
          title: "ಸಂವಾದ ಮತ್ತು ಚಾಟ್ ಸಂದೇಶಗಳು",
          desc: "AI ಕೃಷಿ ಸಲಹೆಗಾರರೊಂದಿಗಿನ ಮಾತುಕತೆಗಳನ್ನು ಸಕ್ರಿಯ ಅವಧಿಯಲ್ಲಿ ಮಾತ್ರ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ. ಯಾವುದೇ ಸಾರ್ವಜನಿಕ ಡಾಟಾಬೇಸ್‌ನಲ್ಲಿ ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
        },
        {
          icon: Lock,
          title: "ಅನುಮತಿಗಳ ನಿರ್ವಹಣೆ (Permissions)",
          desc: "ಕ್ಯಾಮೆರಾ, ಮೈಕ್ ಮತ್ತು ಸ್ಥಳ ಅನುಮತಿಗಳು ಐಚ್ಛಿಕವಾಗಿವೆ. ನೀವು ಆಂಡ್ರಾಯ್ಡ್ ಸೆಟ್ಟಿಂಗ್ಸ್ > Apps > Raita Mitra > Permissions ನಲ್ಲಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಾಯಿಸಬಹುದು.",
        },
      ],
      helplineNote: "ಅಧಿಕೃತ ರಾಷ್ಟ್ರೀಯ ಸಹಾಯವಾಣಿ: ಯಾವುದೇ ಸರ್ಕಾರಿ ಪರಿಶೀಲನೆಗೆ ಕಿಸಾನ್ ಕಾಲ್ ಸೆಂಟರ್ 1800-180-1551 (ಉಚಿತ) ಗೆ ಸಂಪರ್ಕಿಸಿ.",
      closeBtn: "ಅರ್ಥವಾಯಿತು, ಮುಚ್ಚಿ",
    },
  }[language] || {
    title: "Privacy & Data Protection",
    subtitle: "Farmer-first data policy",
    intro: "Your data is kept safe and under your control.",
    items: [],
    helplineNote: "Kisan Call Centre: 1800-180-1551",
    closeBtn: "Close",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-card w-full max-w-lg max-h-[85vh] rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 xs:p-5 border-b border-border flex items-center justify-between bg-primary/5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-foreground text-base leading-tight">
                {content.title}
              </h2>
              <p className="text-[11px] text-muted-foreground">{content.subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors min-h-[32px] min-w-[32px]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 xs:p-5 overflow-y-auto space-y-4 text-sm leading-relaxed">
          <p className="text-muted-foreground text-xs">{content.intro}</p>

          <div className="space-y-3">
            {content.items.map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="p-3.5 rounded-2xl bg-muted/40 border border-border/70 flex gap-3 items-start">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary flex-shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-foreground mb-1">{item.title}</h3>
                    <p className="text-[11px] text-muted-foreground leading-normal">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-accent/10 border border-accent/25 text-xs text-foreground">
            <p className="font-medium text-[11px]">{content.helplineNote}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-card flex items-center justify-end">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity min-h-[48px] touch-target"
          >
            {content.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyDialog;
