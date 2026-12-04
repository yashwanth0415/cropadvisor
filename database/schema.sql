PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  phone TEXT,
  sms_enabled INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  farm_name TEXT,
  state TEXT,
  district TEXT,
  village TEXT,
  farm_size_acres REAL,
  soil_type TEXT NOT NULL DEFAULT 'unknown',
  irrigation_type TEXT NOT NULL DEFAULT 'rainfed',
  latitude REAL,
  longitude REAL,
  nitrogen REAL,
  phosphorus REAL,
  potassium REAL,
  soil_ph REAL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crops (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  local_name TEXT,
  icon TEXT,
  season TEXT NOT NULL,
  water_need TEXT NOT NULL,
  duration_days INTEGER NOT NULL,
  temp_range TEXT,
  preferred_soil TEXT,
  drought_tolerance INTEGER NOT NULL DEFAULT 1,
  high_rain_tolerance INTEGER NOT NULL DEFAULT 1,
  water_flexibility INTEGER NOT NULL DEFAULT 1,
  description TEXT,
  guidance TEXT,
  image_url TEXT
);

CREATE TABLE IF NOT EXISTS recommendations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  farm_id INTEGER,
  crop_id INTEGER NOT NULL,
  suitability_score REAL NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'Moderate',
  reason TEXT,
  inputs_json TEXT,
  model_version TEXT NOT NULL DEFAULT 'seasonal-location-advisory-v2',
  batch_key TEXT,
  advisory_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS saved_crops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  crop_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, crop_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'system',
  severity TEXT NOT NULL DEFAULT 'low',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS calendar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  crop_id INTEGER,
  title TEXT NOT NULL,
  event_date TEXT NOT NULL,
  description TEXT,
  is_completed INTEGER NOT NULL DEFAULT 0,
  reminder_enabled INTEGER NOT NULL DEFAULT 1,
  reminder_sent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS weather_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  farm_id INTEGER NOT NULL,
  provider TEXT NOT NULL DEFAULT 'Demo data',
  temperature_c REAL,
  humidity_pct INTEGER,
  rainfall_mm REAL,
  wind_speed_ms REAL,
  observed_at TEXT NOT NULL,
  raw_payload TEXT,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS climate_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_name TEXT NOT NULL,
  enso_phase TEXT NOT NULL DEFAULT 'Unknown',
  status_date TEXT,
  summary TEXT,
  source_url TEXT,
  is_demo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_recommendations_user_date ON recommendations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_calendar_user_date ON calendar_events(user_id, event_date);
CREATE INDEX IF NOT EXISTS idx_weather_farm_time ON weather_snapshots(farm_id, observed_at DESC);

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  endpoint TEXT NOT NULL UNIQUE,
  subscription_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);


CREATE TABLE IF NOT EXISTS crop_plans (id INTEGER PRIMARY KEY AUTOINCREMENT,user_id INTEGER NOT NULL,crop_id INTEGER NOT NULL,sowing_date TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'active',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,completed_at TEXT,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,FOREIGN KEY(crop_id) REFERENCES crops(id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS crop_plan_tasks (id INTEGER PRIMARY KEY AUTOINCREMENT,plan_id INTEGER NOT NULL,title TEXT NOT NULL,instructions TEXT NOT NULL,due_date TEXT NOT NULL,stage TEXT NOT NULL,priority TEXT NOT NULL DEFAULT 'normal',is_completed INTEGER NOT NULL DEFAULT 0,completed_at TEXT,reminder_sent_at TEXT,FOREIGN KEY(plan_id) REFERENCES crop_plans(id) ON DELETE CASCADE);
CREATE INDEX IF NOT EXISTS idx_crop_plans_user ON crop_plans(user_id,status);
CREATE INDEX IF NOT EXISTS idx_crop_tasks_due ON crop_plan_tasks(due_date,is_completed,reminder_sent_at);


-- Farmer-entered day-by-day crop observations.
CREATE TABLE IF NOT EXISTS crop_daily_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL,
  log_date TEXT NOT NULL,
  growth_stage TEXT,
  plant_condition TEXT,
  soil_moisture TEXT,
  rainfall_mm REAL,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (plan_id, log_date),
  FOREIGN KEY (plan_id) REFERENCES crop_plans(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_crop_daily_logs_plan_date ON crop_daily_logs(plan_id, log_date DESC);
