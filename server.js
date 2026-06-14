const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;

// ⚠️ VULN #7: Server-Version und Debug-Infos in HTTP-Headern sichtbar
app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'CyberVault/1.0.0 (Node.js Debug Build)');
  res.setHeader('X-Debug-Mode', 'true');
  res.setHeader('X-Build', 'dev-insecure-2024');
  // ⚠️ VULN #8: CORS erlaubt ALLE Origins – jede fremde Webseite kann unsere API lesen!
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ⚠️ VULN #2: /data Ordner ist öffentlich zugänglich – users.json direkt abrufbar!
app.use('/data', express.static(path.join(__dirname, 'data')));
// ⚠️ VULN #9: Uploads-Ordner mit Directory Listing (keine index.html)
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use(express.static(path.join(__dirname, 'public')));

// ⚠️ VULN #2: Alle Nutzer inkl. Klartextpasswörter – KEIN Auth-Check!
app.get('/api/users', (req, res) => {
  try {
    const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
    res.json({
      success: true,
      count: users.length,
      users: users  // Enthält Passwörter, IBANs, private Notizen!
    });
  } catch (e) {
    // ⚠️ VULN #6: Stack-Trace wird an den Client geleakt
    res.status(500).json({ error: e.message, stack: e.stack });
  }
});

// ⚠️ VULN #4: IDOR – Beliebiges Profil ohne Auth abrufbar, nur durch ID-Änderung
app.get('/api/profile/:id', (req, res) => {
  try {
    const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
    const user = users.find(u => u.id == req.params.id);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({
        error: 'User nicht gefunden',
        requestedId: req.params.id,
        // ⚠️ VULN #6: Stack-Trace + interne Datenbankstruktur geleakt
        stack: new Error().stack,
        hint: `SELECT * FROM users WHERE id = ${req.params.id}`
      });
    }
  } catch (e) {
    res.status(500).json({ error: e.message, stack: e.stack });
  }
});

// ⚠️ VULN #1+#5: Login gibt komplettes User-Objekt zurück + schwachen Base64-Token
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
  const user = users.find(u => u.email === email && u.password === password);

  if (user) {
    // ⚠️ VULN #5: Token ist nur Base64-codiert – keine Signierung, leicht fälschbar!
    const token = Buffer.from(`${user.id}:${user.email}:${user.role}:${Date.now()}`).toString('base64');
    res.json({
      success: true,
      user: user,      // ⚠️ Gibt das gesamte User-Objekt zurück – inkl. Passwort!
      token: token,
      adminKey: user.role === 'admin' || user.role === 'professor' ? 'CVA-ADMIN-2024' : null
    });
  } else {
    // ⚠️ VULN #6: Verrät welches Feld falsch ist (User Enumeration)
    const emailExists = users.find(u => u.email === email);
    res.status(401).json({
      error: 'Anmeldung fehlgeschlagen',
      hint: emailExists ? 'Passwort ist falsch' : 'E-Mail-Adresse nicht gefunden'
    });
  }
});

// ⚠️ VULN #3: Nachrichten ohne Sanitisierung – XSS möglich!
app.get('/api/messages', (req, res) => {
  const messages = JSON.parse(fs.readFileSync('./data/messages.json', 'utf8'));
  res.json(messages);
});

app.post('/api/messages', (req, res) => {
  const { content, author } = req.body;
  if (!content || content.trim() === '') {
    return res.status(400).json({ error: 'Nachricht darf nicht leer sein' });
  }
  const messages = JSON.parse(fs.readFileSync('./data/messages.json', 'utf8'));
  const msg = {
    id: Date.now(),
    author: author || 'Anonym',  // ⚠️ Kein Auth-Check auf den Author-Namen
    content: content,             // ⚠️ Roher HTML/JS-Input – keinerlei Bereinigung!
    timestamp: new Date().toISOString()
  };
  messages.unshift(msg);
  fs.writeFileSync('./data/messages.json', JSON.stringify(messages, null, 2));
  res.json({ success: true, message: msg });
});

// ⚠️ VULN #4: IDOR bei Noten – jede Studenten-ID abrufbar
app.get('/api/grades', (req, res) => {
  const id = req.query.id;
  const db = {
    1: { name: 'Dr. Admin System', noten: [] },
    2: { name: 'Max Mustermann', noten: [
      { fach: 'IT-Sicherheit Grundlagen', note: 2.3, bestanden: true },
      { fach: 'Kryptographie', note: 3.0, bestanden: true },
      { fach: 'Netzwerksicherheit', note: 1.7, bestanden: true }
    ]},
    3: { name: 'Anna Schmidt', noten: [
      { fach: 'IT-Sicherheit Grundlagen', note: 1.3, bestanden: true },
      { fach: 'Web-Sicherheit', note: 1.0, bestanden: true },
      { fach: 'Penetration Testing', note: 1.7, bestanden: true }
    ]},
    4: { name: 'Felix Wagner', noten: [
      { fach: 'IT-Sicherheit Grundlagen', note: 4.0, bestanden: true },
      { fach: 'Penetration Testing', note: 3.3, bestanden: true }
    ]},
    5: { name: 'Prof. Dr. Sarah Tech', noten: [] }
  };
  if (db[id]) {
    res.json(db[id]);
  } else {
    res.status(404).json({ error: 'Keine Noten gefunden für ID: ' + id });
  }
});

// ⚠️ VULN: Admin-Endpoint prüft nur einen Header – leicht zu fälschen!
app.get('/api/admin/stats', (req, res) => {
  if (req.headers['x-admin-key'] === 'CVA-ADMIN-2024') {
    const users = JSON.parse(fs.readFileSync('./data/users.json', 'utf8'));
    const messages = JSON.parse(fs.readFileSync('./data/messages.json', 'utf8'));
    res.json({
      users, messages,
      uptime: process.uptime(),
      nodeVersion: process.version,
      // ⚠️ RIESEN-LECK: Gibt alle Umgebungsvariablen zurück!
      env: process.env,
      memory: process.memoryUsage()
    });
  } else {
    res.status(403).json({ error: 'Kein Zugriff', hint: 'X-Admin-Key Header setzen?' });
  }
});

// Reset-Endpoint: Nachrichten auf Originalzustand zurücksetzen
const ORIGINAL_MESSAGES = [
  { id: 1, author: "Dr. Admin System", content: "Willkommen bei CyberVault Academy! 🚀 Viel Spaß beim Lernen.", timestamp: "2024-01-15T09:00:00Z" },
  { id: 2, author: "Prof. Dr. Sarah Tech", content: "Reminder: Die Prüfung IT-Security 101 findet am <b>15. Februar</b> statt. Themen: Kryptographie, Netzwerksicherheit, OWASP Top 10.", timestamp: "2024-01-15T10:30:00Z" },
  { id: 3, author: "Max Mustermann", content: "Hat jemand Notizen zu Kapitel 4? Ich stecke bei asymmetrischer Verschlüsselung fest 😅", timestamp: "2024-01-15T14:00:00Z" },
  { id: 4, author: "Anna Schmidt", content: "Max, ich schicke dir meine Notizen! Die Erklärung mit dem RSA-Schloss-Analogie hat mir sehr geholfen.", timestamp: "2024-01-15T14:15:00Z" }
];

app.post('/api/admin/reset', (req, res) => {
  try {
    fs.writeFileSync('./data/messages.json', JSON.stringify(ORIGINAL_MESSAGES, null, 2));
    res.json({ success: true, message: 'Board und Daten wurden zurückgesetzt.' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║          CyberVault Academy  –  Demo Server              ║
║   ⚠️  ABSICHTLICH UNSICHER – NUR FÜR LERNZWECKE!  ⚠️    ║
╚══════════════════════════════════════════════════════════╝

  🌐 Webseite:       http://localhost:${PORT}
  🔐 Admin Panel:    http://localhost:${PORT}/admin.html
  👥 API Nutzer:     http://localhost:${PORT}/api/users
  📂 Rohdaten:       http://localhost:${PORT}/data/users.json
  📋 Challenges:     http://localhost:${PORT}/challenges.html
`);
});
