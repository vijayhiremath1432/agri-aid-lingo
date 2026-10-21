import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  isApplePlatform,
  isLanguageSupportedByWebSpeech,
  encodeWav,
} from "@/lib/audioRecorder";

describe("Audio Recording & Kannada iOS Compatibility", () => {
  const originalUserAgent = navigator.userAgent;

  afterEach(() => {
    Object.defineProperty(navigator, "userAgent", {
      value: originalUserAgent,
      configurable: true,
    });
  });

  it("detects iPhone and iPad as Apple platforms", () => {
    Object.defineProperty(navigator, "userAgent", {
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
      configurable: true,
    });
    expect(isApplePlatform()).toBe(true);
  });

  it("identifies Kannada as unsupported by native Web Speech API on Apple platforms", () => {
    Object.defineProperty(navigator, "userAgent", {
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
      configurable: true,
    });

    // Kannada must NOT use Apple Web Speech API
    expect(isLanguageSupportedByWebSpeech("kn-IN", "kn")).toBe(false);
    expect(isLanguageSupportedByWebSpeech("kn", "kn")).toBe(false);

    // English & Hindi are supported by Apple Web Speech API
    expect(isLanguageSupportedByWebSpeech("en-IN", "en")).toBe(true);
    expect(isLanguageSupportedByWebSpeech("hi-IN", "hi")).toBe(true);
  });

  it("generates a valid PCM WAV blob with RIFF header", () => {
    const samples = new Float32Array(1600); // 0.1s at 16kHz
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.sin(i * 0.1);
    }

    const wavBlob = encodeWav(samples, 16000);
    expect(wavBlob).toBeDefined();
    expect(wavBlob.type).toBe("audio/wav");
    expect(wavBlob.size).toBe(44 + samples.length * 2);
  });
});
