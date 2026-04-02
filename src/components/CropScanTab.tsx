import { useState, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Upload, Loader2, Leaf } from "lucide-react";
import ReactMarkdown from "react-markdown";

const CropScanTab = () => {
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setImage(base64);
      setResult(null);
      setError(null);
      setAnalyzing(true);

      try {
        const { data, error: fnError } = await supabase.functions.invoke("crop-analyze", {
          body: { imageBase64: base64, language },
        });

        if (fnError) throw fnError;
        if (data?.error) throw new Error(data.error);

        setResult(data.analysis);
      } catch (err: any) {
        console.error("Analysis error:", err);
        setError(err.message || "Failed to analyze image. Please try again.");
      } finally {
        setAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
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
          ) : error ? (
            <div className="bg-destructive/10 rounded-2xl p-5 border border-destructive/20">
              <p className="text-destructive font-semibold">{error}</p>
            </div>
          ) : result ? (
            <div className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
              <div className="flex items-center gap-3 mb-3">
                <Leaf className="w-5 h-5 text-success" />
                <span className="font-heading font-bold text-foreground">AI {t("cropAnalysis")}</span>
              </div>
              <div className="prose prose-sm max-w-none text-foreground [&_strong]:text-foreground [&_li]:text-muted-foreground [&_p]:text-muted-foreground">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </div>
          ) : null}

          <button
            onClick={() => { setImage(null); setResult(null); setError(null); }}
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
