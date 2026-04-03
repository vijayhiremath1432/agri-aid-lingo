import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Camera, Upload, Loader2, Leaf, X, SwitchCamera } from "lucide-react";
import ReactMarkdown from "react-markdown";

const CropScanTab = () => {
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setShowCamera(false);
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startCamera = async () => {
    try {
      // Try rear camera first, fall back to any camera
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      streamRef.current = stream;
      setShowCamera(true);

      // Wait for video element to mount
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      });
    } catch (err) {
      console.error("Camera error:", err);
      setError(
        language === "kn"
          ? "ಕ್ಯಾಮೆರಾ ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ."
          : language === "hi"
          ? "कैमरा एक्सेस अस्वीकृत। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।"
          : "Camera access denied. Please allow camera permission in browser settings."
      );
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const base64 = canvas.toDataURL("image/jpeg", 0.85);

    stopCamera();
    setImage(base64);
    analyzeImage(base64);
  };

  const analyzeImage = async (base64: string) => {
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

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setImage(base64);
      analyzeImage(base64);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="px-4 pt-6 pb-24">
      <h1 className="text-2xl font-heading font-bold text-foreground mb-2">🔍 {t("cropScan")}</h1>
      <p className="text-muted-foreground mb-6">{t("uploadDescription")}</p>

      {/* Hidden elements */}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />

      {/* Live Camera View */}
      {showCamera && (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-border bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-72 object-cover"
            />
            <button
              onClick={stopCamera}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={capturePhoto}
            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
          >
            <Camera className="w-5 h-5" />
            {language === "kn" ? "ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ" : language === "hi" ? "फोटो क्लिक करें" : "Capture Photo"}
          </button>
        </div>
      )}

      {/* Upload / Camera Buttons */}
      {!image && !showCamera && (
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
            onClick={startCamera}
            className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
          >
            <Camera className="w-5 h-5" />
            {t("takePhoto")}
          </button>

          {error && (
            <div className="bg-destructive/10 rounded-2xl p-5 border border-destructive/20">
              <p className="text-destructive font-semibold text-sm">{error}</p>
            </div>
          )}
        </div>
      )}

      {/* Analysis Result */}
      {image && !showCamera && (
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
