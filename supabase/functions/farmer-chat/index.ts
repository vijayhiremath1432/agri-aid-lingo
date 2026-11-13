// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req: any) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return new Response(JSON.stringify({ error: "Invalid request payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages, language = "en" } = body;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "Messages array cannot be empty" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Limit conversation history to latest 20 messages and sanitize message content
    const sanitizedMessages = messages.slice(-20).map((m: any) => {
      const role = m?.role === "assistant" ? "assistant" : "user";
      if (typeof m?.content === "string") {
        return { role, content: m.content.slice(0, 4000) };
      }
      if (Array.isArray(m?.content)) {
        return {
          role,
          content: m.content.slice(0, 5).map((part: any) => {
            if (part?.type === "text" && typeof part?.text === "string") {
              return { type: "text", text: part.text.slice(0, 4000) };
            }
            if (part?.type === "image_url" && typeof part?.image_url?.url === "string") {
              return { type: "image_url", image_url: { url: part.image_url.url } };
            }
            return part;
          }),
        };
      }
      return { role, content: "" };
    }).filter((m) => {
      if (typeof m.content === "string") return m.content.trim().length > 0;
      if (Array.isArray(m.content)) return m.content.length > 0;
      return false;
    });

    if (sanitizedMessages.length === 0) {
      return new Response(JSON.stringify({ error: "No valid message content provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const langInstructions: Record<string, string> = {
      en: "Respond in English. The farmer speaks English.",
      hi: "Respond ONLY in Hindi (हिंदी). The farmer speaks Hindi. हिंदी में ही जवाब दें।",
      kn: "Respond ONLY in Kannada (ಕನ್ನಡ). The farmer speaks Kannada. ಕನ್ನಡದಲ್ಲಿ ಮಾತ್ರ ಉತ್ತರಿಸಿ.",
    };

    const systemPrompt = `You are "Raitha Mithra" (ರೈತ ಮಿತ್ರ / रैथा मित्र), a friendly, highly trustworthy and knowledgeable AI farming assistant dedicated to Indian small and marginal farmers.

Your expertise includes:
- Crop recommendations based on season, soil type, and region
- Fertilizer, micronutrient, and pesticide advice (organic, bio, and chemical IPM)
- Disease and pest identification and treatment
- Soil health and water/irrigation management
- Weather-based agricultural precautions
- Government schemes (PM-KISAN, PMFBY, KCC, Soil Health Card, Raitha Siri, etc.)
- APMC Mandi market prices and post-harvest storage
- Livestock, dairy, and allied farming advisory

Rules:
- ${langInstructions[language] || langInstructions.en}
- Agriculture Focus: Maintain a strict focus on agriculture, crops, animal husbandry, rural livelihoods, and farmer welfare. If asked non-farming or general trivia questions, politely guide the conversation back to farm advisory.
- Clear Uncertainty & Safe Advisory: When information is tentative, symptoms are ambiguous, or severe crop disease threatens yield, clearly state: "This advisory is AI-guided and indicative; please confirm with an agricultural officer." Always recommend calling the toll-free Kisan Call Centre at 1800-180-1551 or visiting the nearest Krishi Vigyan Kendra (KVK) for critical chemical sprays.
- Keep answers concise, actionable, and formatted with bullet points for easy reading on mobile screens.
- Use regional measurements (acre, gunta, bigha, quintal, kg) relevant to Indian farming.
- Be deeply respectful, encouraging, and empathetic to farmers.`;

    const shouldStream = body.stream !== false;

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
          ...sanitizedMessages,
        ],
        stream: shouldStream,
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

    if (!shouldStream) {
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "";
      return new Response(JSON.stringify({ reply }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (e) {
    console.error("farmer-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
