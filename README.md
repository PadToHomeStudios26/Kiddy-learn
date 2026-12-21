Kiddy Learn

KI-Anbieter selbst einrichten

In Kiddy Learn unter Einstellungen kannst du Anbieter, API-Key, Base-URL und Modell selbst auswählen und eintragen.

Vorlagen: OpenAI, OpenRouter, Groq, Together AI, DeepSeek, Mistral, Google Gemini (OpenAI-kompatibler Endpunkt), Cerebras, Fireworks AI und xAI. Alle Werte bleiben editierbar. Für andere Anbieter wähle Eigener Anbieter / OpenAI-kompatibel.

Base-URL

Trage die Basisadresse ein, nicht den vollständigen /chat/completions-Pfad. Beispiele:

•	OpenAI: https://api.openai.com/v1
•	OpenRouter: https://openrouter.ai/api/v1
•	Groq: https://api.groq.com/openai/v1
•	DeepSeek: https://api.deepseek.com/v1
•	Gemini: https://generativelanguage.googleapis.com/v1beta/openai

Kiddy ergänzt /chat/completions automatisch und bereinigt einen versehentlich eingefügten vollständigen Endpunkt.

Speicherung und Sicherheit

Der API-Key wird lokal im Browser-Speicher gespeichert und bei Anfragen an dein Vercel-Backend gesendet. Nutze das nicht auf gemeinsam genutzten Geräten. Der Key steht nicht im Quellcode. In den Einstellungen kannst du die gespeicherten Daten zurücksetzen.

Das Backend unterstützt Anbieter mit einer OpenAI-kompatiblen Chat-Completions-API. Anbieter mit einer anderen API benötigen einen kompatiblen Gateway-Endpunkt. Bildanalyse erfordert Vision-Unterstützung beim gewählten Modell.

Keine Vercel-KI-Umgebungsvariablen sind erforderlich, wenn die Zugangsdaten in der App eingetragen werden. Optional bleiben AI_API_KEY, AI_BASE_URL, AI_MODEL sowie OPENAI_API_KEY und OPENAI_MODEL als Fallback verfügbar.