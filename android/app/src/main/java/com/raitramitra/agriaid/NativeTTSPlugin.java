package com.raitramitra.agriaid;

import android.content.Context;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@CapacitorPlugin(name = "NativeTTS")
public class NativeTTSPlugin extends Plugin {
    private static final String TAG = "NativeTTSPlugin";
    private TextToSpeech tts;
    private boolean isInitialized = false;
    private String firstUtteranceId = null;
    private String lastUtteranceId = null;

    @Override
    public void load() {
        super.load();
        initTTS();
    }

    private void initTTS() {
        Context context = getContext();
        TextToSpeech.OnInitListener listener = new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int status) {
                if (status == TextToSpeech.SUCCESS) {
                    isInitialized = true;
                    Log.d(TAG, "TTS initialized successfully");
                    setupUtteranceListener();
                } else {
                    isInitialized = false;
                    Log.w(TAG, "TTS initialization failed with status: " + status);
                }
            }
        };

        // Try initializing with Google TTS engine first, then fallback to default
        try {
            tts = new TextToSpeech(context, listener, "com.google.android.tts");
        } catch (Exception e) {
            Log.w(TAG, "Failed to initialize Google TTS engine, using default", e);
            try {
                tts = new TextToSpeech(context, listener);
            } catch (Exception ex) {
                Log.e(TAG, "Failed to initialize default TTS engine", ex);
            }
        }
    }

    private void setupUtteranceListener() {
        if (tts == null) return;
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                if (utteranceId != null && utteranceId.equals(firstUtteranceId)) {
                    JSObject ret = new JSObject();
                    ret.put("utteranceId", utteranceId);
                    notifyListeners("onStart", ret);
                }
            }

            @Override
            public void onDone(String utteranceId) {
                if (utteranceId != null && utteranceId.equals(lastUtteranceId)) {
                    JSObject ret = new JSObject();
                    ret.put("utteranceId", utteranceId);
                    notifyListeners("onDone", ret);
                }
            }

            @Override
            public void onError(String utteranceId) {
                if (utteranceId != null && utteranceId.equals(lastUtteranceId)) {
                    JSObject ret = new JSObject();
                    ret.put("utteranceId", utteranceId);
                    ret.put("error", "Speech playback error");
                    notifyListeners("onError", ret);
                }
            }
        });
    }

    /**
     * Splits long text into chunks of <= maxChunkSize characters on sentence or word boundaries.
     * Prevents Android's TextToSpeechService "Text too long: XXXX chars" error.
     */
    private List<String> splitText(String text, int maxChunkSize) {
        List<String> chunks = new ArrayList<>();
        if (text == null || text.trim().isEmpty()) return chunks;

        String[] sentences = text.split("(?<=[.!?।॥\\n])\\s+");
        StringBuilder current = new StringBuilder();

        for (String sentence : sentences) {
            if (current.length() + sentence.length() + 1 <= maxChunkSize) {
                if (current.length() > 0) current.append(" ");
                current.append(sentence);
            } else {
                if (current.length() > 0) {
                    chunks.add(current.toString().trim());
                    current.setLength(0);
                }
                if (sentence.length() <= maxChunkSize) {
                    current.append(sentence);
                } else {
                    String[] words = sentence.split("\\s+");
                    for (String word : words) {
                        if (current.length() + word.length() + 1 <= maxChunkSize) {
                            if (current.length() > 0) current.append(" ");
                            current.append(word);
                        } else {
                            if (current.length() > 0) {
                                chunks.add(current.toString().trim());
                                current.setLength(0);
                            }
                            current.append(word);
                        }
                    }
                }
            }
        }
        if (current.length() > 0) {
            chunks.add(current.toString().trim());
        }
        return chunks;
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text");
        String lang = call.getString("lang", "en");
        Double rate = call.getDouble("rate", 0.9);

        if (text == null || text.trim().isEmpty()) {
            call.reject("Empty text");
            return;
        }

        if (tts == null || !isInitialized) {
            initTTS();
            call.reject("TTS not initialized");
            return;
        }

        Locale locale;
        if ("kn".equalsIgnoreCase(lang) || "kn-IN".equalsIgnoreCase(lang)) {
            locale = Locale.forLanguageTag("kn-IN");
        } else if ("hi".equalsIgnoreCase(lang) || "hi-IN".equalsIgnoreCase(lang)) {
            locale = Locale.forLanguageTag("hi-IN");
        } else {
            locale = Locale.forLanguageTag("en-IN");
        }

        int avail = tts.isLanguageAvailable(locale);
        if (avail == TextToSpeech.LANG_MISSING_DATA || avail == TextToSpeech.LANG_NOT_SUPPORTED) {
            Log.w(TAG, "Language not supported by native TTS: " + locale);
            call.reject("LANG_NOT_SUPPORTED");
            return;
        }

        tts.setLanguage(locale);
        selectBestNeuralVoice(locale);
        tts.setPitch(1.0f);
        tts.setSpeechRate(rate != null ? rate.floatValue() : 0.95f);

        // Split text into chunks of <= 800 characters to prevent Android's buffer limit error
        List<String> chunks = splitText(text, 800);
        if (chunks.isEmpty()) {
            JSObject ret = new JSObject();
            ret.put("success", true);
            call.resolve(ret);
            return;
        }

        String baseId = "tts_" + System.currentTimeMillis();
        firstUtteranceId = baseId + "_0";
        lastUtteranceId = baseId + "_" + (chunks.size() - 1);

        boolean allQueued = true;
        for (int i = 0; i < chunks.size(); i++) {
            String chunkId = baseId + "_" + i;
            Bundle params = new Bundle();
            params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, chunkId);
            int queueMode = (i == 0) ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD;
            int result = tts.speak(chunks.get(i), queueMode, params, chunkId);
            if (result != TextToSpeech.SUCCESS) {
                Log.w(TAG, "tts.speak failed on chunk " + i + " with code " + result);
                allQueued = false;
                break;
            }
        }

        if (allQueued) {
            JSObject ret = new JSObject();
            ret.put("success", true);
            ret.put("utteranceId", lastUtteranceId);
            ret.put("chunksCount", chunks.size());
            call.resolve(ret);
        } else {
            tts.stop();
            call.reject("Speak failed");
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) {
            tts.stop();
        }
        firstUtteranceId = null;
        lastUtteranceId = null;
        JSObject ret = new JSObject();
        ret.put("success", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void isLanguageAvailable(PluginCall call) {
        String lang = call.getString("lang", "en");
        if (tts == null || !isInitialized) {
            JSObject ret = new JSObject();
            ret.put("available", false);
            call.resolve(ret);
            return;
        }

        Locale locale;
        if ("kn".equalsIgnoreCase(lang) || "kn-IN".equalsIgnoreCase(lang)) {
            locale = Locale.forLanguageTag("kn-IN");
        } else if ("hi".equalsIgnoreCase(lang) || "hi-IN".equalsIgnoreCase(lang)) {
            locale = Locale.forLanguageTag("hi-IN");
        } else {
            locale = Locale.forLanguageTag("en-IN");
        }

        int avail = tts.isLanguageAvailable(locale);
        boolean available = (avail >= TextToSpeech.LANG_AVAILABLE);
        JSObject ret = new JSObject();
        ret.put("available", available);
        call.resolve(ret);
    }

    private void selectBestNeuralVoice(Locale targetLocale) {
        if (tts == null) return;
        try {
            java.util.Set<Voice> voices = tts.getVoices();
            if (voices == null || voices.isEmpty()) return;

            Voice bestVoice = null;
            int bestScore = -1;

            for (Voice voice : voices) {
                if (voice == null || voice.getLocale() == null) continue;
                if (!voice.getLocale().getLanguage().equalsIgnoreCase(targetLocale.getLanguage())) continue;

                java.util.Set<String> features = voice.getFeatures();
                if (features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                    continue;
                }

                int score = 0;
                if (voice.getLocale().getCountry().equalsIgnoreCase(targetLocale.getCountry())) {
                    score += 100;
                }
                int quality = voice.getQuality();
                if (quality >= Voice.QUALITY_VERY_HIGH) {
                    score += 60;
                } else if (quality >= Voice.QUALITY_HIGH) {
                    score += 40;
                } else if (quality >= Voice.QUALITY_NORMAL) {
                    score += 20;
                }

                String name = voice.getName() != null ? voice.getName().toLowerCase(Locale.ROOT) : "";
                if (name.contains("network") || name.contains("neural") || name.contains("wavenet")) {
                    score += 15;
                }

                if (score > bestScore) {
                    bestScore = score;
                    bestVoice = voice;
                }
            }

            if (bestVoice != null) {
                tts.setVoice(bestVoice);
                Log.d(TAG, "Selected voice: " + bestVoice.getName() + " (quality=" + bestVoice.getQuality() + ")");
            }
        } catch (Exception e) {
            Log.w(TAG, "Could not select neural voice, using default locale voice", e);
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            try {
                tts.stop();
                tts.shutdown();
            } catch (Exception ignored) {}
        }
        super.handleOnDestroy();
    }
}
