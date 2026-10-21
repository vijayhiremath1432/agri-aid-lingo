import { Capacitor, registerPlugin } from "@capacitor/core";

export type TTSLanguage = "en" | "hi" | "kn";

interface SpeakOptions {
  text: string;
  language: TTSLanguage;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

export interface NativeTTSPlugin {
  speak(options: { text: string; lang: string; rate?: number }): Promise<{ success: boolean; utteranceId?: string; chunksCount?: number }>;
  stop(): Promise<{ success: boolean }>;
  isLanguageAvailable(options: { lang: string }): Promise<{ available: boolean }>;
  addListener(eventName: "onStart", listenerFunc: (info: { utteranceId: string }) => void): Promise<any>;
  addListener(eventName: "onDone", listenerFunc: (info: { utteranceId: string }) => void): Promise<any>;
  addListener(eventName: "onError", listenerFunc: (info: { utteranceId: string; error?: string }) => void): Promise<any>;
  removeAllListeners?(): Promise<any>;
}

export const NativeTTS = registerPlugin<NativeTTSPlugin>("NativeTTS");

// Global references to manage playback and prevent GC
let sharedAudioPlayer: HTMLAudioElement | null = null;
let currentChunks: string[] = [];
let currentChunkIndex = 0;
let isAudioStreaming = false;
let globalUtterance: SpeechSynthesisUtterance | null = null;
let currentOnStartCallback: (() => void) | null = null;
let currentOnEndCallback: (() => void) | null = null;
let currentOnErrorCallback: ((err: any) => void) | null = null;
let nativeListenersInitialized = false;

const langCodeMap: Record<TTSLanguage, { speechLang: string; gLang: string; nativeLang: string }> = {
  en: { speechLang: "en-IN", gLang: "en", nativeLang: "en" },
  hi: { speechLang: "hi-IN", gLang: "hi", nativeLang: "hi" },
  kn: { speechLang: "kn-IN", gLang: "kn", nativeLang: "kn" },
};

// Pre-warm browser SpeechSynthesis voices on startup
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  try {
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        try {
          window.speechSynthesis.getVoices();
        } catch {}
      };
    }
  } catch {}
}

/**
 * Strips markdown, emojis, asterisks, URLs, and formatting for clean natural speech.
 */
export const cleanTextForSpeech = (text: string): string => {
  return text
    .replace(/```[\s\S]*?```/g, "") // remove code blocks
    .replace(/`.*?`/g, "") // remove inline code
    .replace(/https?:\/\/\S+/g, "") // remove urls
    .replace(/[#*_~`>[\]()]/g, " ") // remove markdown symbols
    .replace(/[🌾☀️🏛️⚡🔔📞🛡️✓⚠️✨🌿🌱🔍🌽💰🌧️💨🧭]/g, "") // remove agricultural emojis
    .replace(/\s+/g, " ")
    .trim();
};

/**
 * Splits text into chunks of <= 150 characters on sentence and clause boundaries.
 * Google Translate TTS limits single requests to ~200 chars.
 * Android SpeechSynthesis engines also perform significantly better on sentence chunks.
 */
export const splitIntoSpeechChunks = (text: string, maxLen = 150): string[] => {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];

  const sentences = cleaned.split(/(?<=[.!?।॥\n])\s+/);
  const chunks: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      if (sentence.trim()) chunks.push(sentence.trim());
    } else {
      const parts = sentence.split(/(?<=[,;،])\s+/);
      let currentChunk = "";
      for (const part of parts) {
        if ((currentChunk + " " + part).trim().length <= maxLen) {
          currentChunk = (currentChunk + " " + part).trim();
        } else {
          if (currentChunk.trim()) chunks.push(currentChunk.trim());
          if (part.length <= maxLen) {
            currentChunk = part.trim();
          } else {
            const words = part.split(/\s+/);
            let wordChunk = "";
            for (const word of words) {
              if ((wordChunk + " " + word).trim().length <= maxLen) {
                wordChunk = (wordChunk + " " + word).trim();
              } else {
                if (wordChunk.trim()) chunks.push(wordChunk.trim());
                wordChunk = word;
              }
            }
            if (wordChunk.trim()) currentChunk = wordChunk.trim();
          }
        }
      }
      if (currentChunk.trim()) chunks.push(currentChunk.trim());
    }
  }

  return chunks.filter((c) => c.length > 0);
};

/**
 * Stops any active text-to-speech across all engines (Native, Stream, Web Speech).
 * @param notifyEnd If true, invokes any active onEnd callback (e.g. user manually tapped Stop)
 */
export const stopTextToSpeech = (notifyEnd = false): void => {
  // 1. Stop Native Android TTS
  if (Capacitor.isNativePlatform()) {
    try {
      NativeTTS.stop().catch(() => {});
    } catch {}
  }

  // 2. Stop HTML5 audio stream
  isAudioStreaming = false;
  if (sharedAudioPlayer) {
    try {
      sharedAudioPlayer.pause();
      sharedAudioPlayer.currentTime = 0;
      sharedAudioPlayer.removeAttribute("src");
    } catch {}
  }
  currentChunks = [];
  currentChunkIndex = 0;

  // 3. Stop Web SpeechSynthesis
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
  globalUtterance = null;
  if (typeof window !== "undefined") {
    delete (window as any).__activeUtterance;
  }

  if (notifyEnd && currentOnEndCallback) {
    const cb = currentOnEndCallback;
    currentOnStartCallback = null;
    currentOnEndCallback = null;
    currentOnErrorCallback = null;
    cb();
  } else if (!notifyEnd) {
    currentOnStartCallback = null;
    currentOnEndCallback = null;
    currentOnErrorCallback = null;
  }
};

/**
 * Initialize event listeners on the native Android TTS plugin once.
 */
const initNativeListeners = () => {
  if (nativeListenersInitialized || !Capacitor.isNativePlatform()) return;
  try {
    NativeTTS.addListener("onStart", () => {
      currentOnStartCallback?.();
    });
    NativeTTS.addListener("onDone", () => {
      if (currentOnEndCallback) {
        const cb = currentOnEndCallback;
        currentOnStartCallback = null;
        currentOnEndCallback = null;
        currentOnErrorCallback = null;
        cb();
      }
    });
    NativeTTS.addListener("onError", (errInfo) => {
      console.warn("NativeTTS onError event:", errInfo);
      if (currentOnErrorCallback) {
        const errCb = currentOnErrorCallback;
        currentOnStartCallback = null;
        currentOnEndCallback = null;
        currentOnErrorCallback = null;
        errCb(errInfo);
      }
    });
    nativeListenersInitialized = true;
  } catch (e) {
    console.warn("Failed to attach NativeTTS listeners:", e);
  }
};

/**
 * Plays speech using Google Translate TTS MP3 audio stream over a single reusable HTMLAudioElement.
 * Bypasses missing offline voice packs on Android devices for Kannada, Hindi & English.
 */
const playViaAudioStream = (
  chunks: string[],
  gLang: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: any) => void
): boolean => {
  if (typeof window === "undefined" || chunks.length === 0) return false;

  stopTextToSpeech(false);
  isAudioStreaming = true;
  currentOnStartCallback = onStart || null;
  currentOnEndCallback = onEnd || null;
  currentOnErrorCallback = onError || null;
  currentChunks = chunks;
  currentChunkIndex = 0;

  if (!sharedAudioPlayer) {
    sharedAudioPlayer = new Audio();
    (sharedAudioPlayer as any).referrerPolicy = "no-referrer";
    sharedAudioPlayer.setAttribute("referrerpolicy", "no-referrer");
    sharedAudioPlayer.preload = "auto";
  }

  const player = sharedAudioPlayer;

  const playChunk = (index: number) => {
    if (!isAudioStreaming || index >= currentChunks.length) {
      isAudioStreaming = false;
      if (currentOnEndCallback) {
        const cb = currentOnEndCallback;
        currentOnStartCallback = null;
        currentOnEndCallback = null;
        currentOnErrorCallback = null;
        cb();
      }
      return;
    }

    const chunk = currentChunks[index];
    const encoded = encodeURIComponent(chunk);
    const streamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${gLang}&q=${encoded}`;

    player.src = streamUrl;

    player.onended = () => {
      currentChunkIndex += 1;
      playChunk(currentChunkIndex);
    };

    player.onerror = (e) => {
      console.warn("Audio stream error for chunk:", index, e);
      if (index === 0) {
        isAudioStreaming = false;
        onError?.(e);
      } else {
        currentChunkIndex += 1;
        playChunk(currentChunkIndex);
      }
    };

    if (index === 0) {
      onStart?.();
    }

    player.play().catch((playErr) => {
      console.warn("Audio player.play() rejected:", playErr);
      isAudioStreaming = false;
      onError?.(playErr);
    });
  };

  playChunk(0);
  return true;
};

/**
 * Fallback synthesizer using window.speechSynthesis, with Android WebView bugfixes.
 */
const playViaSpeechSynthesis = (
  chunks: string[],
  speechLang: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (err: any) => void
): boolean => {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !window.speechSynthesis) {
    return false;
  }

  const synth = window.speechSynthesis;
  stopTextToSpeech(false);

  // Fix Android WebView paused state bug
  if (synth.paused) {
    try {
      synth.resume();
    } catch {}
  }

  currentOnStartCallback = onStart || null;
  currentOnEndCallback = onEnd || null;
  currentOnErrorCallback = onError || null;
  let chunkIndex = 0;

  const speakNextChunk = () => {
    if (chunkIndex >= chunks.length) {
      globalUtterance = null;
      if (typeof window !== "undefined") {
        delete (window as any).__activeUtterance;
      }
      if (currentOnEndCallback) {
        const cb = currentOnEndCallback;
        currentOnStartCallback = null;
        currentOnEndCallback = null;
        currentOnErrorCallback = null;
        cb();
      }
      return;
    }

    const chunk = chunks[chunkIndex];
    chunkIndex += 1;

    try {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = speechLang;
      utterance.rate = 0.95;

      const voices = synth.getVoices?.() || [];
      const match = voices.find((v) => v.lang === speechLang || v.lang.startsWith(speechLang.split("-")[0]));
      if (match) {
        utterance.voice = match;
      }

      utterance.onstart = () => {
        if (chunkIndex === 1) onStart?.();
      };

      utterance.onend = () => {
        speakNextChunk();
      };

      utterance.onerror = (event) => {
        if (event.error === "canceled" || event.error === "interrupted") {
          return;
        }
        console.warn("SpeechSynthesis utterance error:", event);
        globalUtterance = null;
        if (currentOnEndCallback) {
          const cb = currentOnEndCallback;
          currentOnStartCallback = null;
          currentOnEndCallback = null;
          currentOnErrorCallback = null;
          cb();
        }
        onError?.(event);
      };

      // Anchor globally to prevent Android V8 garbage collection mid-utterance
      globalUtterance = utterance;
      (window as any).__activeUtterance = utterance;

      synth.speak(utterance);
    } catch (e) {
      console.warn("synth.speak failed:", e);
      onError?.(e);
    }
  };

  // Start speaking after tiny delay so previous cancellations settle
  setTimeout(() => {
    speakNextChunk();
  }, 20);
  return true;
};

/**
 * Main public entry point to play text-to-speech.
 * Multi-layer fallback ladder:
 * 1. Native Android TTS Plugin on Capacitor native mobile (Google Speech Services engine)
 * 2. Standard Web SpeechSynthesis on Web browsers (Chrome, Edge, Safari, Firefox)
 * 3. Fallback audio stream where supported
 */
export const playTextToSpeech = ({ text, language, onStart, onEnd, onError }: SpeakOptions): void => {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return;
  }

  const config = langCodeMap[language] || langCodeMap.en;
  const chunks = splitIntoSpeechChunks(text);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  // 1. Try Native Android TTS first if running on native mobile app (Capacitor)
  if (Capacitor.isNativePlatform()) {
    initNativeListeners();
    currentOnStartCallback = onStart || null;
    currentOnEndCallback = onEnd || null;
    currentOnErrorCallback = onError || null;

    NativeTTS.speak({
      text: cleaned,
      lang: config.nativeLang,
      rate: 0.9,
    })
      .then((res) => {
        console.log("NativeTTS speak queued successfully:", res);
        onStart?.();
      })
      .catch((nativeErr) => {
        console.warn("NativeTTS failed or language unsupported, falling back to audio stream:", nativeErr);
        fallbackToAudioStreamOrWeb();
      });
    return;
  }

  // 2. On Web browsers, use Web SpeechSynthesis as the primary, standards-compliant engine
  const synthOk = playViaSpeechSynthesis(chunks, config.speechLang, onStart, onEnd, (synthErr) => {
    console.warn("SpeechSynthesis error on web:", synthErr);
    onError?.(synthErr);
  });

  if (!synthOk) {
    fallbackToAudioStreamOrWeb();
  }

  function fallbackToAudioStreamOrWeb() {
    const isOnline = typeof navigator === "undefined" || navigator.onLine !== false;

    // High-fidelity audio stream fallback (only on native platforms where Google Translate is not CORS-blocked)
    if (isOnline && Capacitor.isNativePlatform()) {
      try {
        const streamOk = playViaAudioStream(
          chunks,
          config.gLang,
          onStart,
          onEnd,
          (streamErr) => {
            console.warn("Audio stream playback failed, trying Web Speech Synthesis:", streamErr);
            const synthOk = playViaSpeechSynthesis(chunks, config.speechLang, onStart, onEnd, onError);
            if (!synthOk) {
              onError?.(streamErr);
            }
          }
        );
        if (streamOk) return;
      } catch (e) {
        console.warn("playViaAudioStream threw:", e);
      }
    }

    const synthOk = playViaSpeechSynthesis(chunks, config.speechLang, onStart, onEnd, onError);
    if (!synthOk) {
      onError?.(new Error("Text-to-speech not supported on this device"));
    }
  }
};
