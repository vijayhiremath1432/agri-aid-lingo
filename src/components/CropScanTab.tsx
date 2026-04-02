import { useState, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Camera, Upload, Loader2, Leaf, Bug, FlaskConical } from "lucide-react";

const CropScanTab = () => {
  const { t } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setResult(null);
      simulateAnalysis();
    };
    reader.readAsDataURL(file);
  };

  const simulateAnalysis = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setResult("analysis_ready");
    }, 3000);
  };

  return (
    <div className="px-4 pt-6 pb-24">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🔍 {t("cropScan")}</h1>
      <p className="text-muted-foreground mb-6">{t("uploadDescription")}</p>

      {!image ? (
        <div className="space-y-4">
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full bg-card border-2 border-dashed border-primary/30 rounded-2xl p-10 flex flex-col items-center gap-4 hover:border-primary/60 transition-all active:scale-[0.98]"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <span className="font-semibold text-foreground">{t("chooseFile")}</span>
            <span className="text-sm text-muted-foreground">JPG, PNG — max 10MB</span>
          </button>

          <button
            onClick={() => {
              const input = fileRef.current;
              if (input) {
                input.setAttribute("capture", "environment");
                input.click();
                input.removeAttribute("capture");
              }
            }}
            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
          >
            <Camera className="w-5 h-5" />
            {t("takePhoto")}
          </button>

          <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-border">
            <img src={image} alt="Uploaded crop" className="w-full h-64 object-cover" />
          </div>

          {analyzing ? (
            <div className="bg-card rounded-2xl p-6 flex items-center gap-4 shadow-[var(--card-shadow)]">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
              <span className="font-semibold text-foreground">{t("analyzing")}</span>
            </div>
          ) : result ? (
            <div className="space-y-3">
              <div className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
                <div className="flex items-center gap-3 mb-3">
                  <Leaf className="w-5 h-5 text-success" />
                  <span className="font-heading font-bold text-foreground">{t("cropAnalysis")}</span>
                </div>
                <p className="text-muted-foreground text-sm">Rice (Oryza sativa) — healthy growth stage detected. Paddy appears to be in the tillering phase.</p>
              </div>
              <div className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
                <div className="flex items-center gap-3 mb-3">
                  <FlaskConical className="w-5 h-5 text-secondary" />
                  <span className="font-heading font-bold text-foreground">{t("soilHealth")}</span>
                </div>
                <p className="text-muted-foreground text-sm">Soil appears clay-loam type. Recommended: NPK fertilizer (20-20-20) for balanced nutrition.</p>
              </div>
              <div className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
                <div className="flex items-center gap-3 mb-3">
                  <Bug className="w-5 h-5 text-accent" />
                  <span className="font-heading font-bold text-foreground">{t("diseaseDetection")}</span>
                </div>
                <p className="text-muted-foreground text-sm">No disease detected. Preventive measure: Apply neem oil spray every 15 days.</p>
              </div>
            </div>
          ) : null}

          <button
            onClick={() => { setImage(null); setResult(null); }}
            className="w-full py-3 rounded-xl border border-border bg-card font-semibold text-foreground active:scale-[0.98] transition-transform"
          >
            ← {t("back")}
          </button>
        </div>
      )}
    </div>
  );
};

export default CropScanTab;
