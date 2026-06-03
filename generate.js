// Vercel serverless function — proxies requests to the Anthropic Messages API.
// The API key stays on the server (env var) and is never exposed to the browser.
//
// Set these in Vercel → Project → Settings → Environment Variables:
//   ANTHROPIC_API_KEY   (required)  your key from console.anthropic.com
//   ANTHROPIC_MODEL     (optional)  defaults to claude-sonnet-4-6

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });
  }

  // Vercel parses JSON bodies automatically, but be defensive.
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const prompt = body?.prompt;
  const maxTokens = Math.min(Number(body?.max_tokens) || 1500, 4000);

  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing 'prompt' in request body." });
  }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await r.json();
    if (!r.ok || data?.error) {
      const msg = data?.error?.message || `Anthropic request failed (status ${r.status}).`;
      return res.status(r.status || 500).json({ error: msg });
    }

    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: e?.message || "Unexpected server error." });
  }
}
