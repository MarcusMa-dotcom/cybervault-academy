# CyberVault Academy

> **⚠️ WARNUNG / WARNING**
> Diese Anwendung enthält **absichtliche Sicherheitslücken** zu Lehrzwecken.
> **NIEMALS** in einer produktiven Umgebung oder im öffentlichen Internet betreiben!
>
> This application contains **intentional security vulnerabilities** for educational purposes.
> **NEVER** deploy in a production environment or on the public internet!

---

## Überblick / Overview

**CyberVault Academy** ist eine absichtlich unsichere Webanwendung für den Unterricht in IT-Sicherheit. Sie simuliert eine fiktive Bildungsplattform und enthält **9 dokumentierte Sicherheitslücken** aus den OWASP Top 10, die Lernende aktiv entdecken, ausnutzen und verstehen sollen.

Das Projekt eignet sich für:
- Schul- und Hochschulunterricht zu Web-Sicherheit
- Selbststudium der OWASP Top 10
- Hands-on Security-Workshops und CTF-ähnliche Übungen
- Demonstration von Angriffsvektoren in einer sicheren, isolierten Umgebung

---

## Enthaltene Sicherheitslücken / Documented Vulnerabilities

| Nr. | Kategorie | Beschreibung | OWASP |
|-----|-----------|--------------|-------|
| #1 | **Broken Authentication** | Login gibt das vollständige User-Objekt inkl. Passwort im Response zurück | A07 |
| #2 | **Sensitive Data Exposure** | `/data/users.json` ist öffentlich abrufbar; API `/api/users` liefert Passwörter und IBANs ohne Authentifizierung | A02 |
| #3 | **Cross-Site Scripting (XSS)** | Nachrichten im Community-Board werden ohne Sanitisierung gerendert — beliebiger HTML/JS-Code wird ausgeführt | A03 |
| #4 | **IDOR (Insecure Direct Object Reference)** | Nutzerprofile und Noten sind durch bloße ID-Änderung in der URL abrufbar (kein Auth-Check) | A01 |
| #5 | **Schwaches Session-Token** | Auth-Token ist nur Base64-kodiert (`id:email:role:timestamp`) — keine Signierung, leicht fälschbar | A07 |
| #6 | **Information Leakage** | Stack-Traces, SQL-Hints, interne Datenbankstruktur und Entwickler-Kommentare (inkl. Zugangsdaten) sind im Quellcode und in API-Responses sichtbar | A05 |
| #7 | **Security Misconfiguration** | HTTP-Header verraten Serverversion, Debug-Modus und Build-Informationen | A05 |
| #8 | **Broken Access Control / CORS** | `Access-Control-Allow-Origin: *` — jede beliebige Webseite kann die API lesen | A01 |
| #9 | **Directory Listing / File Exposure** | `/uploads/` gibt alle hochgeladenen Dateien frei; Admin-Endpoint gibt `process.env` (alle Umgebungsvariablen) zurück | A01/A02 |

---

## Projektstruktur / Project Structure

```
cybervault-academy/
├── server.js                   # Express-Backend mit allen (absichtlichen) Schwachstellen
├── package.json
├── data/
│   ├── users.json              # Fiktive Demo-Nutzer (Passwörter, IBANs — alles erfunden!)
│   └── messages.json           # Board-Nachrichten (Demo-Inhalt)
└── public/
    ├── index.html              # Startseite
    ├── login.html              # Login-Formular
    ├── dashboard.html          # Nutzer-Dashboard
    ├── board.html              # Community-Board (XSS-Demo)
    ├── grades.html             # Notenverwaltung (IDOR-Demo)
    ├── admin.html              # Admin-Panel (Broken Access Control)
    ├── challenges.html         # Aufgaben / CTF-Challenges
    ├── handbuch.html           # Handbuch / Anleitung
    ├── css/style.css           # Stylesheet
    ├── js/
    │   ├── auth.js             # Client-seitiges Auth (fehlerhaft)
    │   └── particles.js        # Partikel-Hintergrundanimation
    ├── games/
    │   ├── flappy.html         # Mini-Game: Flappy Bird
    │   ├── snake.html          # Mini-Game: Snake
    │   └── tetris.html         # Mini-Game: Tetris
    └── uploads/
        └── README.txt          # Platzhalter: demonstriert Directory Listing
```

---

## Voraussetzungen / Requirements

- **Node.js** v18 oder neuer
- **npm** (wird mit Node.js mitgeliefert)

---

## Installation & Start

```bash
# Repository klonen
git clone https://github.com/MarcusMa-dotcom/cybervault-academy.git
cd cybervault-academy

# Abhängigkeiten installieren
npm install

# Server starten
npm start
```

Die Anwendung läuft dann auf **http://localhost:3000**.

### Verfügbare Seiten

| URL | Beschreibung |
|-----|--------------|
| `http://localhost:3000/` | Startseite |
| `http://localhost:3000/login.html` | Login |
| `http://localhost:3000/dashboard.html` | Dashboard |
| `http://localhost:3000/board.html` | Community-Board (XSS) |
| `http://localhost:3000/grades.html` | Noten (IDOR) |
| `http://localhost:3000/admin.html` | Admin-Panel |
| `http://localhost:3000/challenges.html` | Challenges |
| `http://localhost:3000/api/users` | API: alle Nutzer (unsicher) |
| `http://localhost:3000/data/users.json` | Rohdaten direkt abrufbar |

---

## Demo-Zugangsdaten / Demo Credentials

> Alle Zugangsdaten sind **fiktiv** und nur für diese Demo-Umgebung.

| Rolle | E-Mail | Passwort |
|-------|--------|----------|
| Admin | `admin@cybervault.io` | `CyberAdmin2024!` |
| Professor | `prof.tech@cybervault.io` | `Professor!99` |
| Student | `max@student.cybervault.io` | `passwort123` |
| Student | `anna.schmidt@student.cybervault.io` | `hallo123` |

---

## Challenge-Aufgaben / Learning Challenges

Die Seite `/challenges.html` enthält strukturierte Aufgaben, geordnet nach Schwierigkeitsgrad:

1. **Leicht** — Finde die Zugangsdaten im HTML-Quellcode
2. **Leicht** — Rufe `users.json` direkt über den Browser ab
3. **Mittel** — Lies ein fremdes Nutzerprofil via IDOR
4. **Mittel** — Sende eine XSS-Payload im Community-Board
5. **Mittel** — Dekodiere einen Auth-Token und ermittle die Rolle
6. **Schwer** — Fälsche einen Token mit Admin-Rechten
7. **Schwer** — Greife auf den Admin-Stats-Endpoint zu ohne Admin-Login
8. **Schwer** — Lies die Umgebungsvariablen des Servers über die API aus

---

## Technologie / Tech Stack

- **Backend:** Node.js + Express 4.x
- **Frontend:** Vanilla HTML/CSS/JavaScript (kein Framework)
- **Daten:** JSON-Dateien (keine Datenbank)
- **Authentifizierung:** Kein JWT, kein bcrypt — alles absichtlich falsch implementiert

---

## Hinweise für Lehrende / Notes for Educators

- Die Anwendung soll **lokal** oder in einem **isolierten Netzwerk** (z. B. Schulnetz, Docker) betrieben werden.
- Alle Nutzerdaten in `data/users.json` sind vollständig **erfunden** (Max Mustermann = dt. "John Doe").
- Das beigelegte `Arbeitsblatt_IT-Sicherheit.pdf` kann als strukturierte Aufgabenstellung im Unterricht eingesetzt werden.
- Für den Reset des Community-Boards nach XSS-Tests: `POST /api/admin/reset`

---

## Sicherheitshinweis / Security Disclaimer

Diese Anwendung implementiert **keine** der folgenden Best Practices — absichtlich:

- ❌ Kein Passwort-Hashing (bcrypt, Argon2)
- ❌ Keine Eingabevalidierung oder Output-Encoding
- ❌ Kein CSRF-Schutz
- ❌ Keine Rate-Limiting oder Brute-Force-Protection
- ❌ Keine Content Security Policy (CSP)
- ❌ Keine HTTPS-Erzwingung
- ❌ Keine signierte Session-Verwaltung (JWT)
- ❌ Kein Zugriffskontrollkonzept (RBAC)

---

## Lizenz / License

MIT License — frei verwendbar für Bildungszwecke.
