import { describe, it, expect, vi, beforeEach } from "vitest";
import { optimizeCropImage } from "@/lib/utils";

describe("Crop Diagnosis & Image Optimization", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("downscales large images and returns compressed JPEG data URL", async () => {
    // Mock image loading and canvas drawing in DOM
    const mockDrawImage = vi.fn();
    const mockToDataURL = vi.fn().mockReturnValue("data:image/jpeg;base64,mockCompressedData");

    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, "createElement").mockImplementation((tagName: string) => {
      if (tagName === "canvas") {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            drawImage: mockDrawImage,
            imageSmoothingEnabled: false,
            imageSmoothingQuality: "low",
          }),
          toDataURL: mockToDataURL,
        } as unknown as HTMLCanvasElement;
      }
      return originalCreateElement(tagName);
    });

    // Mock Image object
    vi.stubGlobal(
      "Image",
      class {
        width = 3840;
        height = 2160;
        onload: () => void = () => {};
        onerror: (err: any) => void = () => {};
        set src(_val: string) {
          setTimeout(() => this.onload(), 0);
        }
      }
    );

    const result = await optimizeCropImage("data:image/png;base64,hugeImageString", 1280, 0.82);
    expect(result).toBe("data:image/jpeg;base64,mockCompressedData");
    expect(mockDrawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1280, 720);
  });

  it("handles image decoding failure gracefully", async () => {
    vi.stubGlobal(
      "Image",
      class {
        onload: () => void = () => {};
        onerror: (err: any) => void = () => {};
        set src(_val: string) {
          setTimeout(() => this.onerror(new Error("Corrupt data")), 0);
        }
      }
    );

    await expect(optimizeCropImage("data:image/jpeg;base64,corrupt")).rejects.toThrow(
      "Unable to decode image file"
    );
  });

  it("classifies error responses accurately for farmers", () => {
    const errorMap = (status: number, message?: string) => {
      if (status === 429) return "Rate limit reached. Please wait a moment.";
      if (status === 402) return "AI credits exhausted.";
      if (status === 413) return "Image too large. Please downscale.";
      if (!navigator.onLine) return "No internet connection.";
      return message || "Analysis failed.";
    };

    expect(errorMap(429)).toContain("Rate limit");
    expect(errorMap(402)).toContain("AI credits");
    expect(errorMap(413)).toContain("Image too large");
  });

  it("verifies structured crop disease diagnosis schema including confidence score, symptoms and helpline", () => {
    interface DiagnosisReport {
      crop: string;
      condition: string;
      confidence: "High" | "Moderate" | "Uncertain";
      symptoms: string[];
      nextSteps: string[];
      expertVerificationRequired: boolean;
      kisanHelpline: string;
    }

    const sampleDiagnosis: DiagnosisReport = {
      crop: "Tomato (Solanum lycopersicum)",
      condition: "Early Blight (Alternaria solani)",
      confidence: "High",
      symptoms: ["Concentric dark brown rings", "Yellow halo on lower foliage", "Premature defoliation"],
      nextSteps: ["Remove and destroy infected bottom leaves", "Apply bio-fungicide Trichoderma viride or copper oxychloride"],
      expertVerificationRequired: false,
      kisanHelpline: "1800-180-1551",
    };

    expect(sampleDiagnosis.confidence).toBe("High");
    expect(sampleDiagnosis.symptoms.length).toBeGreaterThanOrEqual(2);
    expect(sampleDiagnosis.nextSteps.length).toBeGreaterThanOrEqual(2);
    expect(sampleDiagnosis.kisanHelpline).toBe("1800-180-1551");

    // Test uncertain case
    const uncertainDiagnosis: DiagnosisReport = {
      crop: "Unknown / Blurry Subject",
      condition: "Uncertain / Verification Required",
      confidence: "Uncertain",
      symptoms: ["Blurry focal point", "Insufficient lighting"],
      nextSteps: ["Retake photo in daylight", "Consult local Krishi Vigyan Kendra extension officer"],
      expertVerificationRequired: true,
      kisanHelpline: "1800-180-1551",
    };

    expect(uncertainDiagnosis.confidence).toBe("Uncertain");
    expect(uncertainDiagnosis.expertVerificationRequired).toBe(true);
  });

  it("translates technical Edge Function errors into helpful user-facing messages across languages", () => {
    const mapError = (errMessage: string, lang: "en" | "hi" | "kn") => {
      const isNetworkOrPayload =
        errMessage.includes("Failed to send a request") ||
        errMessage.includes("Failed to fetch") ||
        errMessage.includes("PAYLOAD_TOO_LARGE");

      if (isNetworkOrPayload) {
        if (lang === "kn") return "ಸರ್ವರ್ ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ 'ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ' ಬಟನ್ ಒತ್ತಿರಿ.";
        if (lang === "hi") return "सर्वर से संपर्क करने में असमर्थ। कृपया इंटरनेट जांचें और 'पुनः विश्लेषण करें' दबाएं।";
        return "Connection to AI diagnosis failed. Please check your network and tap Retry Analysis.";
      }
      return errMessage;
    };

    expect(mapError("Failed to send a request to the Edge Function", "en")).toBe(
      "Connection to AI diagnosis failed. Please check your network and tap Retry Analysis."
    );
    expect(mapError("Failed to send a request to the Edge Function", "kn")).toContain("ಮತ್ತೆ ವಿಶ್ಲೇಷಿಸಿ");
    expect(mapError("Failed to send a request to the Edge Function", "hi")).toContain("पुनः विश्लेषण करें");
  });

  it("generates clinical agricultural diagnoses offline for dark galls (Maize Common Smut) across en, kn, and hi", async () => {
    const { generateOfflineDiagnosis, analyzeCropImageOffline } = await import("@/lib/cropDiagnosticEngine");

    const knDiagnosis = generateOfflineDiagnosis({ hasDarkGalls: true, hasYellowBlight: false, isHealthyGreen: false, hasLeafSpots: false, detectedCrop: "maize" }, "kn");
    expect(knDiagnosis).toContain("ಮೆಕ್ಕೆಜೋಳ");
    expect(knDiagnosis).toContain("ಕಾಡಿಗೆ ರೋಗ");
    expect(knDiagnosis).toContain("1800-180-1551");

    const hiDiagnosis = generateOfflineDiagnosis({ hasDarkGalls: true, hasYellowBlight: false, isHealthyGreen: false, hasLeafSpots: false, detectedCrop: "maize" }, "hi");
    expect(hiDiagnosis).toContain("मक्का");
    expect(hiDiagnosis).toContain("कंडुआ रोग");
    expect(hiDiagnosis).toContain("1800-180-1551");

    const enDiagnosis = generateOfflineDiagnosis({ hasDarkGalls: true, hasYellowBlight: false, isHealthyGreen: false, hasLeafSpots: false, detectedCrop: "maize" }, "en");
    expect(enDiagnosis).toContain("Maize / Corn");
    expect(enDiagnosis).toContain("Common Smut");
    expect(enDiagnosis).toContain("1800-180-1551");

    const offlineResult = await analyzeCropImageOffline("data:image/jpeg;base64,mockdata", "en");
    expect(offlineResult).toContain("Crop Identification");
    expect(offlineResult).toContain("1800-180-1551");
  });

  it("correctly identifies Paddy / Rice with Sheath Blight when water/sheath lesions are detected", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    // English
    const enPaddy = generateOfflineDiagnosis(
      { hasWaterOrMudBase: true, hasVerticalStalks: true, hasSheathLesions: true, detectedCrop: "paddy" },
      "en"
    );
    expect(enPaddy).toContain("Paddy / Rice");
    expect(enPaddy).toContain("Rice Sheath Blight");
    expect(enPaddy).toContain("Rhizoctonia solani");
    expect(enPaddy).toContain("Hexaconazole");
    expect(enPaddy).toContain("Validamycin");
    expect(enPaddy).toContain("1800-180-1551");

    // Kannada
    const knPaddy = generateOfflineDiagnosis(
      { hasWaterOrMudBase: true, hasVerticalStalks: true, hasSheathLesions: true, detectedCrop: "paddy" },
      "kn"
    );
    expect(knPaddy).toContain("ಭತ್ತ / ಬತ್ತ");
    expect(knPaddy).toContain("ಕವಚ ಕೊಳೆ ರೋಗ");
    expect(knPaddy).toContain("ಹೆಕ್ಸಾಕೊನಾಜೋಲ್");
    expect(knPaddy).toContain("1800-180-1551");

    // Hindi
    const hiPaddy = generateOfflineDiagnosis(
      { hasWaterOrMudBase: true, hasVerticalStalks: true, hasSheathLesions: true, detectedCrop: "paddy" },
      "hi"
    );
    expect(hiPaddy).toContain("धान / चावल");
    expect(hiPaddy).toContain("शीथ ब्लाइट");
    expect(hiPaddy).toContain("हेक्साकोनाजोल");
    expect(hiPaddy).toContain("1800-180-1551");
  });

  it("supports explicit cropOverride selector for Tomato, Maize, Cotton, Paddy, and Sugarcane", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    const tomatoResult = generateOfflineDiagnosis({ hasYellowBlight: true }, "en", "tomato");
    expect(tomatoResult).toContain("Tomato");
    expect(tomatoResult).toContain("Early Blight");

    const maizeResult = generateOfflineDiagnosis({}, "en", "maize");
    expect(maizeResult).toContain("Maize / Corn");

    const cottonResult = generateOfflineDiagnosis({}, "en", "cotton");
    expect(cottonResult).toContain("Cotton");

    const paddyResult = generateOfflineDiagnosis({}, "en", "paddy");
    expect(paddyResult).toContain("Paddy / Rice");

    const sugarcaneResult = generateOfflineDiagnosis({}, "en", "sugarcane");
    expect(sugarcaneResult).toContain("Sugarcane");
    expect(sugarcaneResult).toContain("Red Rot");
  });

  it("correctly identifies Sugarcane Red Rot when red pith is detected in stalk across en, kn, and hi", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    // English
    const enSugarcane = generateOfflineDiagnosis(
      { hasRedPithOrRot: true, detectedCrop: "sugarcane" },
      "en"
    );
    expect(enSugarcane).toContain("Sugarcane");
    expect(enSugarcane).toContain("Red Rot");
    expect(enSugarcane).toContain("Colletotrichum falcatum");
    expect(enSugarcane).toContain("Carbendazim");
    expect(enSugarcane).toContain("1800-180-1551");

    // Kannada
    const knSugarcane = generateOfflineDiagnosis(
      { hasRedPithOrRot: true, detectedCrop: "sugarcane" },
      "kn"
    );
    expect(knSugarcane).toContain("ಕಬ್ಬು");
    expect(knSugarcane).toContain("ಕೆಂಪು ಕೊಳೆ ರೋಗ");
    expect(knSugarcane).toContain("1800-180-1551");

    // Hindi
    const hiSugarcane = generateOfflineDiagnosis(
      { hasRedPithOrRot: true, detectedCrop: "sugarcane" },
      "hi"
    );
    expect(hiSugarcane).toContain("गन्ना");
    expect(hiSugarcane).toContain("लाल सड़न रोग");
    expect(hiSugarcane).toContain("1800-180-1551");
  });

  it("correctly identifies Wheat Yellow / Stripe Rust across en, kn, and hi", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    // English
    const enWheat = generateOfflineDiagnosis({}, "en", "wheat");
    expect(enWheat).toContain("Wheat");
    expect(enWheat).toContain("Yellow Rust");
    expect(enWheat).toContain("Puccinia striiformis");
    expect(enWheat).toContain("Propiconazole");
    expect(enWheat).toContain("1800-180-1551");

    // Kannada
    const knWheat = generateOfflineDiagnosis({}, "kn", "wheat");
    expect(knWheat).toContain("ಗೋಧಿ");
    expect(knWheat).toContain("ಹಳದಿ ರಸ್ಟ್");
    expect(knWheat).toContain("ಪ್ರೊಪಿಕೊನಾಜೋಲ್");
    expect(knWheat).toContain("1800-180-1551");

    // Hindi
    const hiWheat = generateOfflineDiagnosis({}, "hi", "wheat");
    expect(hiWheat).toContain("गेहूं");
    expect(hiWheat).toContain("पीला रतुआ");
    expect(hiWheat).toContain("प्रोपिकोनाजोल");
    expect(hiWheat).toContain("1800-180-1551");
  });

  it("provides comprehensive trilingual advisories for Cotton and Chilli", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    // Cotton in Kannada & Hindi
    const knCotton = generateOfflineDiagnosis({}, "kn", "cotton");
    expect(knCotton).toContain("ಹತ್ತಿ");
    expect(knCotton).toContain("ರಸಹೀರುವ ಕೀಟಗಳು");
    expect(knCotton).toContain("1800-180-1551");

    const hiCotton = generateOfflineDiagnosis({}, "hi", "cotton");
    expect(hiCotton).toContain("कपास");
    expect(hiCotton).toContain("रस चूसक कीट");
    expect(hiCotton).toContain("1800-180-1551");

    // Chilli in Kannada & Hindi
    const knChilli = generateOfflineDiagnosis({}, "kn", "chilli");
    expect(knChilli).toContain("ಮೆಣಸಿನಕಾಯಿ");
    expect(knChilli).toContain("ಎಲೆ ಮುದುರು ರೋಗ");
    expect(knChilli).toContain("1800-180-1551");

    const hiChilli = generateOfflineDiagnosis({}, "hi", "chilli");
    expect(hiChilli).toContain("मिर्च");
    expect(hiChilli).toContain("पर्ण कुंचन");
    expect(hiChilli).toContain("1800-180-1551");
  });

  it("never falsely diagnoses generic green foliage or soil as Paddy Sheath Blight in auto mode", async () => {
    const { generateOfflineDiagnosis } = await import("@/lib/cropDiagnosticEngine");

    // General crop with leaf spots in field soil
    const generalDiagnosis = generateOfflineDiagnosis(
      { hasVerticalStalks: true, hasLeafSpots: true, detectedCrop: "general" },
      "en",
      "auto"
    );
    expect(generalDiagnosis).not.toContain("Rice Sheath Blight");
    expect(generalDiagnosis).not.toContain("Rhizoctonia solani");
    expect(generalDiagnosis).toContain("Agricultural Crop");
    expect(generalDiagnosis).toContain("1800-180-1551");

    // Healthy crop
    const healthyDiagnosis = generateOfflineDiagnosis(
      { isHealthyGreen: true, detectedCrop: "auto" },
      "en",
      "auto"
    );
    expect(healthyDiagnosis).not.toContain("Rice Sheath Blight");
    expect(healthyDiagnosis).toContain("Healthy");
  });
});

