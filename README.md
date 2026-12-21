Kiddy Learn - Serverfreie Version

Dateien:
- index.html: vollständige Lernapp mit direkter Browser-Verbindung zum ausgewählten OpenAI-kompatiblen Anbieter.
- package.json: statische Projektmetadaten, keine Vercel-Abhängigkeit.

GitHub-Schritte:
1. Ersetze die bisherige index.html durch diese index.html.
2. Ersetze package.json durch diese package.json oder lösche sie, wenn dein Repository nur statische Dateien enthält.
3. Lösche den Ordner api/ inklusive api/chat.js.
4. Lösche vercel.json, falls vorhanden.
5. In GitHub Pages als Quelle den Branch main und den Ordner /(root) einstellen.

Hinweise:
- Die KI wird direkt aus dem Browser aufgerufen. Der Anbieter muss Browser-CORS erlauben.
- API-Keys werden lokal im Browser gespeichert. Nicht in HTML einbauen oder öffentlich teilen. Für eine öffentliche App sollten Nutzer jeweils ihren eigenen Key eintragen.
- Die Lernapp und der Fortschritt bleiben lokal im Browser (localStorage).
- Ein Vercel-Projekt/Account wird durch diese Dateien nicht gelöscht; nur die App ist nicht mehr davon abhängig.
