import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'drift.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS travels (
    id           INTEGER PRIMARY KEY,
    "from"       TEXT,
    "to"         TEXT,
    city         TEXT,
    country      TEXT,
    country_code TEXT,
    start_date   TEXT,
    end_date     TEXT,
    notes        TEXT,
    photos       TEXT DEFAULT '[]',
    coords       TEXT
  );
  CREATE TABLE IF NOT EXISTS bucket_list (
    id          TEXT PRIMARY KEY,
    city        TEXT,
    country     TEXT,
    coords      TEXT,
    why         TEXT,
    target_year INTEGER,
    priority    INTEGER,
    done        INTEGER DEFAULT 0,
    done_date   TEXT
  );
  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed home base default if not present
if (!db.prepare("SELECT key FROM settings WHERE key = 'homeBase'").get()) {
  db.prepare("INSERT INTO settings VALUES ('homeBase', ?)").run(
    JSON.stringify({ city: 'London, UK', coords: [-0.1276, 51.5074] })
  );
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' })); // large limit for base64 photo dataURLs

// ── TRAVELS ──────────────────────────────────────────────────
app.get('/api/travels', (_req, res) => {
  const rows = db.prepare('SELECT * FROM travels ORDER BY start_date').all();
  res.json(rows.map(toTravel));
});

app.post('/api/travels', (req, res) => {
  db.prepare(`
    INSERT INTO travels (id, "from", "to", city, country, country_code, start_date, end_date, notes, photos, coords)
    VALUES (@id, @from, @to, @city, @country, @country_code, @start_date, @end_date, @notes, @photos, @coords)
    ON CONFLICT(id) DO UPDATE SET
      "from"=excluded."from", "to"=excluded."to", city=excluded.city,
      country=excluded.country, country_code=excluded.country_code,
      start_date=excluded.start_date, end_date=excluded.end_date,
      notes=excluded.notes, photos=excluded.photos, coords=excluded.coords
  `).run(fromTravel(req.body));
  res.json({ ok: true });
});

app.delete('/api/travels/:id', (req, res) => {
  db.prepare('DELETE FROM travels WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── BUCKET LIST ───────────────────────────────────────────────
app.get('/api/bucket', (_req, res) => {
  const rows = db.prepare('SELECT * FROM bucket_list ORDER BY priority').all();
  res.json(rows.map(toBucket));
});

app.post('/api/bucket', (req, res) => {
  db.prepare(`
    INSERT INTO bucket_list (id, city, country, coords, why, target_year, priority, done, done_date)
    VALUES (@id, @city, @country, @coords, @why, @target_year, @priority, @done, @done_date)
    ON CONFLICT(id) DO UPDATE SET
      city=excluded.city, country=excluded.country, coords=excluded.coords,
      why=excluded.why, target_year=excluded.target_year, priority=excluded.priority,
      done=excluded.done, done_date=excluded.done_date
  `).run(fromBucket(req.body));
  res.json({ ok: true });
});

app.delete('/api/bucket/:id', (req, res) => {
  db.prepare('DELETE FROM bucket_list WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ── SETTINGS ─────────────────────────────────────────────────
app.get('/api/settings/:key', (req, res) => {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(req.params.key);
  res.json(row ? JSON.parse(row.value) : null);
});

app.put('/api/settings/:key', (req, res) => {
  db.prepare(`
    INSERT INTO settings VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value=excluded.value
  `).run(req.params.key, JSON.stringify(req.body));
  res.json({ ok: true });
});

// ── Shape converters ──────────────────────────────────────────
function toTravel(row) {
  return {
    id: row.id,
    from: row.from,
    to: row.to,
    city: row.city,
    country: row.country,
    countryCode: row.country_code,
    startDate: row.start_date,
    endDate: row.end_date,
    notes: row.notes,
    photos: row.photos ? JSON.parse(row.photos) : [],
    coords: row.coords ? JSON.parse(row.coords) : null,
  };
}

function fromTravel(t) {
  return {
    id: t.id,
    from: t.from || '',
    to: t.to || '',
    city: t.city || '',
    country: t.country || '',
    country_code: t.countryCode || '',
    start_date: t.startDate || null,
    end_date: t.endDate || null,
    notes: t.notes || '',
    photos: JSON.stringify(t.photos || []),
    coords: t.coords ? JSON.stringify(t.coords) : null,
  };
}

function toBucket(row) {
  return {
    id: row.id,
    city: row.city,
    country: row.country,
    coords: row.coords ? JSON.parse(row.coords) : null,
    why: row.why,
    targetYear: row.target_year,
    priority: row.priority,
    done: row.done === 1,
    doneDate: row.done_date,
  };
}

function fromBucket(b) {
  return {
    id: b.id,
    city: b.city || '',
    country: b.country || '',
    coords: b.coords ? JSON.stringify(b.coords) : null,
    why: b.why || '',
    target_year: b.targetYear || null,
    priority: b.priority || 2,
    done: b.done ? 1 : 0,
    done_date: b.doneDate || null,
  };
}

app.listen(3001, () => console.log('drift-server → http://localhost:3001'));
