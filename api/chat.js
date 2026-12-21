// Kiddy Learn provider-configurable OpenAI-compatible API proxy.
// Users can supply provider, API key, Base URL and model in app settings.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const body = req.body || {};
    if (typeof body.message !== "string" || !body.message.trim()) return res.status(400).json({ error: "Bitte gib eine Lernfrage ein." });
    const cfg = body.config || {};
    const key = String(cfg.apiKey || process.env.AI_API_KEY || process.env.OPENAI_API_KEY || "").trim();
    let base = String(cfg.baseUrl || process.env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
    const model = String(cfg.model || process.env.AI_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini").trim();
    if (!key) return res.status(400).json({ error: "API-Key fehlt. Öffne Einstellungen und trage deinen Key ein." });
    if (!model) return res.status(400).json({ error: "Modellname fehlt." });
    base = base.replace(/\/v1\/chat\/completions$/i, "/v1").replace(/\/chat\/completions$/i, "").replace(/\/+$/, "");
    let url;
    try { url = new URL(base); } catch { return res.status(400).json({ error: "Base-URL ungültig. Beispiel: https://api.openai.com/v1" }); }
    if (url.protocol !== "https:") return res.status(400).json({ error: "Base-URL muss https:// verwenden." });
    if (url.username || url.password || url.search || url.hash) return res.status(400).json({ error: "Base-URL darf keine Zugangsdaten, Query-Parameter oder Fragmente enthalten." });
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host === "0.0.0.0" || host === "127.0.0.1" || host === "::1" || host.startsWith("10.") || host.startsWith("192.168.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host)) return res.status(400).json({ error: "Lokale oder private Netzwerkadressen sind nicht erlaubt." });
    const files = Array.isArray(body.attachments) ? body.attachments : [];
    if (files.length > 6) return res.status(400).json({ error: "Maximal sechs Dateien pro Anfrage." });
    const content = [{ type: "text", text: body.message.trim() }];
    for (const file of files) {
      if (!file || typeof file.data !== "string" || file.data.length > 5800000) throw new Error("Ungültiger oder zu großer Anhang.");
      if (file.type === "image" && /^data:image\/(png|jpe?g|webp);base64,/.test(file.data)) content.push({ type: "image_url", image_url: { url: file.data, detail: "high" } });
      else throw new Error("Dateiformat nicht unterstützt. Bitte JPG, PNG oder WEBP verwenden.");
    }
    const profile = body.profile || {};
    const system = "Du bist Kiddy, ein freundlicher, geduldiger Lerncoach für Schülerinnen und Schüler. Erkläre altersgerecht auf Deutsch in kleinen Schritten. Beschäme niemanden. Zeige Lösungswege, Beispiele und Verständnisfragen. Erstelle auf Wunsch strukturierte Lernpfade, Lektionen, Quizfragen und Karteikarten. Erfinde keine Inhalte, die im Material nicht erkennbar sind. Fach: " + (profile.subject || "nicht angegeben") + ".";
    const headers = { "Authorization": "Bearer " + key, "Content-Type": "application/json" };
    if (host === "openrouter.ai") { headers["HTTP-Referer"] = "https://kiddy-learn-fu2q.vercel.app"; headers["X-Title"] = "Kiddy Learn"; }
    const upstream = await fetch(url.toString().replace(/\/+$/, "") + "/chat/completions", { method: "POST", headers, body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content }] }) });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("AI provider error", upstream.status, result);
      const detail = result && result.error && (result.error.message || result.error);
      return res.status(502).json({ error: "Anbieter-Fehler " + upstream.status + ": " + (typeof detail === "string" ? detail.slice(0, 280) : "Base-URL, Modell und API-Key prüfen.") });
    }
    const reply = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    if (Array.isArray(reply)) return res.status(200).json({ reply: reply.filter(x => x && x.type === "text").map(x => x.text).join("\n") || "Nicht-textuelle Antwort erhalten." });
    return res.status(200).json({ reply: typeof reply === "string" ? reply : "Ich konnte gerade keine Antwort lesen." });
  } catch (error) { console.error("Kiddy API error:", error); return res.status(400).json({ error: error.message || "Anfrage konnte nicht verarbeitet werden." }); }
};