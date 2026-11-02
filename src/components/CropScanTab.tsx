import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/integrations/supabase/client";
import { Camera, Upload, Loader2, Leaf, X, Image as ImageIcon, AlertCircle, Sparkles, Phone, ShieldAlert, Volume2, VolumeX, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Capacitor } from "@capacitor/core";
import { Camera as CapCamera, CameraResultType, CameraSource } from "@capacitor/camera";
import { optimizeCropImage } from "@/lib/utils";
import { playTextToSpeech, stopTextToSpeech } from "@/lib/textToSpeech";

const CropScanTab = () => {
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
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
      stopTextToSpeech();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleNativeCamera = async (source: CameraSource) => {
    try {
      const photo = await CapCamera.getPhoto({
        quality: 85,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source,
      });

      if (photo.base64String) {
        const mime = photo.format ? `image/${photo.format}` : "image/jpeg";
        const rawBase64 = `data:${mime};base64,${photo.base64String}`;
        // Automatically optimize/compress image to avoid oversized payloads and slow uploads
        const optimized = await optimizeCropImage(rawBase64);
        setImage(optimized);
        analyzeImage(optimized);
      }
    } catch (err: any) {
      if (err?.message?.includes("User cancelled") || err?.message?.includes("cancelled")) {
        return;
      }
      console.warn("Native camera error, fallback to web:", err);
      if (source === CameraSource.Camera) {
        startWebCamera();
      } else {
        fileRef.current?.click();
      }
    }
  };

  const startCamera = async () => {
    if (Capacitor.isNativePlatform()) {
      await handleNativeCamera(CameraSource.Camera);
      return;
    }
    await startWebCamera();
  };

  const startWebCamera = async () => {
    try {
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
          ? "ಕ್ಯಾಮೆರಾ ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ."
          : language === "hi"
          ? "कैमरा एक्सेस अस्वीकृत। कृपया सेटिंग्स में अनुमति दें।"
          : "Camera access denied. Please allow camera permission in settings."
      );
    }
  };

  const capturePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const rawBase64 = canvas.toDataURL("image/jpeg", 0.85);

    stopCamera();
    const optimized = await optimizeCropImage(rawBase64);
    setImage(optimized);
    analyzeImage(optimized);
  };

  const analyzeImage = async (base64: string, isRetry = false) => {
    setResult(null);
    setError(null);
    setAnalyzing(true);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setAnalyzing(false);
      setError(
        language === "kn"
          ? "ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ. ದಯವಿಟ್ಟು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          : language === "hi"
          ? "कोई इंटरनेट कनेक्शन नहीं है। कृपया नेटवर्क जांचें और पुनः प्रयास करें।"
          : "No internet connection. Please check your network and try again."
      );
      return;
    }

    const CROP_ANALYZE_URL = `${SUPABASE_URL}/functions/v1/crop-analyze`;

    try {
      let analysisText: string | null = null;
      let lastError: any = null;

      // 1. Try native supabase.functions.invoke first with apikey header
      try {
        const { data, error: fnError } = await supabase.functions.invoke("crop-analyze", {
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
          },
          body: { imageBase64: base64, language },
        });

        if (!fnError && data?.analysis) {
          analysisText = data.analysis;
        } else if (fnError) {
          lastError = fnError;
          console.warn("supabase.functions.invoke error, trying direct fetch fallback:", fnError);
        } else if (data?.error) {
          throw new Error(data.error);
        }
      } catch (invokeErr: any) {
        lastError = invokeErr;
        console.warn("supabase.functions.invoke exception, trying direct fetch:", invokeErr);
      }

      // 2. Direct fetch with both apikey and Authorization headers if invoke failed
      if (!analysisText) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000);

        try {
          const resp = await fetch(CROP_ANALYZE_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: SUPABASE_PUBLISHABLE_KEY,
              Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({ imageBase64: base64, language }),
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (!resp.ok) {
            const errData = await resp.json().catch(() => ({}));
            if (resp.status === 429) {
              throw new Error("RATE_LIMIT");
            }
            if (resp.status === 402) {
              throw new Error("QUOTA_EXHAUSTED");
            }
            if (resp.status === 413) {
              throw new Error("PAYLOAD_TOO_LARGE");
            }
            throw new Error(errData.error || `Server error (${resp.status})`);
          }

          const data = await resp.json();
          if (data?.analysis) {
            analysisText = data.analysis;
          } else if (data?.error) {
            throw new Error(data.error);
          } else {
            throw new Error("Invalid response from analysis server");
          }
        } catch (fetchErr: any) {
          clearTimeout(timeoutId);
          lastError = fetchErr;
          throw fetchErr;
        }
      }

      if (analysisText) {
        setResult(analysisText);
      } else {
        throw lastError || new Error("Unable to analyze the image.");
      }
    } catch (err: any) {
      console.error("Analysis error:", err);

      // Auto-retry once with aggressively downscaled image on network or payload error if not already retried
      const isNetworkOrPayload =
        err?.message?.includes("Failed to send a request") ||
        err?.message?.includes("Failed to fetch") ||
        err?.message?.includes("PAYLOAD_TOO_LARGE") ||
        err?.name === "AbortError" ||
        err?.message?.includes("aborted");

      if (!isRetry && isNetworkOrPayload) {
        try {
          console.log("Auto-retrying analysis with lighter image compression...");
          const recompressed = await optimizeCropImage(base64, 768, 0.65);
          return await analyzeImage(recompressed, true);
        } catch (retryCompressErr) {
          console.warn("Retry re-compression failed:", retryCompressErr);
        }
      }

      let userMsg = "";
      if (err?.message === "RATE_LIMIT" || err?.message?.includes("429")) {
        userMsg =
          language === "kn"
            ? "ಸರ್ವರ್ ಕಾರ್ಯನಿರತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಕೆಲವು ಕ್ಷಣಗಳ ನಂತರ 'ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ' ಕ್ಲಿಕ್ ಮಾಡಿ."
            : language === "hi"
            ? "सर्वर व्यस्त है। कृपया कुछ क्षणों बाद 'पुनः विश्लेषण करें' पर क्लिक करें।"
            : "AI diagnosis limit reached. Please wait a moment and tap Retry Analysis.";
      } else if (err?.message === "QUOTA_EXHAUSTED" || err?.message?.includes("402")) {
        userMsg =
          language === "kn"
            ? "AI ಸೇವಾ ಮಿತಿ ತಲುಪಿದೆ. ದಯವಿಟ್ಟು ನಂತರ ಪ್ರಯತ್ನಿಸಿ."
            : language === "hi"
            ? "AI सेवा कोटा समाप्त हो गया है। कृपया बाद में प्रयास करें।"
            : "AI service quota exhausted. Please try again later.";
      } else if (err?.message === "PAYLOAD_TOO_LARGE" || err?.message?.includes("413")) {
        userMsg =
          language === "kn"
            ? "ಚಿತ್ರದ ಗಾತ್ರ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ."
            : language === "hi"
            ? "छवि का आकार बहुत बड़ा है। कृपया पुनः प्रयास करें।"
            : "Image size is too large. Please retry with a lighter photo.";
      } else if (isNetworkOrPayload) {
        userMsg =
          language === "kn"
            ? "ಸರ್ವರ್ ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ 'ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ' ಬಟನ್ ಒತ್ತಿರಿ."
            : language === "hi"
            ? "सर्वर से संपर्क करने में असमर्थ। कृपया इंटरनेट जांचें और 'पुनः विश्लेषण करें' दबाएं।"
            : "Connection to AI diagnosis failed. Please check your network and tap Retry Analysis.";
      } else {
        userMsg =
          err?.message && !err.message.includes("Edge Function")
            ? err.message
            : language === "kn"
            ? "ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಬೆಳಕಿನಲ್ಲಿ ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ."
            : language === "hi"
            ? "छवि विश्लेषण विफल रहा। कृपया अच्छी रोशनी में पुनः फ़ोटो लें या पुनः विश्लेषण करें।"
            : "Failed to analyze image. Please check lighting and tap Retry Analysis.";
      }

      setError(userMsg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so same file can be selected again
    e.target.value = "";

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError(
        language === "kn"
          ? "ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಚಿತ್ರ ಫೈಲ್ (JPG, PNG, WebP) ಆಯ್ಕೆಮಾಡಿ."
          : language === "hi"
          ? "कृपया एक वैध छवि फ़ाइल (JPG, PNG, WebP) चुनें।"
          : "Please select a valid image file (JPG, PNG, WebP)."
      );
      return;
    }

    try {
      setAnalyzing(true);
      setError(null);
      // Downscale and compress image client-side to prevent network timeout & 413
      const optimized = await optimizeCropImage(file);
      setImage(optimized);
      analyzeImage(optimized);
    } catch (err: any) {
      setAnalyzing(false);
      setError(
        language === "kn"
          ? "ಚಿತ್ರವನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೇರೆ ಚಿತ್ರ ಪ್ರಯತ್ನಿಸಿ."
          : language === "hi"
          ? "छवि को प्रोसेस नहीं किया जा सका। कृपया दूसरी छवि आज़माएँ।"
          : "Unable to process image file. Please try another image."
      );
    }
  };

  return (
    <div className="w-full max-w-lg tablet:max-w-2xl lg:max-w-3xl mx-auto px-4 xs:px-6 pt-6 pb-28 tablet:pb-32">
      <h1 className="text-xl xs:text-2xl font-heading font-bold text-foreground mb-2 flex items-center gap-2">
        <span>🔍</span>
        <span>{t("cropScan")}</span>
      </h1>
      <p className="text-muted-foreground text-sm xs:text-base mb-6">{t("uploadDescription")}</p>

      {/* Hidden elements */}
      <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      <canvas ref={canvasRef} className="hidden" />

      {/* Live Camera View */}
      {showCamera && (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-border bg-black max-h-[60vh]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-72 sm:h-80 object-cover"
            />
            <button
              onClick={stopCamera}
              aria-label="Close camera"
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center touch-target"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={capturePhoto}
            className="w-full bg-primary text-primary-foreground min-h-[52px] rounded-xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-transform shadow-md touch-target"
          >
            <Camera className="w-5 h-5" />
            <span>{language === "kn" ? "ಫೋಟೋ ಕ್ಲಿಕ್ ಮಾಡಿ" : language === "hi" ? "फोटो क्लिक करें" : "Capture Photo"}</span>
          </button>
        </div>
      )}

      {/* Upload / Camera Buttons */}
      {!image && !showCamera && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
            <button
              onClick={() => {
                if (Capacitor.isNativePlatform()) {
                  void handleNativeCamera(CameraSource.Photos);
                } else {
                  fileRef.current?.click();
                }
              }}
              className="w-full bg-card border-2 border-dashed border-primary/30 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 hover:border-primary/60 transition-all active:scale-[0.98] touch-target"
            >
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Upload className="w-7 h-7 text-primary" />
              </div>
              <span className="font-semibold text-foreground text-sm xs:text-base text-center">{t("chooseFile")}</span>
              <span className="text-xs text-muted-foreground text-center">JPG, PNG — max 10MB</span>
            </button>

            <button
              onClick={startCamera}
              className="w-full bg-primary text-primary-foreground rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 hover:opacity-95 transition-all active:scale-[0.98] shadow-md touch-target"
            >
              <div className="w-14 h-14 rounded-full bg-primary-foreground/15 flex items-center justify-center">
                <Camera className="w-7 h-7 text-primary-foreground" />
              </div>
              <span className="font-bold text-sm xs:text-base text-center">{t("takePhoto")}</span>
              <span className="text-xs text-primary-foreground/80 text-center">
                {language === "kn" ? "ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ" : language === "hi" ? "कैमरे से स्कैन करें" : "Scan with camera"}
              </span>
            </button>
          </div>

          {/* Diagnosis Best Practices Tip Card */}
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 text-xs sm:text-sm text-foreground/90 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
              <span>
                {language === "kn"
                  ? "ನಿಖರವಾದ ರೋಗನಿರ್ಣಯಕ್ಕಾಗಿ ಸಲಹೆಗಳು:"
                  : language === "hi"
                  ? "सटीक निदान के लिए महत्वपूर्ण सुझाव:"
                  : "Tips for accurate AI diagnosis:"}
              </span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground text-xs leading-relaxed">
              <li>
                {language === "kn"
                  ? "ಬೆಳೆಯ ಎಲೆ, ಕಾಂಡ ಅಥವಾ ಹಾನಿಗೊಳಗಾದ ಭಾಗದ ಹತ್ತಿರದಿಂದ ಫೋಟೋ ತೆಗೆಯಿರಿ."
                  : language === "hi"
                  ? "फसल की पत्ती, तने या प्रभावित हिस्से की साफ़ व करीबी फोटो लें।"
                  : "Take a clear, close-up photo of the affected leaf, stem, or spot."}
              </li>
              <li>
                {language === "kn"
                  ? "ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಫೋಟೋ ತೆಗೆಯಿರಿ (ಮಸುಕಾದ ಫೋಟೋಗಳನ್ನು ತಪ್ಪಿಸಿ)."
                  : language === "hi"
                  ? "अच्छी रोशनी में फोटो लें (धुंधली फोटो से बचें)।"
                  : "Ensure good natural daylight and keep the subject sharp and in focus."}
              </li>
              <li>
                {language === "kn"
                  ? "ಆರೋಗ್ಯಕರ ಸಸ್ಯಗಳಿಗೆ, AI ಆರೋಗ್ಯ ಸ್ಥಿತಿ ದೃಢೀಕರಿಸಿ ಪೋಷಕಾಂಶ ನಿರ್ವಹಣೆ ನೀಡುತ್ತದೆ."
                  : language === "hi"
                  ? "स्वस्थ फसलों के लिए, AI स्वास्थ्य की पुष्टि कर मौसमी पोषण सलाह देगा।"
                  : "For healthy plants, AI will confirm vitality and suggest seasonal nutrition tips."}
              </li>
            </ul>
          </div>

          {error && (
            <div className="bg-destructive/10 rounded-2xl p-4 sm:p-5 border border-destructive/20 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-destructive font-semibold text-sm leading-relaxed">{error}</p>
            </div>
          )}
        </div>
      )}

      {/* Analysis Result */}
      {image && !showCamera && (
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-border bg-black/5 flex items-center justify-center max-h-80">
            <img src={image} alt="Uploaded crop" className="w-full max-h-80 object-contain" />
          </div>

          {analyzing ? (
            <div className="bg-card rounded-2xl p-6 flex items-center gap-4 shadow-[var(--card-shadow)]">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
              <span className="font-semibold text-foreground">{t("analyzing")}</span>
            </div>
          ) : error ? (
            <div className="space-y-3">
              <div className="bg-destructive/10 rounded-2xl p-4 sm:p-5 border border-destructive/20 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-destructive font-semibold text-sm leading-relaxed">{error}</p>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => analyzeImage(image)}
                  className="w-full bg-primary text-primary-foreground min-h-[48px] rounded-xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-md touch-target"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{t("retryAnalysis")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopTextToSpeech();
                    setIsSpeaking(false);
                    setImage(null);
                    setResult(null);
                    setError(null);
                  }}
                  className="w-full min-h-[48px] rounded-xl border border-border bg-card font-semibold text-foreground active:scale-[0.98] transition-transform flex items-center justify-center gap-2 touch-target"
                >
                  <span>{t("changePhoto")}</span>
                </button>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <div className="bg-card rounded-2xl p-5 shadow-[var(--card-shadow)] border border-border">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <Leaf className="w-5 h-5 text-success" />
                    <span className="font-heading font-bold text-foreground">AI {t("cropAnalysis")}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        stopTextToSpeech();
                        setIsSpeaking(false);
                      } else if (result) {
                        setIsSpeaking(true);
                        playTextToSpeech({
                          text: result,
                          language: (language as "en" | "hi" | "kn") || "en",
                          onStart: () => setIsSpeaking(true),
                          onEnd: () => setIsSpeaking(false),
                          onError: () => setIsSpeaking(false),
                        });
                      }
                    }}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold transition-all touch-target ${
                      isSpeaking
                        ? "bg-destructive/10 text-destructive border border-destructive/20"
                        : "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isSpeaking ? t("stopSpeaking") : t("speakResponse")}</span>
                  </button>
                </div>
                <div className="prose prose-sm max-w-none text-foreground [&_strong]:text-foreground [&_li]:text-muted-foreground [&_p]:text-muted-foreground">
                  <ReactMarkdown>{result}</ReactMarkdown>
                </div>
              </div>

              {/* Expert Verification & Toll Free Helpline Banner */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed font-medium">
                    {t("expertWarning")}
                  </p>
                </div>
                <a
                  href="tel:18001801551"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs xs:text-sm hover:opacity-95 active:scale-95 transition-all shadow-sm touch-target"
                >
                  <Phone className="w-4 h-4" />
                  <span>{t("callKisanHelpline")}</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopTextToSpeech();
                  setIsSpeaking(false);
                  setImage(null);
                  setResult(null);
                  setError(null);
                }}
                className="w-full py-3 rounded-xl border border-border bg-card font-semibold text-foreground active:scale-[0.98] transition-transform"
              >
                ← {t("back")}
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default CropScanTab;
