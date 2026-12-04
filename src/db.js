'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'plantpulse.sqlite');
const SCHEMA_FILE = path.join(ROOT, 'database', 'schema.sql');
let database;

function all(sql, params = []) { return database.prepare(sql).all(...params).map((row) => ({ ...row })); }
function get(sql, params = []) { const row = database.prepare(sql).get(...params); return row ? { ...row } : null; }
function run(sql, params = []) { return database.prepare(sql).run(...params); }
function transaction(callback) {
  database.exec('BEGIN IMMEDIATE');
  try { const result = callback(); database.exec('COMMIT'); return result; }
  catch (error) { database.exec('ROLLBACK'); throw error; }
}
function passwordHash(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

const cropSeeds = [
  [1, 'Cotton', 'పత్తి', '☁️', 'Kharif', 'Moderate', 160, '21–30°C', 'Black, loamy', 2, 2, 2, 'A widely cultivated fibre crop that needs a suitable growing period and careful moisture management.', 'Choose a locally recommended variety and sowing window. Monitor moisture, drainage and pest advisories.'],
  [2, 'Green Gram', 'పెసలు', '🫘', 'Kharif, Zaid', 'Low to moderate', 70, '25–35°C', 'Sandy loam, loamy', 3, 1, 3, 'A short-duration pulse crop that can fit selected crop rotations and locations.', 'Use a locally recommended variety and sowing window. Waterlogging can be harmful.'],
  [3, 'Maize', 'మొక్కజొన్న', '🌽', 'Kharif, Rabi', 'Moderate', 105, '18–32°C', 'Loamy, well-drained', 2, 2, 2, 'A versatile cereal crop influenced by sowing time and water availability.', 'Check seed variety, soil fertility and drainage. Sensitive growth stages need adequate moisture.'],
  [4, 'Rice', 'వరి', '🌾', 'Kharif, Rabi', 'High', 135, '20–35°C', 'Clay, alluvial', 1, 3, 1, 'A water-demanding cereal crop for suitable irrigated or rainfall-supported systems.', 'Assess dependable water availability, field levelling and local variety before choosing rice.'],
  [5, 'Groundnut', 'వేరుశనగ', '🥜', 'Kharif, Rabi', 'Moderate', 115, '20–30°C', 'Sandy loam, red', 2, 1, 2, 'An oilseed legume that benefits from well-drained soils and suitable moisture.', 'Avoid waterlogging and choose a locally recommended variety. Check seed quality.'],
  [6, 'Sorghum', 'జొన్న', '🌿', 'Kharif, Rabi', 'Low', 110, '25–32°C', 'Black, red, loamy', 3, 2, 3, 'A cereal crop known for adaptation to a range of relatively dry growing environments.', 'Variety choice and sowing time matter. Confirm local market and agronomic guidance.'],
  [7, 'Chickpea', 'శనగ', '🫛', 'Rabi', 'Low', 105, '15–25°C', 'Loamy, black', 3, 1, 3, 'A pulse crop often grown in cooler post-monsoon conditions.', 'Avoid excess moisture near maturity. Confirm local sowing period and disease guidance.'],
  [8, 'Red Gram', 'కందులు', '🌱', 'Kharif', 'Moderate', 180, '20–30°C', 'Black, red, loamy', 2, 2, 2, 'A long-duration pulse crop used in mixed and rain-fed farming systems.', 'Long duration makes rainfall distribution and crop protection important.']
];

function initializeDatabase() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  database = new DatabaseSync(DB_FILE);
  database.exec('PRAGMA foreign_keys = ON');
  // Create the base schema before running column migrations. A fresh Render disk
  // starts with an empty SQLite file, so users must exist before PRAGMA/ALTER TABLE.
  database.exec(fs.readFileSync(SCHEMA_FILE, 'utf8'));
  const userColumns = database.prepare('PRAGMA table_info(users)').all().map((column) => column.name);
  if (!userColumns.includes('phone')) database.exec('ALTER TABLE users ADD COLUMN phone TEXT');
  if (!userColumns.includes('sms_enabled')) database.exec('ALTER TABLE users ADD COLUMN sms_enabled INTEGER NOT NULL DEFAULT 0');
  database.exec(`CREATE TABLE IF NOT EXISTS crop_plans (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,crop_id INTEGER NOT NULL,sowing_date TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'active',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,completed_at TEXT,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,FOREIGN KEY(crop_id) REFERENCES crops(id) ON DELETE CASCADE)`);
  database.exec(`CREATE TABLE IF NOT EXISTS crop_plan_tasks (id INTEGER PRIMARY KEY AUTOINCREMENT,plan_id INTEGER NOT NULL,title TEXT NOT NULL,instructions TEXT NOT NULL,due_date TEXT NOT NULL,stage TEXT NOT NULL,priority TEXT NOT NULL DEFAULT 'normal',is_completed INTEGER NOT NULL DEFAULT 0,completed_at TEXT,reminder_sent_at TEXT,FOREIGN KEY(plan_id) REFERENCES crop_plans(id) ON DELETE CASCADE)`);
  database.exec('CREATE INDEX IF NOT EXISTS idx_crop_plans_user ON crop_plans(user_id,status)');
  database.exec('CREATE INDEX IF NOT EXISTS idx_crop_tasks_due ON crop_plan_tasks(due_date,is_completed,reminder_sent_at)');
  database.exec(`CREATE TABLE IF NOT EXISTS crop_daily_logs (id INTEGER PRIMARY KEY AUTOINCREMENT,plan_id INTEGER NOT NULL,log_date TEXT NOT NULL,growth_stage TEXT,plant_condition TEXT,soil_moisture TEXT,rainfall_mm REAL,notes TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,UNIQUE(plan_id,log_date),FOREIGN KEY(plan_id) REFERENCES crop_plans(id) ON DELETE CASCADE)`);
  database.exec('CREATE INDEX IF NOT EXISTS idx_crop_daily_logs_plan_date ON crop_daily_logs(plan_id,log_date DESC)');
  // Small forward-compatible migrations for databases created by earlier PlantPulse builds.
  const calendarColumns = database.prepare('PRAGMA table_info(calendar_events)').all().map((column) => column.name);
  if (!calendarColumns.includes('reminder_sent')) database.exec('ALTER TABLE calendar_events ADD COLUMN reminder_sent INTEGER NOT NULL DEFAULT 0');
  const recommendationColumns = database.prepare('PRAGMA table_info(recommendations)').all().map((column) => column.name);
  if (!recommendationColumns.includes('batch_key')) database.exec('ALTER TABLE recommendations ADD COLUMN batch_key TEXT');
  if (!recommendationColumns.includes('advisory_json')) database.exec('ALTER TABLE recommendations ADD COLUMN advisory_json TEXT');
  database.exec(`CREATE TABLE IF NOT EXISTS push_subscriptions (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,endpoint TEXT NOT NULL UNIQUE,subscription_json TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)`);
  database.exec('CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id)');
  transaction(() => {
    const cropInsert = database.prepare(`INSERT OR IGNORE INTO crops
      (id,name,local_name,icon,season,water_need,duration_days,temp_range,preferred_soil,drought_tolerance,high_rain_tolerance,water_flexibility,description,guidance)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    for (const crop of cropSeeds) cropInsert.run(...crop);

    // Never create a public demo account on production deployments unless explicitly requested.
    const seedDemo = process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO === 'true';
    if (!seedDemo) {
      // Clean up the known built-in sample identity when promoting a development DB to production.
      const legacyDemo = get('SELECT id FROM users WHERE email=?', ['demo@plantpulse.in']);
      if (legacyDemo) run('DELETE FROM users WHERE id=?', [legacyDemo.id]);
    }
    if (seedDemo) {
      let demoUser = get('SELECT id FROM users WHERE email=?', ['demo@plantpulse.in']);
      let demoUserId = demoUser ? Number(demoUser.id) : 0;
      if (!demoUserId) {
        const result = run('INSERT INTO users(name,email,password_hash,language) VALUES(?,?,?,?)', ['Demo Farmer', 'demo@plantpulse.in', passwordHash('PlantPulse@123'), 'en']);
        demoUserId = Number(result.lastInsertRowid);
      }
      if (!get('SELECT id FROM farms WHERE user_id=?', [demoUserId])) {
        run(`INSERT INTO farms(user_id,farm_name,state,district,village,farm_size_acres,soil_type,irrigation_type,latitude,longitude)
          VALUES(?,?,?,?,?,?,?,?,?,?)`, [demoUserId, 'Green Valley Farm', process.env.DEFAULT_STATE || 'Telangana', process.env.DEFAULT_DISTRICT || 'Warangal', process.env.DEFAULT_VILLAGE || 'Warangal', 3.5, 'unknown', 'unknown', 17.9689, 79.5941]);
      }
      if (!Number(get('SELECT COUNT(*) AS count FROM notifications WHERE user_id=?', [demoUserId]).count)) {
        const now = Date.now();
        const items = [
          ['weather', 'medium', 'Rainfall may change this week', 'Keep checking local forecasts and field moisture before scheduling sowing or irrigation.', new Date(now - 2 * 3600000).toISOString()],
          ['crop', 'low', 'Your crop shortlist is ready', 'Explore crop options and compare their water needs and growing duration.', new Date(now - 86400000).toISOString()],
          ['climate', 'medium', 'Seasonal climate watch', 'Seasonal patterns are not uniform across districts. Use local forecasts alongside broader climate signals.', new Date(now - 172800000).toISOString()]
        ];
        const insert = database.prepare('INSERT INTO notifications(user_id,type,severity,title,message,created_at) VALUES(?,?,?,?,?,?)');
        for (const item of items) insert.run(demoUserId, ...item);
      }
      if (!Number(get('SELECT COUNT(*) AS count FROM calendar_events WHERE user_id=?', [demoUserId]).count)) {
        const addDays = (days) => { const date = new Date(); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); };
        run('INSERT INTO calendar_events(user_id,title,event_date,description,reminder_enabled) VALUES(?,?,?,?,1)', [demoUserId, 'Review seed availability', addDays(4), 'Check locally recommended seed varieties and availability.']);
        run('INSERT INTO calendar_events(user_id,title,event_date,description,reminder_enabled) VALUES(?,?,?,?,1)', [demoUserId, 'Prepare field plan', addDays(9), 'Review rainfall outlook, soil condition and water availability.']);
      }
    }
    if (!Number(get('SELECT COUNT(*) AS count FROM climate_updates').count)) {
      run(`INSERT INTO climate_updates(source_name,enso_phase,status_date,summary,source_url,is_demo)
        VALUES(?,?,?,?,?,1)`, ['NOAA Climate Prediction Center', 'Unknown', new Date().toISOString().slice(0, 10), 'Demonstration climate context. Connect and verify the latest official bulletin before operational use.', process.env.ENSO_SOURCE_URL || 'https://www.cpc.ncep.noaa.gov/']);
    }
  });
  return { database, DB_FILE };
}
function closeDatabase() { if (database) { database.close(); database = null; } }

module.exports = { initializeDatabase, closeDatabase, all, get, run, transaction, passwordHash, DB_FILE };
