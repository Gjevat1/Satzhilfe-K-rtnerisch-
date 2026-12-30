export default {
  async fetch(request, env) {
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json" };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/api/generate") return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: cors });
    if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({ error: "Server key missing" }), { status: 503, headers: cors });
    const body = await request.json().catch(() => ({}));
    const prompt = String(body.prompt || "").slice(0, 30000);
    const model = String(env.GEMINI_MODEL || "gemini-flash-lite-latest");
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.65 } })
    });
    const data = await upstream.json().catch(() => ({}));
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim() || "";
    return new Response(JSON.stringify({ text }), { status: upstream.ok ? 200 : upstream.status, headers: cors });
  }
};
