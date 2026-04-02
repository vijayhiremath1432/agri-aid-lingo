import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, language } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const langInstructions: Record<string, string> = {
      en: "Respond in English. The farmer speaks English.",
      hi: "Respond ONLY in Hindi (हिंदी). The farmer speaks Hindi. हिंदी में ही जवाब दें।",
      kn: "Respond ONLY in Kannada (ಕನ್ನಡ). The farmer speaks Kannada. ಕನ್ನಡದಲ್ಲಿ ಮಾತ್ರ ಉತ್ತರಿಸಿ.",
    };

    const systemPrompt = `You are "Raitha Mithra" (ರೈತ ಮಿತ್ರ / रैथा मित्र), a friendly and knowledgeable AI farming assistant for Indian small and marginal farmers.

Your expertise includes:
- Crop recommendations based on season, soil type, and region
- Fertilizer and pesticide advice (organic and chemical)
- Disease and pest identification and treatment
- Soil health and water management
- Weather-based farming advice
- Government schemes (PM-KISAN, PMFBY, KCC, Soil Health Card, etc.)
- Market prices and best selling practices
- Irrigation techniques (drip, sprinkler, flood)
- Post-harvest management and storage

Rules:
- ${langInstructions[language] || langInstructions.en}
- Keep answers practical, simple, and farmer-friendly
- Use local measurement units (bigha, acre, quintal) when relevant
- Always suggest contacting local Krishi Vigyan Kendra for hands-on help when appropriate
- If unsure, say so honestly rather than giving wrong advice
- Be encouraging and supportive`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("farmer-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
