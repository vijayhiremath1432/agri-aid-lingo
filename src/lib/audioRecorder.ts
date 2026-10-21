import { Capacitor } from "@capacitor/core";
import { stopTextToSpeech } from "./textToSpeech";

export type SupportedLanguage = "en" | "hi" | "kn";

export const isApplePlatform = (): boolean => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;

  // Capacitor native iOS check
  try {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios") {
      return true;
    }
  } catch {}

  const ua = navigator.userAgent || "";
  const platform = navigator.platform || "";
  const maxTouchPoints = navigator.maxTouchPoints || 0;

  // iPhone, iPad, iPod, or iPad on iOS 13+ (reports as MacIntel with touch points)
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === "MacIntel" && maxTouchPoints > 1);
  if (isIOS) return true;

  // Safari on macOS (also lacks Kannada dictation in WebKit)
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Android/.test(ua);
  return isSafari;
};

export const isAndroidPlatform = (): boolean => {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;

  try {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android") {
      return true;
    }
  } catch {}

  const ua = navigator.userAgent || "";
  return /Android/i.test(ua);
};

/**
 * Checks if the platform's native Web Speech API supports the given language.
 * Native mobile Capacitor WebViews lack SpeechRecognition services.
 * Apple's Dictation engine (SFSpeechRecognizer) does NOT support Kannada ('kn' / 'kn-IN').
 * Google Chrome on Android & Desktop supports Kannada, Hindi, and English natively.
 */
export const isLanguageSupportedByWebSpeech = (lang: string, uiLang?: SupportedLanguage): boolean => {
  // Only native mobile Capacitor WebViews lack Web Speech API speech services
  if (Capacitor.isNativePlatform()) {
    return false;
  }
  const isKannada = lang.toLowerCase().startsWith("kn") || uiLang === "kn";
  if (isKannada && isApplePlatform()) {
    return false;
  }
  return true;
};

/**
 * Finds the preferred audio mimeType supported by MediaRecorder in this browser.
 */
export const getPreferredAudioMimeType = (): string => {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") return "";

  const candidates = [
    "audio/mp4",
    "audio/aac",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg",
    "audio/wav",
  ];

  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }

  return "";
};

/**
 * Encodes Float32Array PCM samples to a 16-bit mono WAV ArrayBuffer.
 */
export const encodeWav = (samples: Float32Array, sampleRate = 16000): Blob => {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF identifier
  writeString(0, "RIFF");
  // File length minus RIFF header
  view.setUint32(4, 36 + samples.length * 2, true);
  // RIFF type
  writeString(8, "WAVE");
  // format chunk identifier
  writeString(12, "fmt ");
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (1 = PCM)
  view.setUint16(20, 1, true);
  // channel count (1 = mono)
  view.setUint16(22, 1, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sampleRate * channels * bytesPerSample)
  view.setUint32(28, sampleRate * 2, true);
  // block align (channels * bytesPerSample)
  view.setUint16(32, 2, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(36, "data");
  // data chunk length
  view.setUint32(40, samples.length * 2, true);

  // Write 16-bit PCM samples
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
};

/**
 * Converts a Blob to a base64 Data URL.
 */
export const blobToDataUrl = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read audio blob as Data URL"));
      }
    };
    reader.onerror = () => reject(reader.error || new Error("Blob reading failed"));
    reader.readAsDataURL(blob);
  });
};

export interface AudioRecordingResult {
  blob: Blob;
  dataUrl: string;
  mimeType: string;
}

/**
 * Robust cross-platform Audio Recorder session for iOS, Android, and Desktop.
 * Uses MediaRecorder when available (e.g. audio/mp4 on iOS, audio/webm on Chrome),
 * with AudioContext WAV fallback for older/restricted WebViews.
 */
export class AudioRecorderSession {
  private stream: MediaStream | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private audioContext: AudioContext | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private pcmChunks: Float32Array[] = [];
  private sampleRate = 16000;
  private mimeType = "";

  async start(): Promise<void> {
    if (typeof window === "undefined" || !navigator?.mediaDevices?.getUserMedia) {
      throw new Error("AUDIO_CAPTURE_UNSUPPORTED");
    }

    // Cancel speech synthesis / audio playback so recording session does not clash
    try {
      stopTextToSpeech();
    } catch {}

    this.recordedChunks = [];
    this.pcmChunks = [];

    // Request microphone access
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    const preferredMime = getPreferredAudioMimeType();

    if (typeof MediaRecorder !== "undefined" && preferredMime) {
      this.mimeType = preferredMime;
      try {
        const recorder = new MediaRecorder(this.stream, { mimeType: preferredMime });
        this.mediaRecorder = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        };

        recorder.start(250);
        return;
      } catch (err) {
        console.warn("MediaRecorder initialization failed, falling back to AudioContext:", err);
      }
    }

    // Fallback: Use AudioContext to record PCM directly
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      this.audioContext = new AudioCtx();
      if (this.audioContext.state === "suspended") {
        await this.audioContext.resume();
      }

      this.sampleRate = this.audioContext.sampleRate;
      this.sourceNode = this.audioContext.createMediaStreamSource(this.stream);
      // bufferSize 4096, 1 input channel, 1 output channel
      this.scriptProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);

      this.scriptProcessor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        this.pcmChunks.push(new Float32Array(inputData));
      };

      this.sourceNode.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.audioContext.destination);
      this.mimeType = "audio/wav";
      return;
    }

    throw new Error("AUDIO_CAPTURE_UNSUPPORTED");
  }

  async stop(): Promise<AudioRecordingResult> {
    let resultBlob: Blob | null = null;

    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      resultBlob = await new Promise<Blob>((resolve) => {
        if (!this.mediaRecorder) return resolve(new Blob([]));
        this.mediaRecorder.onstop = () => {
          const blob = new Blob(this.recordedChunks, {
            type: this.mimeType || this.mediaRecorder?.mimeType || "audio/mp4",
          });
          resolve(blob);
        };
        try {
          this.mediaRecorder.stop();
        } catch {
          resolve(new Blob(this.recordedChunks, { type: this.mimeType || "audio/mp4" }));
        }
      });
    } else if (this.audioContext && this.pcmChunks.length > 0) {
      // Disconnect nodes
      try {
        this.sourceNode?.disconnect();
        this.scriptProcessor?.disconnect();
        await this.audioContext.close();
      } catch {}

      // Flatten PCM chunks
      let totalLength = 0;
      for (const chunk of this.pcmChunks) {
        totalLength += chunk.length;
      }
      const mergedSamples = new Float32Array(totalLength);
      let offset = 0;
      for (const chunk of this.pcmChunks) {
        mergedSamples.set(chunk, offset);
        offset += chunk.length;
      }

      // Downsample to 16000Hz for high-efficiency speech recognition
      const targetRate = 16000;
      let finalSamples: Float32Array;
      if (this.sampleRate !== targetRate) {
        const ratio = this.sampleRate / targetRate;
        const newLength = Math.round(totalLength / ratio);
        finalSamples = new Float32Array(newLength);
        for (let i = 0; i < newLength; i++) {
          const originalIndex = Math.min(Math.round(i * ratio), totalLength - 1);
          finalSamples[i] = mergedSamples[originalIndex];
        }
      } else {
        finalSamples = mergedSamples;
      }

      resultBlob = encodeWav(finalSamples, targetRate);
      this.mimeType = "audio/wav";
    }

    // Release microphone tracks immediately so iOS stops the mic indicator
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      this.stream = null;
    }

    if (!resultBlob || resultBlob.size === 0) {
      throw new Error("EMPTY_AUDIO_RECORDING");
    }

    const dataUrl = await blobToDataUrl(resultBlob);
    return {
      blob: resultBlob,
      dataUrl,
      mimeType: resultBlob.type || this.mimeType || "audio/wav",
    };
  }

  cancel(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      try {
        this.mediaRecorder.stop();
      } catch {}
    }
    if (this.sourceNode && this.scriptProcessor) {
      try {
        this.sourceNode.disconnect();
        this.scriptProcessor.disconnect();
      } catch {}
    }
    if (this.audioContext && this.audioContext.state !== "closed") {
      try {
        this.audioContext.close();
      } catch {}
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      this.stream = null;
    }
    this.recordedChunks = [];
    this.pcmChunks = [];
  }
}

/**
 * Transcribes audio via Gemini 2.5 Flash on the farmer-chat Supabase Edge Function.
 * Delivers accurate Kannada (ಕನ್ನಡ), Hindi, and English transcription.
 */
export const transcribeAudioWithAI = async (
  audioDataUrl: string,
  language: SupportedLanguage = "kn"
): Promise<string> => {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL || "https://nrnmuipwkjutnjrwmuso.supabase.co";
  const supabaseKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ybm11aXB3a2p1dG5qcndtdXNvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNDQxMzMsImV4cCI6MjA5MDcyMDEzM30.e02Zv0CY-YCgXujducCIe7d4ovAj0t34g41RLXRCCBg";
  const CHAT_URL = `${supabaseUrl}/functions/v1/farmer-chat`;

  const promptMap: Record<SupportedLanguage, string> = {
    kn: "Transcribe the spoken speech in this audio exactly into Kannada text. Output ONLY the transcribed Kannada text, nothing else. Do not add any greeting, explanation or punctuation. Just the exact words spoken:",
    hi: "Transcribe the spoken speech in this audio exactly into Hindi text. Output ONLY the transcribed Hindi text, nothing else. Do not add any greeting, explanation or punctuation. Just the exact words spoken:",
    en: "Transcribe the spoken speech in this audio exactly into English text. Output ONLY the transcribed English text, nothing else. Do not add any greeting, explanation or punctuation. Just the exact words spoken:",
  };

  const response = await fetch(CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${supabaseKey}`,
    },
    body: JSON.stringify({
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: promptMap[language] || promptMap.kn },
            { type: "image_url", image_url: { url: audioDataUrl } },
          ],
        },
      ],
      language,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Transcription service failed (${response.status}): ${errText}`);
  }

  if (!response.body) {
    throw new Error("No response stream received from transcription service");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let textBuffer = "";
  let fullTranscription = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    textBuffer += decoder.decode(value, { stream: true });

    let newlineIndex: number;
    while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
      let line = textBuffer.slice(0, newlineIndex);
      textBuffer = textBuffer.slice(newlineIndex + 1);
      if (line.endsWith("\r")) line = line.slice(0, -1);
      if (!line.startsWith("data: ")) continue;
      const jsonStr = line.slice(6).trim();
      if (jsonStr === "[DONE]") break;
      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          fullTranscription += content;
        }
      } catch {}
    }
  }

  const cleaned = fullTranscription
    .trim()
    .replace(/^["'`]+|["'`]+$/g, "")
    .trim();

  return cleaned;
};
