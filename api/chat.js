
// Kiddy Learn - Universal AI API Proxy
// Supports OpenAI-compatible providers such as Groq,
// OpenAI, OpenRouter, Together AI and other providers.

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : (req.body || {});

    if (!body.message || typeof body.message !== "string" || !body.message.trim()) {
      return res.status(400).json({
        error: "Bitte gib eine Lernfrage ein."
      });
    }

    const cfg = body.config || {};

    const key = String(
      cfg.apiKey ||
      process.env.AI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      ""
    ).trim();

    let base = String(
      cfg.baseUrl ||
      process.env.AI_BASE_URL ||
      "https://api.openai.com/v1"
    ).trim();

    const model = String(
      cfg.model ||
      process.env.AI_MODEL ||
      process.env.OPENAI_MODEL ||
      "gpt-4o-mini"
    ).trim();

    if (!key) {
      return res.status(400).json({
        error: "API-Key fehlt. Bitte überprüfe deine Einstellungen."
      });
    }

    if (!model) {
      return res.status(400).json({
        error: "Modellname fehlt."
      });
    }

    // Normalize endpoint
    base = base.replace(/\/+$/, "");
    base = base.replace(/\/chat\/completions$/i, "");
    base = base.replace(/\/+$/, "");

    let parsed;

    try {
      parsed = new URL(base);
    } catch (error) {
      return res.status(400).json({
        error: "Ungültige Base-URL. Beispiel: https://api.groq.com/openai/v1"
      });
    }

    if (parsed.protocol !== "https:") {
      return res.status(400).json({
        error: "Die Base-URL muss HTTPS verwenden."
      });
    }

    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      return res.status(400).json({
        error: "Bitte eine gültige Base-URL ohne Zugangsdaten verwenden."
      });
    }

    const endpoint = parsed.toString().replace(/\/+$/, "") + "/chat/completions";

    // Build message content
    const content = [
      {
        type: "text",
        text: body.message.trim()
      }
    ];

    const attachments = Array.isArray(body.attachments)
      ? body.attachments
      : [];

    if (attachments.length > 6) {
      return res.status(400).json({
        error: "Maximal sechs Dateien pro Anfrage."
      });
    }

    for (const file of attachments) {
      if (
        !file ||
        typeof file.data !== "string" ||
        file.data.length > 5800000
      ) {
        return res.status(400).json({
          error: "Ungültiger oder zu großer Anhang."
        });
      }

      if (
        file.type === "image" &&
        /^data:image\/(png|jpe?g|webp);base64,/i.test(file.data)
      ) {
        content.push({
          type: "image_url",
          image_url: {
            url: file.data,
            detail: "high"
          }
        });
      } else {
        return res.status(400).json({
          error: "Unterstützt werden JPG, PNG und WEBP."
        });
      }
    }

    const profile = body.profile || {};

    const system =
      "Du bist Kiddy, ein freundlicher und geduldiger Lerncoach. " +
      "Du erklärst altersgerecht auf Deutsch und in kleinen Schritten. " +
      "Du hilfst bei Hausaufgaben, Lernpfaden, Quizfragen und Erklärungen. " +
      "Beschäme niemals Lernende. Zeige Lösungswege und Beispiele. " +
      "Fach: " + String(profile.subject || "nicht angegeben") + ".";

    const headers = {
      "Authorization": "Bearer " + key,
      "Content-Type": "application/json"
    };

    if (parsed.hostname.toLowerCase() === "openrouter.ai") {
      headers["HTTP-Referer"] = "https://kiddy-learn-fu2q.vercel.app";
      headers["X-Title"] = "Kiddy Learn";
    }

    let upstream;

    try {
      upstream = await fetch(endpoint, {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(60000),
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: system
            },
            {
              role: "user",
              content
            }
          ]
        })
      });
    } catch (error) {
      console.error("Provider connection error:", error);

      return res.status(502).json({
        error: "Verbindung zum KI-Anbieter fehlgeschlagen. Bitte Base-URL und Internetverbindung prüfen."
      });
    }

    const result = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      const detail =
        result &&
        result.error &&
        (result.error.message || result.error);

      console.error("Provider response:", upstream.status, detail);

      return res.status(502).json({
        error:
          "KI-Anbieter meldet Fehler " +
          upstream.status +
          ": " +
          (typeof detail === "string"
            ? detail.slice(0, 300)
            : "Bitte Modell, API-Key und Base-URL überprüfen.")
      });
    }

    const reply =
      result &&
      result.choices &&
      result.choices[0] &&
      result.choices[0].message &&
      result.choices[0].message.content;

    if (typeof reply === "string") {
      return res.status(200).json({ reply });
    }

    if (Array.isArray(reply)) {
      const textReply = reply
        .filter(item => item && item.type === "text")
        .map(item => item.text || "")
        .join("\n");

      return res.status(200).json({
        reply: textReply || "Die KI hat eine nicht-textuelle Antwort geliefert."
      });
    }

    return res.status(502).json({
      error: "Der KI-Anbieter hat keine lesbare Antwort geliefert."
    });

  } catch (error) {
    console.error("Kiddy API error:", error);

    return res.status(500).json({
      error: "Interner Kiddy-Fehler: " +
        (error.message || "Unbekannter Fehler.")
    });
  }
};
