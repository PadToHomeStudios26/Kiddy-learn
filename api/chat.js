const OpenAI = require("openai");

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({ error: "Der KI-Schlüssel fehlt. OPENAI_API_KEY in Vercel eintragen." });

  try {
    const { message, images = [], profile = {} } = req.body || {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Bitte gib eine Frage ein." });
    }
    if (!Array.isArray(images) || images.length > 6) {
      return res.status(400).json({ error: "Es sind maximal sechs Bilder erlaubt." });
    }

    const profileContext = [
      profile.grade ? `Klassenstufe: ${profile.grade}` : "",
      profile.schoolType ? `Schulform: ${profile.schoolType}` : "",
      profile.subjects ? `Fächer: ${profile.subjects}` : "",
      profile.learningStyle ? `Lernstil: ${profile.learningStyle}` : ""
    ].filter(Boolean).join("; ");

    const content = [
      { type: "input_text", text: message.trim() },
      ...images.map((url) => {
        if (typeof url !== "string" || !/^data:image\/(png|jpe?g|webp);base64,/.test(url)) {
          throw new Error("Ungültiges Bildformat.");
        }
        if (url.length > 7_000_000) throw new Error("Ein Bild ist zu groß.");
        return { type: "input_image", image_url: url, detail: "high" };
      })
    ];

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      instructions: `Du bist Kiddy, ein freundlicher, geduldiger KI-Lerncoach für Schülerinnen und Schüler. Erkläre altersgerecht, klar und in kleinen Schritten. Beschäme niemanden. Gib nicht einfach nur Lösungen, sondern erkläre den Lösungsweg und stelle bei Bedarf eine kurze Verständnisfrage. Bei Fotos: Lies nur, was tatsächlich erkennbar ist; kennzeichne Unsicherheiten und erfinde keinen Text. Erstelle auf Wunsch Zusammenfassungen, Karteikarten und Quizfragen. Profilkontext: ${profileContext || "Nicht angegeben"}. Antworte auf Deutsch, sofern die Frage nicht eine andere Sprache verlangt.`,
      input: [{ role: "user", content }]
    });

    return res.status(200).json({ reply: response.output_text || "Ich konnte gerade keine Antwort formulieren." });
  } catch (error) {
    console.error("Kiddy API error:", error);
    return res.status(500).json({ error: "Die KI-Anfrage ist fehlgeschlagen. Bitte versuche es erneut." });
  }
};
