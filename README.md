# Kiddy Learn · Pad To Home Studios

Kiddy Learn ist eine responsive Lern-App mit animiertem Katzen-Maskottchen, Lernpfad, Quizzen, XP/Leveln, Profil, Foto-Upload und optionalem KI-Lerncoach.

## Dateien
- `index.html`: komplette Browser-App. Lernpfad, Quiz, Fortschritt und Profil funktionieren lokal.
- `api/chat.js`: sichere serverseitige KI-Route für Text- und Bildanfragen.
- `package.json`: OpenAI-SDK-Abhängigkeit.
- `vercel.json`: Vercel-Funktionskonfiguration.

## Lokal testen
Die statischen Teile kannst du durch Öffnen von `index.html` testen. Für die KI muss die App über Vercel laufen, weil die API-Route nicht durch direktes Öffnen der HTML-Datei ausgeführt wird.

## Auf GitHub hochladen
Lege diese Dateien im Hauptverzeichnis deines Repositorys ab:
- `index.html`
- `package.json`
- `vercel.json`
- Ordner `api` mit `chat.js`

Die HTML-App muss `index.html` heißen und im Root liegen, nicht im README.

## Vercel verbinden
1. Importiere das GitHub-Repository in Vercel oder verbinde das bestehende Projekt.
2. In Vercel unter **Settings → Environment Variables** die Variable `OPENAI_API_KEY` hinzufügen.
3. Optional: `OPENAI_MODEL` auf ein von deinem API-Konto unterstütztes Vision-fähiges Modell setzen. Standard ist `gpt-4o-mini`.
4. Neu deployen.

**Wichtig:** Den API-Schlüssel niemals in `index.html`, GitHub-Dateien oder öffentlich sichtbaren Code schreiben. Nur als Vercel-Environment-Variable speichern. API-Nutzung kann Kosten und Limits verursachen. „Kostenlos und unbegrenzt“ kann deshalb nicht garantiert werden.

## Aktueller Funktionsumfang und Grenzen
- Lernpfad, Quizze, XP, Level, Abzeichen, Profil und einfache Karteikarten funktionieren im Browser.
- Fortschritt wird aktuell nur lokal im Browser (`localStorage`) gespeichert. Es gibt noch keine Benutzerkonten, Datenbank oder Synchronisierung zwischen Geräten.
- Die Bildvorschau funktioniert lokal. Für echte Bildanalyse wird das Bild an `/api/chat` gesendet.
- Die KI benötigt einen gültigen OpenAI-API-Schlüssel und ein Vercel-Deployment.
- Die Beispiel-Lernfragen sind Startinhalte. Eine automatische Lehrplan-Anpassung oder garantierte Notenverbesserung gibt es noch nicht.
- Das SVG-Katzenmaskottchen ist eine erste gezeichnete Umsetzung. Wenn du das exakte Kiddy-Referenzbild verwenden möchtest, ersetze das SVG in `index.html` durch deine freigegebene Originalgrafik.

## Datenschutz
Lade keine sensiblen oder fremden personenbezogenen Daten hoch. Bilder werden für die KI-Funktion an deinen eingerichteten Server und den KI-Anbieter übertragen. Informiere Nutzer darüber und ergänze vor einem öffentlichen Start eine passende Datenschutzerklärung, Alters-/Einwilligungsprüfung und Missbrauchsschutz.
