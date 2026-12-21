Kiddy Learn

Kiddy Learn ist eine spielerische Lernplattform von Pad To Home Studios. Die Startseite ist eine Lernwelt mit einem aufeinander aufbauenden Lernpfad, kein Dashboard.

Enthalten

•	Lernpfade mit Lektionen, Erklärungen, Beispielen und Quizfragen
•	Mathematik, Deutsch, Englisch und Biologie als Startfächer
•	Freischaltung der nächsten Station nach Abschluss der vorherigen Lektion
•	XP, Level und lokal gespeicherter Fortschritt
•	Figuren: Kiddy, Fynn, Professor Owl und Mira
•	Karteikarten sowie Foto-Upload an den KI-Tutor
•	Responsive Darstellung für iPad, Mobilgeräte und Desktop
•	Lernpfade und Quizze funktionieren ohne KI-Schlüssel offline

Vercel-KI einrichten

Das Backend nutzt eine OpenAI-kompatible Chat-Completions-API. In Vercel unter Project Settings → Environment Variables eintragen:

•	AI_API_KEY: API-Schlüssel des gewünschten Anbieters
•	AI_BASE_URL: API-Basisadresse, z. B. https://api.openai.com/v1
•	AI_MODEL: Modellname des Anbieters

Die alten Variablen OPENAI_API_KEY und OPENAI_MODEL werden als Fallback weiter akzeptiert. Schlüssel niemals in index.html eintragen.

Nicht jeder kompatible Anbieter unterstützt Bild-Eingaben. Die Fotoanalyse erfordert ein Vision-fähiges Modell. PDF-Import ist in dieser Version noch nicht enthalten.