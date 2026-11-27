# The Black December

Adventskalender als statische Seite plus eine API-Route für die Synchronisation zwischen Geräten.

```
index.html      Kalender (Inhalte im Block "HIER ANPASSEN")
api/state.js    GET/POST/DELETE für geöffnete Türchen (Upstash Redis)
package.json
```

## Deploy auf Vercel

1. Ordner in ein Git-Repo pushen und in Vercel importieren (Framework: "Other", kein Build-Command nötig).
   Alternativ: `npx vercel` im Ordner.
2. Im Projekt unter **Storage** bzw. **Marketplace** eine **Upstash Redis**-Datenbank anlegen und mit dem Projekt verbinden.
   Die Env-Variablen (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) werden automatisch gesetzt.
3. Optional die Env-Variable `ADMIN_KEY` setzen (beliebiges Passwort), damit du nach dem Testen zurücksetzen kannst.
4. Neu deployen.

## Benutzung

- Normaler Link: Türchen öffnen sich erst am jeweiligen Tag (Mitternacht, Wiener Zeit). Geöffnete Türchen werden auf allen Geräten synchronisiert.
- `https://deine-domain.vercel.app/#vorschau`: alle Türchen offen. Im Vorschau-Modus wird **nichts** synchronisiert.
- `GET /api/state` zeigt, welche Türchen wann zum ersten Mal geöffnet wurden (Unix-Millisekunden).
- Zurücksetzen: `curl -X DELETE "https://deine-domain.vercel.app/api/state?key=DEIN_ADMIN_KEY"`
  (danach auf den Geräten ggf. den lokalen Speicher leeren, sonst schickt der Browser seinen Stand erneut).

Der Server nimmt ein Türchen nur an, wenn es schon freigeschaltet ist.
