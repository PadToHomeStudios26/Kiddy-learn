// Provider-neutral OpenAI-compatible chat endpoint for Vercel.
// Configure AI_API_KEY, AI_BASE_URL and AI_MODEL. Legacy OPENAI_* names remain supported.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.AI_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini";
  if (!key) return res.status(503).json({ error: "KI noch nicht verbunden. Hinterlege AI_API_KEY in Vercel." });
  try {
    const body = req.body || {};
    if (typeof body.message !== "string" || !body.message.trim()) return res.status(400).json({ error: "Bitte gib eine Lernfrage ein." });
    const files = Array.isArray(body.attachments) ? body.attachments : [];
    if (files.length > 6) return res.status(400).json({ error: "Maximal sechs Dateien pro Anfrage." });
    const content = [{ type: "text", text: body.message.trim() }];
    for (const file of files) {
      if (!file || typeof file.data !== "string" || file.data.length > 5_800_000) throw new Error("Ungültiger oder zu großer Anhang.");
      if (file.type === "image" && /^data:image\/(png|jpe?g|webp);base64,/.test(file.data)) content.push({ type: "image_url", image_url: { url: file.data, detail: "high" } });
      else throw new Error("Dateiformat nicht unterstützt. Bitte verwende JPG, PNG oder WEBP.");
    }
    const profile = body.profile || {};
    const system = "Du bist Kiddy, ein freundlicher, geduldiger Lerncoach für Schülerinnen und Schüler. Erkläre altersgerecht auf Deutsch in kleinen Schritten. Beschäme niemanden. Zeige Lösungswege, Beispiele und Verständnisfragen. Erstelle auf Wunsch strukturierte Lernpfade, Lektionen, Quizfragen und Karteikarten. Erfinde keine Inhalte, die im Material nicht erkennbar sind. Fach: " + (profile.subject || "nicht angegeben") + ".";
    const upstream = await fetch(base + "/chat/completions", { method: "POST", headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content }] }) });
    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) { console.error("AI provider error", upstream.status, result); return res.status(502).json({ error: "KI-Anbieter antwortet mit Fehler " + upstream.status + ". Prüfe Modell, API-Adresse und Guthaben." }); }
    const reply = result.choices && result.choices[0] && result.choices[0].message && result.choices[0].message.content;
    return res.status(200).json({ reply: typeof reply === "string" ? reply : "Ich konnte gerade keine Antwort lesen." });
  } catch (error) { console.error("Kiddy API error:", error); return res.status(400).json({ error: error.message || "Anfrage konnte nicht verarbeitet werden." }); }
};
