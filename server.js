import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'drift.db'));
const JWT_SECRET = process.env.JWT_SECRET || 'drift-secret-change-in-prod';
const COOKIE_OPTS = { httpOnly: true, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000 };

// ── Schema setup ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    email      TEXT UNIQUE NOT NULL,
    name       TEXT,
    password   TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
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
`);

// ── Schema migrations (idempotent) ────────────────────────────
['travels', 'bucket_list'].forEach(table => {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some(c => c.name === 'user_id'))
    db.exec(`ALTER TABLE ${table} ADD COLUMN user_id INTEGER REFERENCES users(id)`);
});

const sCols = db.prepare("PRAGMA table_info(settings)").all();
if (!sCols.some(c => c.name === 'user_id')) {
  db.exec(`
    DROP TABLE IF EXISTS settings;
    CREATE TABLE settings (
      user_id INTEGER NOT NULL REFERENCES users(id),
      key     TEXT    NOT NULL,
      value   TEXT,
      PRIMARY KEY (user_id, key)
    );
  `);
}

// ── Middleware ────────────────────────────────────────────────
const app = express();
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '20mb' }));
app.use(cookieParser());

function requireAuth(req, res, next) {
  const token = req.cookies?.drift_token;
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
}

// ── Auth routes (public) ──────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email))
    return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const { lastInsertRowid: id } = db.prepare('INSERT INTO users (email, name, password) VALUES (?, ?, ?)').run(email, name || '', hash);
  db.prepare("INSERT INTO settings (user_id, key, value) VALUES (?, 'homeBase', ?)")
    .run(id, JSON.stringify({ city: 'London, UK', coords: [-0.1276, 51.5074] }));
  const user = { id, email, name: name || '' };
  res.cookie('drift_token', jwt.sign(user, JWT_SECRET, { expiresIn: '30d' }), COOKIE_OPTS);
  res.json(user);
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!row || !(await bcrypt.compare(password, row.password)))
    return res.status(401).json({ error: 'Invalid email or password' });
  const user = { id: row.id, email: row.email, name: row.name };
  res.cookie('drift_token', jwt.sign(user, JWT_SECRET, { expiresIn: '30d' }), COOKIE_OPTS);
  res.json(user);
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('drift_token');
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json(req.user);
});

// ── Travels ───────────────────────────────────────────────────
app.get('/api/travels', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM travels WHERE user_id = ? ORDER BY start_date').all(_req.user.id);
  res.json(rows.map(toTravel));
});

app.post('/api/travels', requireAuth, (req, res) => {
  const t = { ...fromTravel(req.body), user_id: req.user.id };
  db.prepare(`
    INSERT INTO travels (id, "from", "to", city, country, country_code, start_date, end_date, notes, photos, coords, user_id)
    VALUES (@id, @from, @to, @city, @country, @country_code, @start_date, @end_date, @notes, @photos, @coords, @user_id)
    ON CONFLICT(id) DO UPDATE SET
      "from"=excluded."from", "to"=excluded."to", city=excluded.city,
      country=excluded.country, country_code=excluded.country_code,
      start_date=excluded.start_date, end_date=excluded.end_date,
      notes=excluded.notes, photos=excluded.photos, coords=excluded.coords
    WHERE travels.user_id = ${req.user.id}
  `).run(t);
  res.json({ ok: true });
});

app.delete('/api/travels/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM travels WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// ── Bucket list ───────────────────────────────────────────────
app.get('/api/bucket', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM bucket_list WHERE user_id = ? ORDER BY priority').all(req.user.id);
  res.json(rows.map(toBucket));
});

app.post('/api/bucket', requireAuth, (req, res) => {
  const b = { ...fromBucket(req.body), user_id: req.user.id };
  db.prepare(`
    INSERT INTO bucket_list (id, city, country, coords, why, target_year, priority, done, done_date, user_id)
    VALUES (@id, @city, @country, @coords, @why, @target_year, @priority, @done, @done_date, @user_id)
    ON CONFLICT(id) DO UPDATE SET
      city=excluded.city, country=excluded.country, coords=excluded.coords,
      why=excluded.why, target_year=excluded.target_year, priority=excluded.priority,
      done=excluded.done, done_date=excluded.done_date
    WHERE bucket_list.user_id = ${req.user.id}
  `).run(b);
  res.json({ ok: true });
});

app.delete('/api/bucket/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM bucket_list WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ ok: true });
});

// ── Settings ──────────────────────────────────────────────────
app.get('/api/settings/:key', requireAuth, (req, res) => {
  const row = db.prepare('SELECT value FROM settings WHERE user_id = ? AND key = ?').get(req.user.id, req.params.key);
  res.json(row ? JSON.parse(row.value) : null);
});

app.put('/api/settings/:key', requireAuth, (req, res) => {
  db.prepare(`
    INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?)
    ON CONFLICT(user_id, key) DO UPDATE SET value=excluded.value
  `).run(req.user.id, req.params.key, JSON.stringify(req.body));
  res.json({ ok: true });
});

// ── Shape converters ──────────────────────────────────────────
function toTravel(row) {
  return {
    id: row.id, from: row.from, to: row.to, city: row.city, country: row.country,
    countryCode: row.country_code, startDate: row.start_date, endDate: row.end_date,
    notes: row.notes, photos: row.photos ? JSON.parse(row.photos) : [],
    coords: row.coords ? JSON.parse(row.coords) : null,
  };
}
function fromTravel(t) {
  return {
    id: t.id, from: t.from || '', to: t.to || '', city: t.city || '',
    country: t.country || '', country_code: t.countryCode || '',
    start_date: t.startDate || null, end_date: t.endDate || null,
    notes: t.notes || '', photos: JSON.stringify(t.photos || []),
    coords: t.coords ? JSON.stringify(t.coords) : null,
  };
}
function toBucket(row) {
  return {
    id: row.id, city: row.city, country: row.country,
    coords: row.coords ? JSON.parse(row.coords) : null,
    why: row.why, targetYear: row.target_year, priority: row.priority,
    done: row.done === 1, doneDate: row.done_date,
  };
}
function fromBucket(b) {
  return {
    id: b.id, city: b.city || '', country: b.country || '',
    coords: b.coords ? JSON.stringify(b.coords) : null,
    why: b.why || '', target_year: b.targetYear || null,
    priority: b.priority || 2, done: b.done ? 1 : 0, done_date: b.doneDate || null,
  };
}

app.listen(3001, () => console.log('drift-server → http://localhost:3001'));
