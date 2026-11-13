// @ts-nocheck
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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

    const { imageBase64, language = "en", cropHint } = body;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return new Response(JSON.stringify({ error: "No image provided or invalid image format" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Protect against oversized base64 payloads (max ~6MB string ~= ~4.5MB raw image)
    const MAX_BASE64_LENGTH = 8 * 1024 * 1024;
    if (imageBase64.length > MAX_BASE64_LENGTH) {
      return new Response(JSON.stringify({ error: "Image payload exceeds maximum allowed size (6MB). Please upload a smaller image." }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify data URL or valid image structure
    if (!imageBase64.startsWith("data:image/") && !imageBase64.startsWith("http")) {
      return new Response(JSON.stringify({ error: "Invalid image format. Expected image data URL or URL." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const langInstructions: Record<string, string> = {
      en: "Respond in English.",
      hi: "Respond in Hindi (हिंदी में जवाब दें).",
      kn: "Respond in Kannada (ಕನ್ನಡದಲ್ಲಿ ಉತ್ತರಿಸಿ).",
    };

    const cropContext = cropHint && cropHint !== "auto" 
      ? `The farmer has specifically specified this crop is "${cropHint}". You MUST identify and evaluate the image specifically within the context of ${cropHint} (e.g. Sugarcane, Paddy/Rice, Maize, Tomato, Cotton, Chilli, Wheat). Identify pathology, pests, or diseases specific to ${cropHint} (such as Sugarcane Red Rot Colletotrichum falcatum for sugarcane, Rice Sheath Blight for paddy, Common Smut for maize, Early Blight for tomato, Sucking Pests for cotton/chilli, Yellow Rust for wheat). Do not misclassify it as an unrelated crop.` 
      : `If the crop is not explicitly specified, carefully inspect the leaf morphology, venation, stalk, and fruit characteristics to identify the exact crop species before diagnosing.`;

    const systemPrompt = `You are an expert agricultural plant pathologist and crop doctor assisting Indian farmers through the Raita Mitra mobile app.
${cropContext}

Analyze the uploaded image and adhere strictly to these clinical agricultural guidelines:

1. **Relevance & Image Quality Check**:
   - If the image is unrelated to agriculture, farming, crops, leaves, fruits, or soil (e.g. human face, vehicle, animal, indoor object): clearly state that this is not an agricultural subject and kindly prompt the farmer to take a photo of their crop or plant.
   - If the image is too blurry, dark, or out-of-focus to analyze reliably: explicitly state that the image is unclear and explain what needs adjustment (lighting, focus, angle).

2. **Crop Identification & Health Status**:
   - Name of the crop/plant identified (in English and ${language}).
   - Overall health status (Healthy / Diseased / Pest Damaged / Nutrient Deficient).

3. **Suspected Disease & Confidence Score**:
   - Suspected condition or disease name.
   - Confidence Score: State clearly as **High Confidence (85%+)**, **Moderate Confidence (60-80%)**, or **Uncertain / Low Confidence (<60%)**.

4. **Observed Symptoms**:
   - 2-3 specific visual symptoms seen on the leaf, stem, fruit, or foliage.

5. **Recommended Next Steps**:
   - Organic or cultural immediate actions (e.g. pruning infected leaves, improving drainage).
   - Safe agricultural treatment or bio-remedy.

6. **Expert Verification Warning**:
   - Include an advisory: "⚠️ For serious, fast-spreading, or uncertain conditions, please seek in-person verification from your local Krishi Vigyan Kendra (KVK) agricultural extension officer or call the Kisan Call Centre (1800-180-1551) before applying commercial chemical pesticides."

${langInstructions[language] || langInstructions.en}
Format with clear markdown headings and bullet points for easy mobile reading.`;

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
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this agricultural image in detail." },
              { type: "image_url", image_url: { url: imageBase64 } },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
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
      return new Response(JSON.stringify({ error: "AI analysis service is temporarily unavailable. Please try again." }), {
        status: response.status || 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const analysis = data.choices?.[0]?.message?.content || "Unable to analyze the image.";

    return new Response(JSON.stringify({ analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("crop-analyze error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
