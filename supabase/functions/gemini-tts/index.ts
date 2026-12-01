// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const GEMINI_INTERACTIONS_URL =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

serve(async (req: any) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY is not configured" }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const body = await req.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const voice = typeof body?.voice === "string" && body.voice ? body.voice : "Kore";

    if (!text) {
      return new Response(
        JSON.stringify({ error: "Text cannot be empty" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Cap input length per request to keep latency fast for voice playback
    const truncatedText = text.slice(0, 3000);

    const geminiResp = await fetch(GEMINI_INTERACTIONS_URL, {
      method: "POST",
      headers: {
        "x-goog-api-key": GEMINI_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "user_input",
            content: [
              {
                type: "text",
                text: truncatedText,
                annotations: [
                  {
                    type: "speech_metadata",
                    style: "warm, clear, and helpful agricultural advisor",
                  },
                ],
              },
            ],
          },
        ],
        response_format: {
          type: "audio",
        },
        generation_config: {
          speech_config: [{ voice }],
        },
      }),
    });

    if (!geminiResp.ok) {
      const errText = await geminiResp.text().catch(() => "");
      console.error("Gemini TTS error:", geminiResp.status, errText);
      return new Response(
        JSON.stringify({
          error: "Gemini TTS generation failed",
          status: geminiResp.status,
        }),
        {
          status: geminiResp.status === 429 ? 429 : 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await geminiResp.json();
    const steps = Array.isArray(data?.steps) ? data.steps : [];
    let audioPart: any = null;

    for (const step of steps) {
      if (step?.type === "model_output" && Array.isArray(step?.content)) {
        for (const part of step.content) {
          if (part?.type === "audio" && typeof part?.data === "string") {
            audioPart = part;
          }
        }
      }
    }

    if (!audioPart?.data) {
      return new Response(
        JSON.stringify({ error: "No audio returned by Gemini TTS" }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        audio: audioPart.data,
        mimeType: audioPart.mime_type || "audio/wav",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("gemini-tts edge function error:", err);
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
