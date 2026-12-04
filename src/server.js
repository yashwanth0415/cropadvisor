'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { getLiveEnso, generateFarmerAnswer } = require('./integrations');

// Load a local .env file without adding a runtime dependency.
const ENV_FILE = path.resolve(__dirname, '..', '.env');
if (fs.existsSync(ENV_FILE)) {
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('\"') && value.endsWith('\"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const { initializeDatabase, closeDatabase, all, get, run, transaction, passwordHash, DB_FILE } = require('./db');
let webPush = null;
try { webPush = require('web-push'); } catch (_) { /* Optional until npm install completes. */ }
if (webPush && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  try { webPush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:hello@plantpulse.in', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY); }
  catch (error) { console.warn('PlantPulse push is disabled: invalid VAPID configuration.', error.message); webPush = null; }
}

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3000);
const COOKIE_NAME = 'plantpulse_session';
const SESSION_TTL = 60 * 60 * 24 * 14;
const APP_SECRET = process.env.APP_SECRET || 'development-only-change-this-secret-before-deploying';
if (process.env.NODE_ENV === 'production' && (!process.env.APP_SECRET || APP_SECRET.length < 32 || APP_SECRET.startsWith('development-only'))) {
  throw new Error('Set a unique APP_SECRET (at least 32 characters) before production deployment.');
}
const DEFAULT_LOCATION = { state: process.env.DEFAULT_STATE || 'Telangana', district: process.env.DEFAULT_DISTRICT || 'Warangal', village: process.env.DEFAULT_VILLAGE || 'Warangal', latitude: 17.9689, longitude: 79.5941 };
const weatherCache = new Map();
const weatherInFlight = new Map();
const weatherRateLimitedUntil = new Map();
const WEATHER_CACHE_MS = 60 * 60 * 1000;
const WEATHER_RATE_LIMIT_COOLDOWN_MS = 5 * 60 * 1000;
const SEASONAL_DAYS = 120;
const loginAttempts = new Map();
const chatAttempts = new Map();
const publicChatAttempts = new Map();

function safeText(value, max = 160) { return String(value ?? '').trim().slice(0, max); }
function validEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function clampNumber(value, min, max, fallback = null) { if (value === null || value === undefined || value === '') return fallback; const n = Number(value); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback; }
function sendJson(res, status, payload, headers = {}) {
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}
function sendError(res, status, message) { sendJson(res, status, { error: message }); }
function cookieValue(header, name) {
  for (const part of String(header || '').split(';')) {
    const index = part.indexOf('=');
    if (index >= 0 && part.slice(0, index).trim() === name) {
      try { return decodeURIComponent(part.slice(index + 1).trim()); } catch { return null; }
    }
  }
  return null;
}
function makeSession(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', APP_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}
function readSession(token) {
  if (!token || typeof token !== 'string') return null;
  const [encoded, signature, extra] = token.split('.');
  if (!encoded || !signature || extra) return null;
  const expected = crypto.createHmac('sha256', APP_SECRET).update(encoded).digest();
  let supplied;
  try { supplied = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.uid || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch { return null; }
}
function sessionCookie(res, userId) {
  const csrf = crypto.randomBytes(24).toString('hex');
  const token = makeSession({ uid: userId, csrf, exp: Math.floor(Date.now() / 1000) + SESSION_TTL });
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL}${secure}`);
  return csrf;
}
function clearCookie(res) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
}
function getRequestUser(req) {
  const session = readSession(cookieValue(req.headers.cookie, COOKIE_NAME));
  const user = session ? get('SELECT id,name,email,language,created_at FROM users WHERE id=?', [session.uid]) : null;
  return { session, user };
}
function ensureAuth(res, user) { if (!user) { sendError(res, 401, 'Please sign in to continue.'); return false; } return true; }
function ensureCsrf(req, res, session) {
  const sent = req.headers['x-csrf-token'];
  if (!session || !sent || sent !== session.csrf) { sendError(res, 403, 'Your session could not be verified. Refresh the page and try again.'); return false; }
  return true;
}
async function readBody(req) {
  const chunks = []; let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 1024 * 1024) throw Object.assign(new Error('Request body is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  const raw = Buffer.concat(chunks).toString('utf8');
  const contentType = String(req.headers['content-type'] || '');
  if (contentType.includes('application/json')) {
    try { return JSON.parse(raw); } catch { throw Object.assign(new Error('Invalid JSON request body.'), { status: 400 }); }
  }
  if (contentType.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(raw));
  return {};
}
function farmFor(userId) { return get('SELECT * FROM farms WHERE user_id=?', [userId]); }
function cropFor(id) { return get('SELECT * FROM crops WHERE id=?', [id]); }
function recommendationRows(userId) {
  const latest = get('SELECT batch_key,created_at FROM recommendations WHERE user_id=? ORDER BY id DESC LIMIT 1', [userId]);
  if (!latest) return [];
  const savedIds = new Set(all('SELECT crop_id FROM saved_crops WHERE user_id=?', [userId]).map((row) => Number(row.crop_id)));
  return all(`SELECT r.id AS recommendation_id,r.suitability_score,r.risk_level,r.reason,r.created_at,r.advisory_json,
    c.id,c.name,c.local_name,c.icon,c.season,c.water_need,c.duration_days,c.temp_range,c.preferred_soil,c.description,c.guidance,c.image_url
    FROM recommendations r JOIN crops c ON c.id=r.crop_id WHERE r.user_id=? AND ((? IS NOT NULL AND r.batch_key=?) OR (? IS NULL AND r.created_at=?)) ORDER BY r.suitability_score DESC`, [userId, latest.batch_key, latest.batch_key, latest.batch_key, latest.created_at])
    .map((row) => {
      let advisory = {};
      try { advisory = row.advisory_json ? JSON.parse(row.advisory_json) : {}; } catch (_) {}
      return { ...row, advisory, saved: savedIds.has(Number(row.id)) };
    });
}
function currentSeasonIndia(date = new Date()) {
  const month = date.getMonth() + 1;
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 11 || month <= 2) return 'Rabi';
  return 'Zaid';
}
function cropWaterProfile(crop) {
  const key = String(crop.name || '').toLowerCase();
  const profiles = {
    'green gram': { kc: 0.76, demand: 300, stages: ['Establishment', 'Branching', 'Flowering', 'Pod filling', 'Maturity'] },
    sorghum: { kc: 0.78, demand: 360, stages: ['Establishment', 'Vegetative', 'Booting / flowering', 'Grain filling', 'Maturity'] },
    cotton: { kc: 0.86, demand: 560, stages: ['Establishment', 'Vegetative', 'Squaring', 'Flowering / boll formation', 'Boll opening'] },
    rice: { kc: 1.08, demand: 1150, stages: ['Nursery / establishment', 'Tillering', 'Panicle initiation', 'Flowering / grain filling', 'Maturity'] },
    maize: { kc: 0.92, demand: 520, stages: ['Establishment', 'Vegetative', 'Tasseling / silking', 'Grain filling', 'Maturity'] },
    groundnut: { kc: 0.82, demand: 470, stages: ['Establishment', 'Vegetative', 'Flowering', 'Pegging / pod filling', 'Maturity'] },
    chickpea: { kc: 0.78, demand: 340, stages: ['Establishment', 'Branching', 'Flowering', 'Pod filling', 'Maturity'] },
    'red gram': { kc: 0.82, demand: 540, stages: ['Establishment', 'Branching', 'Flowering', 'Pod filling', 'Maturity'] }
  };
  return profiles[key] || { kc: 0.82, demand: 430, stages: ['Establishment', 'Vegetative', 'Flowering', 'Grain / pod filling', 'Maturity'] };
}
function stageTimeline(duration, labels) {
  const ranges = [[0,.12],[.12,.42],[.42,.65],[.65,.88],[.88,1]];
  return labels.map((label, index) => ({ stage: label, fromDay: Math.max(1, Math.round(ranges[index][0] * duration) + 1), toDay: Math.max(1, Math.round(ranges[index][1] * duration)) }));
}
function scoreCrops(input = {}, weather = {}) {
  const season = safeText(input.season || currentSeasonIndia(), 20).toLowerCase();
  const soil = safeText(input.soil_type || 'unknown', 30).toLowerCase();
  const water = safeText(input.irrigation || 'unknown', 20).toLowerCase();
  const seasonal = weather.seasonal || {};
  const daily = Array.isArray(seasonal.daily) ? seasonal.daily : [];
  const forecastDaily = Array.isArray(weather.forecastDaily) ? weather.forecastDaily : [];
  // Do not manufacture 90–120 day rainfall totals when the seasonal provider is unavailable.
  const seasonalFeedAvailable = seasonal.available === true && daily.length >= 90;
  const shortRangeTemps = forecastDaily.map((day) => (Number(day.high) + Number(day.low)) / 2).filter(Number.isFinite);
  const currentTemperatureAvailable = weather.current?.temp != null && Number.isFinite(Number(weather.current.temp));
  const hasWeatherData = weather?.available !== false && (currentTemperatureAvailable || shortRangeTemps.length > 0);
  const fallbackTemperature = currentTemperatureAvailable
    ? Number(weather.current.temp)
    : (shortRangeTemps.length ? shortRangeTemps.reduce((sum, value) => sum + value, 0) / shortRangeTemps.length : null);
  return all('SELECT * FROM crops').map((crop) => {
    const profile = cropWaterProfile(crop);
    const cropDuration = Number(crop.duration_days || 110);
    const evaluationDays = seasonalFeedAvailable
      ? Math.min(cropDuration, daily.length, SEASONAL_DAYS)
      : (hasWeatherData ? Math.min(cropDuration, Math.max(1, forecastDaily.length || 1)) : 0);
    const cycle = seasonalFeedAvailable ? daily.slice(0, evaluationDays) : [];
    const validRainDays = cycle.filter(day => day.rain != null && Number.isFinite(Number(day.rain)));
    const validTempDays = cycle.filter(day => day.temp != null && Number.isFinite(Number(day.temp)));
    const validEt0Days = cycle.filter(day => day.et0 != null && Number.isFinite(Number(day.et0)));
    const requiredWeatherDays = Math.ceil(Math.max(1, evaluationDays) * 0.8);
    const hasSeasonalOutlook = seasonalFeedAvailable && validRainDays.length >= requiredWeatherDays && validTempDays.length >= requiredWeatherDays && validEt0Days.length >= requiredWeatherDays;
    const cycleRain = validRainDays.length ? validRainDays.reduce((sum, day) => sum + Number(day.rain), 0) : null;
    const et0 = validEt0Days.length ? validEt0Days.reduce((sum, day) => sum + Number(day.et0), 0) : null;
    const meanTemp = validTempDays.length
      ? validTempDays.reduce((sum, day) => sum + Number(day.temp), 0) / validTempDays.length
      : fallbackTemperature;
    const validHumidityDays = cycle.filter(day => day.humidity != null && Number.isFinite(Number(day.humidity)));
    const meanHumidity = validHumidityDays.length
      ? validHumidityDays.reduce((sum, day) => sum + Number(day.humidity), 0) / validHumidityDays.length
      : null;
    const cropDemand = hasSeasonalOutlook && et0 > 0
      ? et0 * profile.kc
      : profile.demand * evaluationDays / Math.max(1, cropDuration);
    const effectiveRain = hasSeasonalOutlook && cycleRain != null ? cycleRain * 0.68 : null;
    const irrigationGap = hasSeasonalOutlook && effectiveRain != null ? Math.max(0, cropDemand - effectiveRain) : null;
    const gapRatio = hasSeasonalOutlook && irrigationGap != null && cropDemand > 0 ? Math.min(1, irrigationGap / cropDemand) : 0.5;
    let score = 55;
    const seasonMatch = String(crop.season || '').toLowerCase().includes(season);
    score += seasonMatch ? 12 : -9;
    const rangeMatch = String(crop.temp_range || '').match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
    if (rangeMatch && meanTemp != null) {
      const min = Number(rangeMatch[1]), max = Number(rangeMatch[2]);
      if (meanTemp >= min && meanTemp <= max) score += 10;
      else if (meanTemp < min - 4 || meanTemp > max + 4) score -= 8;
      else score -= 3;
    }
    if (hasSeasonalOutlook && irrigationGap != null) score += (1 - gapRatio) * 14;
    if (water === 'rainfed') score += (Number(crop.drought_tolerance || 1) - 2) * 3;
    if (water === 'limited') score += (Number(crop.water_flexibility || 1) - 2) * 2;
    if (water === 'good') score += crop.water_need === 'High' ? 6 : 2;
    if (soil !== 'unknown') {
      const preferred = String(crop.preferred_soil || '').toLowerCase();
      if (preferred.includes(soil)) score += 5;
      else if (soil === 'clay' && crop.name === 'Rice') score += 4;
      else score -= 2;
    }
    if (input.soil_ph != null) {
      const ph = Number(input.soil_ph);
      if (ph >= 5.5 && ph <= 7.5) score += 3;
      else if (ph < 5 || ph > 8) score -= 3;
    }
    const dryDays = hasSeasonalOutlook ? validRainDays.filter((day) => Number(day.rain) < 1).length : null;
    if (hasSeasonalOutlook && validRainDays.length && dryDays / validRainDays.length > .72 && water === 'rainfed') score -= 5;
    const cycleCovered = hasSeasonalOutlook && cropDuration <= seasonal.horizonDays;
    if (cropDuration > 120) score -= cropDuration > 150 ? 14 : 8;
    else if (cropDuration >= 90 && cropDuration <= 120) score += 4;
    score = Math.round(Math.max(25, Math.min(96, score)));
    const risk = hasSeasonalOutlook && irrigationGap != null
      ? (score >= 79 && gapRatio < .42 ? 'Low' : score >= 64 && gapRatio < .65 ? 'Moderate' : 'High')
      : 'Review';
    const irrigationLevel = hasSeasonalOutlook && irrigationGap != null
      ? (irrigationGap < cropDemand * .18 ? 'Lower' : irrigationGap < cropDemand * .48 ? 'Supplemental' : 'Higher')
      : 'Review';
    let irrigationAdvice;
    if (!hasSeasonalOutlook) irrigationAdvice = 'A reliable 90–120 day rainfall outlook is not available right now. Do not infer crop-period water needs from today’s weather alone. Check local rainfall updates, field soil moisture and dependable irrigation access, then review this plan when seasonal data is available.';
    else if (irrigationLevel === 'Lower') irrigationAdvice = 'Seasonal rainfall outlook may cover a larger share of crop water demand. Check soil moisture before irrigating; avoid unnecessary watering.';
    else if (irrigationLevel === 'Supplemental') irrigationAdvice = 'Plan supplemental irrigation around flowering and grain or pod formation. Use soil-moisture checks and avoid fixed calendar watering.';
    else irrigationAdvice = 'The outlook indicates a larger rainfall-to-water-demand gap. Choose this crop only if a dependable irrigation source is available.';
    const stages = stageTimeline(cropDuration, profile.stages).map((stage) => ({ ...stage, irrigationFocus: /flower|tassel|silk|pod filling|grain filling|boll|panicle|pegging|booting/i.test(stage.stage) }));
    const reasonParts = [];
    reasonParts.push(seasonMatch ? `The crop's listed season aligns with the current ${season} window.` : `Its listed season does not strongly align with the current ${season} window.`);
    if (hasSeasonalOutlook) reasonParts.push(`The ${evaluationDays}-day seasonal outlook suggests about ${Math.round(cycleRain)} mm rainfall across the assessed crop period.`);
    else if (hasWeatherData) reasonParts.push('A full 90–120 day seasonal rainfall outlook is unavailable; this ranking uses crop-season fit, live current/short-range weather and crop catalogue information only.');
    else reasonParts.push('Live weather is unavailable; this ranking uses crop-season fit, optional soil information and crop catalogue information only. No weather-based temperature or rainfall adjustment was applied.');
    if (!cycleCovered) reasonParts.push(`Only ${hasSeasonalOutlook ? evaluationDays : 'short-range weather'} is assessed for this ${cropDuration}-day crop cycle; review longer-cycle risks locally.`);
    if (hasSeasonalOutlook) reasonParts.push(`Estimated supplemental water need is ${Math.round(irrigationGap)} mm before field-level efficiency adjustments.`);
    if (soil !== 'unknown') reasonParts.push(`Your optional ${soil} soil information was included.`);
    const advisory = {
      planningScore: score,
      risk,
      cropDurationDays: cropDuration,
      assessedDays: evaluationDays,
      fullCycleCovered: cycleCovered,
      forecastHorizonDays: seasonal.horizonDays || 0,
      outlookType: hasSeasonalOutlook ? 'seasonal-ensemble' : (weather.isDemo ? 'sample-weather-only' : 'short-range-only'),
      expectedRainfallMm: hasSeasonalOutlook ? Math.round(cycleRain) : null,
      estimatedCropWaterDemandMm: Math.round(cropDemand),
      estimatedEffectiveRainMm: hasSeasonalOutlook ? Math.round(effectiveRain) : null,
      estimatedSupplementalIrrigationMm: hasSeasonalOutlook ? Math.round(irrigationGap) : null,
      estimatedSupplementalLitresPerAcre: hasSeasonalOutlook ? Math.round(irrigationGap * 4046.86) : null,
      irrigationLevel,
      irrigationAdvice,
      meanTemperatureC: Number(meanTemp.toFixed(1)),
      meanHumidityPct: Math.round(meanHumidity),
      dryDays,
      stages,
      confidence: hasSeasonalOutlook ? (evaluationDays <= 46 ? 'Moderate' : 'Seasonal outlook — lower confidence') : 'Limited — seasonal outlook unavailable',
      confidenceNote: hasSeasonalOutlook
        ? `${cycleCovered ? 'The available seasonal window covers this listed crop duration.' : `Only ${evaluationDays} days of this ${cropDuration}-day crop cycle are assessed; the full crop cycle is not covered.`} The outlook is ensemble model guidance, not a day-by-day guarantee. Confirm variety, sowing date, water access and local agronomy before planting.`
        : 'A validated 90–120 day local seasonal rainfall outlook is unavailable. The crop ranking is provisional and no crop-period irrigation gap has been calculated. Refresh when the seasonal provider is reachable and confirm with local agricultural guidance.'
    };
    return { crop, score, risk, reason: reasonParts.join(' '), advisory };
  }).sort((a, b) => b.score - a.score);
}
function saveRecommendations(userId, farmId, input, weather = {}) {
  const scored = scoreCrops(input, weather);
  const batchKey = crypto.randomUUID();
  transaction(() => {
    for (const item of scored) run(`INSERT INTO recommendations(user_id,farm_id,crop_id,suitability_score,risk_level,reason,inputs_json,model_version,batch_key,advisory_json)
      VALUES(?,?,?,?,?,?,?,'location-seasonal-advisory-v2',?,?)`, [userId, farmId || null, item.crop.id, item.score, item.risk, item.reason, JSON.stringify(input), batchKey, JSON.stringify(item.advisory)]);
  });
  return recommendationRows(userId);
}
function weatherCodeInfo(code) {
  const n = Number(code);
  if (n === 0) return { condition: 'Clear sky', icon: '☀️' };
  if ([1,2].includes(n)) return { condition: 'Partly cloudy', icon: '🌤️' };
  if (n === 3) return { condition: 'Overcast', icon: '☁️' };
  if ([45,48].includes(n)) return { condition: 'Fog', icon: '🌫️' };
  if ([51,53,55,56,57].includes(n)) return { condition: 'Drizzle', icon: '🌦️' };
  if ([61,63,65,66,67,80,81,82].includes(n)) return { condition: 'Rain showers', icon: '🌧️' };
  if ([71,73,75,77,85,86].includes(n)) return { condition: 'Snow', icon: '🌨️' };
  if ([95,96,99].includes(n)) return { condition: 'Thunderstorm', icon: '⛈️' };
  return { condition: 'Variable conditions', icon: '🌤️' };
}
async function fetchJson(url, timeout = 10000) {
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'ClimateSaathi/2.1' }, signal: AbortSignal.timeout(timeout) });
  if (!response.ok) throw new Error(`Weather provider returned HTTP ${response.status}`);
  return response.json();
}
async function resolveFarmCoordinates(farm) {
  if (farm?.latitude != null && farm?.longitude != null && Number.isFinite(Number(farm.latitude)) && Number.isFinite(Number(farm.longitude))) return { latitude: Number(farm.latitude), longitude: Number(farm.longitude) };
  const location = `${farm?.village || farm?.district || DEFAULT_LOCATION.village}, ${farm?.district || DEFAULT_LOCATION.district}, ${farm?.state || DEFAULT_LOCATION.state}, India`;
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
    const data = await fetchJson(url, 7000);
    if (data.results?.[0]) return { latitude: data.results[0].latitude, longitude: data.results[0].longitude, name: data.results[0].name };
  } catch (_) {}
  throw new Error('Could not locate the saved farm coordinates. Choose the correct village or district in My Farm, or use GPS coordinates before relying on weather data.');
}
function summarizeSeasonal(daily) {
  const sumAvailable = (rows, key) => {
    const values = rows.map(row => row[key]).filter(value => value != null && Number.isFinite(Number(value))).map(Number);
    return values.length ? values.reduce((total, value) => total + value, 0) : null;
  };
  const meanAvailable = (rows, key) => {
    const values = rows.map(row => row[key]).filter(value => value != null && Number.isFinite(Number(value))).map(Number);
    return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
  };
  const windows = [0,30,60,90].map(start => {
    const rows = daily.slice(start, start + 30);
    if (!rows.length) return null;
    const rain = sumAvailable(rows, 'rain');
    const et0 = sumAvailable(rows, 'et0');
    const temp = meanAvailable(rows, 'temp');
    return { label: `${start + 1}–${start + rows.length} days`, days: rows.length, rainfallMm: rain == null ? null : Math.round(rain), rainfallDataDays: rows.filter(row => row.rain != null).length, meanTemperatureC: temp == null ? null : Number(temp.toFixed(1)), et0Mm: et0 == null ? null : Math.round(et0), et0DataDays: rows.filter(row => row.et0 != null).length };
  }).filter(Boolean);
  const rain = sumAvailable(daily, 'rain');
  const et0 = sumAvailable(daily, 'et0');
  const temp = meanAvailable(daily, 'temp');
  return { periods: windows, totalRainfallMm: rain == null ? null : Math.round(rain), totalEt0Mm: et0 == null ? null : Math.round(et0), averageTemperatureC: temp == null ? null : Number(temp.toFixed(1)), dailyCount: daily.length, rainfallDataDays: daily.filter(row => row.rain != null).length, temperatureDataDays: daily.filter(row => row.temp != null).length, et0DataDays: daily.filter(row => row.et0 != null).length };
}
async function fetchWeatherData(farm, forceRefresh = false) {
  let coords = null;
  let cacheKey = '';
  try {
    coords = await resolveFarmCoordinates(farm);
    cacheKey = `${coords.latitude.toFixed(3)},${coords.longitude.toFixed(3)}`;
    const cached = weatherCache.get(cacheKey);
    if (!forceRefresh && cached && Date.now() - cached.savedAt < WEATHER_CACHE_MS) return cached.value;
  const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
  forecastUrl.search = new URLSearchParams({ latitude: String(coords.latitude), longitude: String(coords.longitude), current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m', daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code', forecast_days: '16', timezone: 'Asia/Kolkata' }).toString();
  const seasonalUrl = new URL('https://seasonal-api.open-meteo.com/v1/seasonal');
  seasonalUrl.search = new URLSearchParams({ latitude: String(coords.latitude), longitude: String(coords.longitude), hourly: 'temperature_2m,relative_humidity_2m,precipitation,et0_fao_evapotranspiration', forecast_days: String(SEASONAL_DAYS), models: 'ecmwf_seasonal_ensemble_mean_seamless', timezone: 'Asia/Kolkata', cell_selection: 'land' }).toString();
    const [forecastResult, seasonalResult] = await Promise.allSettled([fetchJson(forecastUrl.toString(), 10000), fetchJson(seasonalUrl.toString(), 16000)]);
    if (forecastResult.status !== 'fulfilled') throw forecastResult.reason;
    const data = forecastResult.value;
    const current = data.current || {};
    if (current.temperature_2m == null || !Array.isArray(data.daily?.time) || !data.daily.time.length) throw new Error('The weather provider did not return current conditions and a daily forecast for these coordinates.');
    const currentInfo = weatherCodeInfo(current.weather_code);
    const forecastDaily = (data.daily?.time || []).map((date, i) => {
      const info = weatherCodeInfo(data.daily.weather_code?.[i]);
      return { date, day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }), icon: info.icon, condition: info.condition, high: data.daily.temperature_2m_max?.[i], low: data.daily.temperature_2m_min?.[i], rain: data.daily.precipitation_probability_max?.[i] ?? null, rainfallMm: data.daily.precipitation_sum?.[i] ?? null };
    });
    let seasonal = { available: false, horizonDays: 0, daily: [], periods: [], source: 'Open-Meteo seasonal forecast unavailable', confidence: 'Unavailable', summary: 'A 120-day seasonal model outlook could not be loaded. The crop ranking uses current weather and location-based crop information only.' };
    if (seasonalResult.status === 'fulfilled') {
      // The Seasonal API exposes these fields at 6-hourly resolution. Aggregate them
      // locally into India-local calendar days; unsupported daily aggregations would
      // make the provider reject the entire request.
      const raw = seasonalResult.value;
      const times = raw.hourly?.time || [];
      const buckets = new Map();
      for (let i = 0; i < times.length; i += 1) {
        const date = String(times[i]).slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
        const bucket = buckets.get(date) || { date, tempSum: 0, humiditySum: 0, rain: 0, et0: 0, tempCount: 0, humidityCount: 0, rainCount: 0, et0Count: 0 };
        const valueAt = (series) => series?.[i] == null ? NaN : Number(series[i]);
        const temp = valueAt(raw.hourly.temperature_2m);
        const humidity = valueAt(raw.hourly.relative_humidity_2m);
        const rain = valueAt(raw.hourly.precipitation);
        const et0 = valueAt(raw.hourly.et0_fao_evapotranspiration);
        if (Number.isFinite(temp)) { bucket.tempSum += temp; bucket.tempCount += 1; }
        if (Number.isFinite(humidity)) { bucket.humiditySum += humidity; bucket.humidityCount += 1; }
        if (Number.isFinite(rain)) { bucket.rain += rain; bucket.rainCount += 1; }
        if (Number.isFinite(et0)) { bucket.et0 += et0; bucket.et0Count += 1; }
        buckets.set(date, bucket);
      }
      const daily = [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date)).map((day) => ({
        date: day.date,
        temp: day.tempCount ? day.tempSum / day.tempCount : null,
        rain: day.rainCount ? day.rain : null,
        humidity: day.humidityCount ? day.humiditySum / day.humidityCount : null,
        et0: day.et0Count ? day.et0 : null
      }));
      const totals = summarizeSeasonal(daily);
      seasonal = { available: daily.filter(day => day.temp != null && day.rain != null && day.et0 != null).length >= 90, horizonDays: daily.length, daily, ...totals, source: 'Open-Meteo Seasonal Forecast · ECMWF ensemble mean', model: 'ECMWF Seasonal Seamless (EC46 + SEAS5)', confidence: daily.length >= 90 ? 'Ensemble outlook — uncertainty rises with lead time' : 'Partial seasonal outlook', confidenceNote: 'Model guidance represents regional patterns at about 36 km resolution, not a farm-level guarantee. The first 46 days use sub-seasonal guidance; later periods rely on seasonal model output.', summary: `The ensemble outlook covers ${daily.length} days. It indicates broad temperature and rainfall patterns for planning, not exact daily rain events.` };
    }
    const result = { available: true, location: farm?.village || farm?.district || coords.name || DEFAULT_LOCATION.district, coordinates: coords, source: 'Open-Meteo Best Match forecast model', model: 'Open-Meteo Best Match', modelTime: current.time || null, retrievedAt: new Date().toISOString(), isDemo: false, current: { temp: current.temperature_2m == null ? null : Math.round(Number(current.temperature_2m)), feels: current.apparent_temperature == null ? (current.temperature_2m == null ? null : Math.round(Number(current.temperature_2m))) : Math.round(Number(current.apparent_temperature)), condition: currentInfo.condition, description: currentInfo.condition, humidity: current.relative_humidity_2m == null ? null : Math.round(Number(current.relative_humidity_2m)), rain: current.precipitation == null ? null : Number(current.precipitation), wind: current.wind_speed_10m == null ? null : Math.round(Number(current.wind_speed_10m)), icon: currentInfo.icon }, forecasts: forecastDaily.slice(0,5), forecastDaily, seasonal, advisory: 'Current conditions are model-estimated for the selected coordinates, not a direct farm weather-station observation. The next 16 days support short-range planning; the 90–120 day ECMWF seasonal ensemble is broad guidance with increasing uncertainty.' };
    weatherCache.set(cacheKey, { savedAt: Date.now(), value: result });
    return result;
  } catch (error) {
    return { available: false, location: farm?.village || farm?.district || 'Selected farm', coordinates: coords, source: 'Live weather unavailable', model: null, modelTime: null, retrievedAt: new Date().toISOString(), isDemo: false, current: { temp: null, feels: null, condition: 'Unavailable', description: 'Live forecast unavailable', humidity: null, rain: null, wind: null, icon: '—' }, forecasts: [], forecastDaily: [], seasonal: { available: false, horizonDays: 0, daily: [], periods: [], source: 'Unavailable', confidence: 'Unavailable', confidenceNote: 'No seasonal model data was retrieved. Do not infer rainfall or irrigation requirements from missing data.', summary: 'Seasonal forecast unavailable.' }, advisory: 'Live weather could not be retrieved for the selected coordinates. No sample weather values are shown. Check the farm pin and internet connection, then refresh.', error: safeText(error.message, 180) };
  }
}
// Share concurrent requests and keep the last verified forecast visible during temporary provider outages.
async function getWeather(farm, forceRefresh = false) {
  const locationKey = farm?.latitude != null && farm?.longitude != null
    ? `${Number(farm.latitude).toFixed(3)},${Number(farm.longitude).toFixed(3)}`
    : `${safeText(farm?.village || farm?.district || DEFAULT_LOCATION.village, 80).toLowerCase()},${safeText(farm?.state || DEFAULT_LOCATION.state, 80).toLowerCase()}`;
  const cached = weatherCache.get(locationKey);
  const now = Date.now();
  if (!forceRefresh && cached && now - cached.savedAt < WEATHER_CACHE_MS) return cached.value;
  if ((weatherRateLimitedUntil.get(locationKey) || 0) > now) {
    if (cached) return { ...cached.value, isStale: true, advisory: cached.value.advisory + ' Showing the last successful forecast because the weather provider is temporarily rate-limiting requests.' };
    return {
      available: false, location: farm?.village || farm?.district || 'Selected farm', coordinates: null,
      source: 'Live weather unavailable', model: null, modelTime: null, retrievedAt: new Date().toISOString(), isDemo: false,
      current: { temp: null, feels: null, condition: 'Unavailable', description: 'Live forecast unavailable', humidity: null, rain: null, wind: null, icon: '—' },
      forecasts: [], forecastDaily: [],
      seasonal: { available: false, horizonDays: 0, daily: [], periods: [], source: 'Unavailable', confidence: 'Unavailable', confidenceNote: 'No seasonal model data was retrieved. Do not infer rainfall or irrigation requirements from missing data.', summary: 'Seasonal forecast unavailable.' },
      advisory: 'The weather provider is temporarily rate-limiting requests. Please wait a few minutes before refreshing.', error: 'Weather provider rate limit (HTTP 429).'
    };
  }
  if (weatherInFlight.has(locationKey)) return weatherInFlight.get(locationKey);
  const request = (async () => {
    const result = await fetchWeatherData(farm, forceRefresh);
    if (!result.available && /HTTP 429|Too Many Requests/i.test(String(result.error || ''))) {
      weatherRateLimitedUntil.set(locationKey, Date.now() + WEATHER_RATE_LIMIT_COOLDOWN_MS);
      if (cached) return { ...cached.value, isStale: true, advisory: cached.value.advisory + ' Showing the last successful forecast because the weather provider is temporarily rate-limiting requests.', providerWarning: 'Weather provider rate limit; last successful data shown.' };
    }
    return result;
  })();
  weatherInFlight.set(locationKey, request);
  try { return await request; }
  finally { if (weatherInFlight.get(locationKey) === request) weatherInFlight.delete(locationKey); }
}
async function geocodeLocationName(query) {
  const q = safeText(query, 120);
  if (q.length < 2) return null;
  const parts = q.split(',').map((part) => part.trim()).filter(Boolean);
  const candidates = [...new Set([parts[0], q])];
  for (const candidate of candidates) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(candidate)}&count=12&language=en&format=json`;
    const data = await fetchJson(url, 7000);
    const indian = (data.results || []).filter((item) => !item.country_code || item.country_code === 'IN');
    if (!indian.length) continue;
    const normalize = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const wanted = parts.slice(1).map(normalize).filter(Boolean);
    const ranked = indian.map((item) => {
      const admin = [item.admin1, item.admin2, item.admin3].map(normalize);
      const score = wanted.reduce((total, part) => total + (admin.some((value) => value.includes(part) || part.includes(value)) ? 2 : 0), 0);
      return { item, score };
    }).sort((a, b) => b.score - a.score);
    const match = ranked[0]?.item;
    if (match) return { latitude: Number(match.latitude), longitude: Number(match.longitude), name: match.name, admin1: match.admin1 || '', admin2: match.admin2 || '' };
  }
  return null;
}
async function searchLocations(query) {
  const q = safeText(query, 100);
  if (q.length < 2) return { results: [] };
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
  const data = await fetchJson(url, 7000);
  return { results: (data.results || []).filter((item) => !item.country_code || item.country_code === 'IN').map((item) => ({ name: item.name, admin1: item.admin1 || '', admin2: item.admin2 || '', country: item.country || 'India', latitude: item.latitude, longitude: item.longitude, label: [item.name, item.admin2, item.admin1].filter(Boolean).join(', ') })) };
}
function notify(userId, type, severity, title, message, url = '/#/notifications') {
  const result = run('INSERT INTO notifications(user_id,type,severity,title,message) VALUES(?,?,?,?,?)', [userId, type, severity, title, message]);
  sendPushToUser(userId, title, message, url).catch(() => {});
  sendSmsToUser(userId, title, message).catch((error) => console.warn('SMS delivery failed:', error.message));
  return result;
}
async function sendSmsToUser(userId, title, message) {
  const accountSid=process.env.TWILIO_ACCOUNT_SID, authToken=process.env.TWILIO_AUTH_TOKEN, from=process.env.TWILIO_FROM_NUMBER;
  if(!accountSid||!authToken||!from)return;
  const recipient=get('SELECT phone,sms_enabled FROM users WHERE id=?',[userId]);
  if(!recipient?.sms_enabled||!/^\+[1-9]\d{7,14}$/.test(recipient.phone||''))return;
  const body=new URLSearchParams({To:recipient.phone,From:from,Body:`${title}: ${message}`.slice(0,1500)});
  const response=await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,{method:'POST',headers:{Authorization:`Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,'Content-Type':'application/x-www-form-urlencoded'},body});
  if(!response.ok)throw new Error(`Twilio returned HTTP ${response.status}`);
}
async function sendPushToUser(userId, title, message, url) {
  if (!webPush || !process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return;
  const subscriptions = all('SELECT id,subscription_json FROM push_subscriptions WHERE user_id=?', [userId]);
  await Promise.all(subscriptions.map(async (item) => {
    try { await webPush.sendNotification(JSON.parse(item.subscription_json), JSON.stringify({ title, body: message, url })); }
    catch (error) { if ([404, 410].includes(error.statusCode)) run('DELETE FROM push_subscriptions WHERE id=?', [item.id]); }
  }));
}
async function climateData(forceRefresh = false) { return getLiveEnso(forceRefresh); }
function dispatchDueCropTasks() {
  try {
    const due=all("SELECT t.id,t.title,t.instructions,t.due_date,p.user_id,c.name AS crop_name FROM crop_plan_tasks t JOIN crop_plans p ON p.id=t.plan_id JOIN crops c ON c.id=p.crop_id WHERE t.is_completed=0 AND t.reminder_sent_at IS NULL AND t.due_date<=date('now','+5 hours','+30 minutes') AND p.status='active' LIMIT 250");
    for(const task of due){
      notify(task.user_id,'reminder','medium',task.crop_name+': '+task.title,'Today’s farming step: '+task.instructions,'/#/farm');
      run('UPDATE crop_plan_tasks SET reminder_sent_at=? WHERE id=?',[new Date().toISOString(),task.id]);
    }
  } catch(error) { console.warn('Crop task reminder check failed:',error.message); }
}
async function handleApi(req, res, url, body) {
  const pathname = url.pathname; const method = req.method;
  const { session, user } = getRequestUser(req);
  const needAuth = () => ensureAuth(res, user);
  const needWrite = () => needAuth() && ensureCsrf(req, res, session);

  if (method === 'GET' && pathname === '/api/health') return sendJson(res, 200, { status: 'ok', app: 'ClimateSaathi', timestamp: new Date().toISOString(), runtime: process.version });
  if (method === 'POST' && pathname === '/api/public/chat') {
    const ip = req.socket.remoteAddress || 'public';
    const now = Date.now();
    const attempt = publicChatAttempts.get(ip) || { count: 0, first: now };
    if (now - attempt.first > 60000) { attempt.count = 0; attempt.first = now; }
    if (attempt.count >= 5) return sendError(res, 429, 'Please wait a minute before asking another question.');
    attempt.count += 1; publicChatAttempts.set(ip, attempt);
    const message = safeText(body.message, 1200);
    if (message.length < 2) return sendError(res, 400, 'Type a question first.');
    try {
      const language = ['en','te','hi','ta','kn','mr'].includes(body.language) ? body.language : 'en';
      const history = (Array.isArray(body.history) ? body.history : []).slice(-4);
      const answer = await generateFarmerAnswer({ message, history, language });
      return sendJson(res, 200, { success: true, reply: answer.reply, model: answer.model });
    } catch (error) {
      const status = error.code === 'AI_NOT_CONFIGURED' ? 503 : error.code === 'AI_PROVIDER_ERROR' ? 502 : 500;
      return sendError(res, status, safeText(error.message, 260) || 'The assistant could not answer just now.');
    }
  }
  if (method === 'GET' && pathname === '/api/public/config') return sendJson(res, 200, { demoAvailable: process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO === 'true', aiEnabled: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) });
  if (method === 'GET' && pathname === '/api/session') return sendJson(res, 200, user ? { authenticated: true, user, farm: farmFor(user.id), csrf: session.csrf } : { authenticated: false });
  if (method === 'GET' && pathname === '/api/public/overview') {
    const latitude = clampNumber(url.searchParams.get('latitude'), -90, 90);
    const longitude = clampNumber(url.searchParams.get('longitude'), -180, 180);
    const selectedName = safeText(url.searchParams.get('location') || '', 100);
    const farm = { ...DEFAULT_LOCATION, state: safeText(url.searchParams.get('state') || DEFAULT_LOCATION.state, 100), district: selectedName || DEFAULT_LOCATION.district, village: selectedName || DEFAULT_LOCATION.village, latitude: latitude ?? DEFAULT_LOCATION.latitude, longitude: longitude ?? DEFAULT_LOCATION.longitude, irrigation_type: 'unknown', soil_type: 'unknown' };
    const [weather, climate] = await Promise.all([getWeather(farm), climateData()]);
    const recommendations = scoreCrops({ season: currentSeasonIndia(), soil_type: 'unknown', irrigation: 'unknown' }, weather).slice(0, 3).map((item) => ({ ...item.crop, score: item.score, suitability_score: item.score, risk_level: item.risk, reason: item.reason, advisory: item.advisory }));
    return sendJson(res, 200, { farm, weather, climate, recommendations, season: currentSeasonIndia(), updatedAt: new Date().toISOString() });
  }
  if (method === 'GET' && pathname === '/api/locations/search') {
    try { return sendJson(res, 200, await searchLocations(url.searchParams.get('q') || '')); }
    catch (_) { return sendJson(res, 200, { results: [] }); }
  }
  if (method === 'GET' && pathname === '/api/push/config') return sendJson(res, 200, { supported: Boolean(webPush && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY), publicKey: process.env.VAPID_PUBLIC_KEY || '' });

  if (method === 'POST' && pathname === '/api/auth/login') {
    const ip = req.socket.remoteAddress || 'local'; const attempt = loginAttempts.get(ip) || { count: 0, first: Date.now() };
    if (Date.now() - attempt.first > 900000) { attempt.count = 0; attempt.first = Date.now(); }
    if (attempt.count >= 12) return sendError(res, 429, 'Too many sign-in attempts. Please try again in 15 minutes.');
    const email = safeText(body.email, 200).toLowerCase(); const password = String(body.password || '');
    const account = get('SELECT * FROM users WHERE email=?', [email]); let valid = false;
    if (account?.password_hash?.startsWith('scrypt$')) {
      const [, salt, hash] = account.password_hash.split('$'); const derived = crypto.scryptSync(password, salt, 64); const expected = Buffer.from(hash, 'hex');
      valid = expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
    }
    if (!valid) { attempt.count += 1; loginAttempts.set(ip, attempt); return sendError(res, 401, 'Email or password is incorrect. Please try again.'); }
    loginAttempts.delete(ip); const csrf = sessionCookie(res, account.id);
    return sendJson(res, 200, { success: true, csrf, user: { id: account.id, name: account.name, email: account.email, language: account.language }, farm: farmFor(account.id) });
  }
  if (method === 'POST' && pathname === '/api/auth/register') {
    const name = safeText(body.name, 100); const email = safeText(body.email, 200).toLowerCase(); const password = String(body.password || '');
    if (name.length < 2) return sendError(res, 400, 'Please enter your name.');
    if (!validEmail(email)) return sendError(res, 400, 'Enter a valid email address.');
    if (password.length < 8) return sendError(res, 400, 'Use a password with at least 8 characters.');
    if (get('SELECT id FROM users WHERE email=?', [email])) return sendError(res, 409, 'An account with this email already exists.');
    const account = run('INSERT INTO users(name,email,password_hash,language) VALUES(?,?,?,?)', [name, email, passwordHash(password), 'en']);
    run(`INSERT INTO farms(user_id,state,district,village,soil_type,irrigation_type,latitude,longitude) VALUES(?,?,?,?,'unknown','unknown',?,?)`, [account.lastInsertRowid, DEFAULT_LOCATION.state, DEFAULT_LOCATION.district, DEFAULT_LOCATION.village, DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude]);
    notify(account.lastInsertRowid, 'system', 'low', 'Welcome to PlantPulse', 'Your farm profile is ready. Add a few details to explore crop recommendations.');
    const csrf = sessionCookie(res, account.lastInsertRowid);
    return sendJson(res, 201, { success: true, csrf, user: { id: account.lastInsertRowid, name, email, language: 'en' }, farm: farmFor(account.lastInsertRowid) });
  }
  if (method === 'POST' && pathname === '/api/auth/logout') {
    if (!needWrite()) return; const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
    return sendJson(res, 200, { success: true });
  }

  if (!pathname.startsWith('/api/')) return false;
  if (!needAuth()) return;
  if (method === 'POST' && pathname === '/api/push/subscribe') {
    if (!needWrite()) return;
    const subscription = body.subscription;
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) return sendError(res, 400, 'A valid browser push subscription is required.');
    run('INSERT INTO push_subscriptions(user_id,endpoint,subscription_json) VALUES(?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,subscription_json=excluded.subscription_json,updated_at=CURRENT_TIMESTAMP', [user.id, subscription.endpoint, JSON.stringify(subscription)]);
    return sendJson(res, 200, { success: true, remotePushConfigured: Boolean(webPush && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) });
  }
  if (method === 'DELETE' && pathname === '/api/push/subscribe') {
    if (!needWrite()) return;
    const endpoint = safeText(body.endpoint, 2000);
    if (endpoint) run('DELETE FROM push_subscriptions WHERE user_id=? AND endpoint=?', [user.id, endpoint]);
    return sendJson(res, 200, { success: true });
  }

  if (method === 'GET' && pathname === '/api/dashboard') {
    const farm = farmFor(user.id);
    const weather = await getWeather(farm);
    let recommendations = [];
    try {
      recommendations = recommendationRows(user.id);
      const latest = get('SELECT created_at FROM recommendations WHERE user_id=? ORDER BY id DESC LIMIT 1', [user.id]);
      const isStale = !latest || (Date.now() - new Date(latest.created_at.replace(' ', 'T') + (latest.created_at.includes('Z') ? '' : 'Z')).getTime()) > 6 * 3600000;
      if (!recommendations.length || isStale) recommendations = saveRecommendations(user.id, farm?.id, { soil_type: farm?.soil_type || 'unknown', irrigation: farm?.irrigation_type || 'unknown', soil_ph: farm?.soil_ph, season: currentSeasonIndia(), location: farm?.district || DEFAULT_LOCATION.district }, weather);
    } catch (error) {
      console.warn('Dashboard crop recommendation refresh failed:', error.message);
      try { recommendations = recommendationRows(user.id); } catch (_) { recommendations = []; }
    }
    const notifications = all('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC,id DESC LIMIT 4', [user.id]);
    const unreadCount = Number(get('SELECT COUNT(*) AS count FROM notifications WHERE user_id=? AND is_read=0', [user.id]).count);
    const climate = await climateData();
    return sendJson(res, 200, { user, farm, weather, climate, recommendations: recommendations.slice(0, 3), notifications, unreadCount, season: currentSeasonIndia() });
  }
  if (method === 'GET' && pathname === '/api/crops') {
    const saved = new Set(all('SELECT crop_id FROM saved_crops WHERE user_id=?', [user.id]).map((row) => Number(row.crop_id)));
    return sendJson(res, 200, { crops: all('SELECT * FROM crops ORDER BY name').map((crop) => ({ ...crop, saved: saved.has(Number(crop.id)) })) });
  }
  let match = pathname.match(/^\/api\/crops\/(\d+)$/);
  if (method === 'GET' && match) {
    const crop = cropFor(Number(match[1])); if (!crop) return sendError(res, 404, 'Crop not found.');
    const saved = Boolean(get('SELECT id FROM saved_crops WHERE user_id=? AND crop_id=?', [user.id, crop.id]));
    const latestAdvisory = recommendationRows(user.id).find((row) => Number(row.id) === Number(crop.id));
    return sendJson(res, 200, { crop: { ...crop, saved, advisory: latestAdvisory?.advisory || null, suitability_score: latestAdvisory?.suitability_score ?? null, risk_level: latestAdvisory?.risk_level ?? null, reason: latestAdvisory?.reason ?? '' } });
  }
  if (method === 'POST' && pathname === '/api/advisory/recommend') {
    if (!needWrite()) return;
    let farm = farmFor(user.id);
    if (body.location_name || body.latitude != null || body.longitude != null) {
      const locationName = safeText(body.location_name || body.district || farm?.district || DEFAULT_LOCATION.district, 120);
      const parts = locationName.split(',').map((part) => part.trim());
      let selectedLatitude = clampNumber(body.latitude, -90, 90);
      let selectedLongitude = clampNumber(body.longitude, -180, 180);
      let geocodedLocation = null;
      if (selectedLatitude == null || selectedLongitude == null) {
        geocodedLocation = await geocodeLocationName(locationName).catch(() => null);
        if (!geocodedLocation) return sendError(res, 400, 'Please choose your location from the suggestions, or use your current GPS location.');
        selectedLatitude = geocodedLocation.latitude; selectedLongitude = geocodedLocation.longitude;
      }
      const update = { farm_name: farm?.farm_name || '', state: safeText(geocodedLocation?.admin1 || body.state || parts[2] || farm?.state || DEFAULT_LOCATION.state, 100), district: safeText(geocodedLocation?.admin2 || body.district || parts[1] || geocodedLocation?.name || parts[0] || DEFAULT_LOCATION.district, 100), village: safeText(geocodedLocation?.name || body.village || parts[0] || locationName, 120), farm_size_acres: farm?.farm_size_acres ?? null, soil_type: safeText(body.soil_type || farm?.soil_type || 'unknown', 40), irrigation_type: safeText(body.irrigation || farm?.irrigation_type || 'unknown', 40), latitude: selectedLatitude, longitude: selectedLongitude, nitrogen: clampNumber(body.nitrogen, 0, 500, farm?.nitrogen), phosphorus: clampNumber(body.phosphorus, 0, 500, farm?.phosphorus), potassium: clampNumber(body.potassium, 0, 500, farm?.potassium), soil_ph: clampNumber(body.soil_ph, 3, 11, farm?.soil_ph) };
      if (farm) {
        run(`UPDATE farms SET farm_name=?,state=?,district=?,village=?,farm_size_acres=?,soil_type=?,irrigation_type=?,latitude=?,longitude=?,nitrogen=?,phosphorus=?,potassium=?,soil_ph=?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?`, [...Object.values(update), user.id]);
      } else {
        run(`INSERT INTO farms(farm_name,state,district,village,farm_size_acres,soil_type,irrigation_type,latitude,longitude,nitrogen,phosphorus,potassium,soil_ph,user_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [...Object.values(update), user.id]);
      }
      farm = farmFor(user.id);
      weatherCache.delete(`${Number(farm.latitude).toFixed(3)},${Number(farm.longitude).toFixed(3)}`);
    }
    const input = { soil_type: safeText(body.soil_type || farm?.soil_type || 'unknown', 30), irrigation: safeText(body.irrigation || farm?.irrigation_type || 'unknown', 30), season: safeText(body.season || currentSeasonIndia(), 20), soil_ph: clampNumber(body.soil_ph, 3, 11, farm?.soil_ph), nitrogen: clampNumber(body.nitrogen, 0, 500, farm?.nitrogen), phosphorus: clampNumber(body.phosphorus, 0, 500, farm?.phosphorus), potassium: clampNumber(body.potassium, 0, 500, farm?.potassium), location: farm?.district || DEFAULT_LOCATION.district };
    const weather = await getWeather(farm);
    const results = saveRecommendations(user.id, farm?.id, input, weather);
    // Notifications are secondary: they must not fail a successfully generated crop analysis.
    try { notify(user.id, 'crop', 'low', 'మీ ప్రాంతానికి పంట సూచనలు సిద్ధంగా ఉన్నాయి', 'మీ ప్రాంతపు వాతావరణం, 120 రోజుల seasonal outlook, పంట కాలం ఆధారంగా crop shortlist సిద్ధమైంది. విత్తే ముందు స్థానిక వ్యవసాయ అధికారుల సలహా తీసుకోండి.'); }
    catch (notificationError) { console.warn('[advisory/recommend] notification skipped:', notificationError.message); }
    return sendJson(res, 200, { recommendations: results, weather, generatedAt: new Date().toISOString(), model: 'Location + short-range weather + seasonal ensemble screening' });
  }
  if (method === 'GET' && pathname === '/api/recommendations') {
    let recommendations = recommendationRows(user.id);
    if (!recommendations.length) { const farm = farmFor(user.id); const weather = await getWeather(farm); recommendations = saveRecommendations(user.id, farm?.id, { soil_type: farm?.soil_type || 'unknown', irrigation: farm?.irrigation_type || 'unknown', soil_ph: farm?.soil_ph, season: currentSeasonIndia() }, weather); }
    return sendJson(res, 200, { recommendations, model: 'Location and seasonal outlook screening' });
  }
  if (method === 'GET' && pathname === '/api/farm') return sendJson(res, 200, { farm: farmFor(user.id) });
  if (method === 'PUT' && pathname === '/api/farm') {
    if (!needWrite()) return;
    const current = farmFor(user.id);
    let latitude = clampNumber(body.latitude, -90, 90);
    let longitude = clampNumber(body.longitude, -180, 180);
    const nextLocation = `${safeText(body.village || body.district || current?.village || DEFAULT_LOCATION.village, 100)}, ${safeText(body.district || current?.district || DEFAULT_LOCATION.district, 100)}, ${safeText(body.state || current?.state || DEFAULT_LOCATION.state, 100)}`;
    if (latitude == null || longitude == null) {
      const locationChanged = safeText(body.district, 100) !== safeText(current?.district, 100) || safeText(body.village, 100) !== safeText(current?.village, 100) || safeText(body.state, 100) !== safeText(current?.state, 100);
      if (locationChanged) {
        const geocoded = await geocodeLocationName(nextLocation).catch(() => null);
        if (!geocoded) return sendError(res, 400, 'Choose a farm location from Crop Advisor so the weather can be matched accurately.');
        latitude = geocoded.latitude; longitude = geocoded.longitude;
      } else { latitude = current?.latitude ?? DEFAULT_LOCATION.latitude; longitude = current?.longitude ?? DEFAULT_LOCATION.longitude; }
    }
    const values = { farm_name: safeText(body.farm_name, 150), state: safeText(body.state || DEFAULT_LOCATION.state, 100), district: safeText(body.district || DEFAULT_LOCATION.district, 100), village: safeText(body.village || body.district || DEFAULT_LOCATION.village, 120), farm_size_acres: clampNumber(body.farm_size_acres, 0, 100000), soil_type: safeText(body.soil_type || 'unknown', 40), irrigation_type: safeText(body.irrigation_type || 'unknown', 40), latitude, longitude, nitrogen: clampNumber(body.nitrogen, 0, 500), phosphorus: clampNumber(body.phosphorus, 0, 500), potassium: clampNumber(body.potassium, 0, 500), soil_ph: clampNumber(body.soil_ph, 3, 11) };
    if (current) run(`UPDATE farms SET farm_name=?,state=?,district=?,village=?,farm_size_acres=?,soil_type=?,irrigation_type=?,latitude=?,longitude=?,nitrogen=?,phosphorus=?,potassium=?,soil_ph=?,updated_at=CURRENT_TIMESTAMP WHERE user_id=?`, [...Object.values(values), user.id]);
    else run(`INSERT INTO farms(farm_name,state,district,village,farm_size_acres,soil_type,irrigation_type,latitude,longitude,nitrogen,phosphorus,potassium,soil_ph,user_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [...Object.values(values), user.id]);
    // A changed farm location or optional soil profile must never keep the previous crop ranking on screen.
    run('DELETE FROM recommendations WHERE user_id=?', [user.id]);
    const savedFarm = farmFor(user.id);
    return sendJson(res, 200, { success: true, farm: savedFarm });
  }
  if (method === 'GET' && pathname === '/api/crop-plans') {
    const plans=all("SELECT p.*,c.name AS crop_name,c.local_name,c.icon,c.duration_days FROM crop_plans p JOIN crops c ON c.id=p.crop_id WHERE p.user_id=? ORDER BY CASE p.status WHEN 'active' THEN 0 ELSE 1 END,p.created_at DESC",[user.id]);
    return sendJson(res,200,{plans:plans.map(p=>({...p,tasks:all('SELECT * FROM crop_plan_tasks WHERE plan_id=? ORDER BY due_date,id',[p.id]),dailyLogs:all('SELECT * FROM crop_daily_logs WHERE plan_id=? ORDER BY log_date DESC,id DESC LIMIT 45',[p.id])}))});
  }
  match=pathname.match(/^\/api\/crop-plans\/(\d+)\/logs$/);
  if(method==='POST'&&match){
    if(!needWrite())return;
    const plan=get('SELECT p.id FROM crop_plans p WHERE p.id=? AND p.user_id=?',[Number(match[1]),user.id]);
    if(!plan)return sendError(res,404,'Crop plan not found.');
    const logDate=safeText(body.log_date,10);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(logDate)||Number.isNaN(Date.parse(logDate+'T00:00:00Z')))return sendError(res,400,'Choose a valid observation date.');
    const stage=safeText(body.growth_stage,80),condition=safeText(body.plant_condition,80),moisture=safeText(body.soil_moisture,40),notes=safeText(body.notes,1200);
    const rainfall=clampNumber(body.rainfall_mm,0,1000);
    run('INSERT INTO crop_daily_logs(plan_id,log_date,growth_stage,plant_condition,soil_moisture,rainfall_mm,notes) VALUES(?,?,?,?,?,?,?) ON CONFLICT(plan_id,log_date) DO UPDATE SET growth_stage=excluded.growth_stage,plant_condition=excluded.plant_condition,soil_moisture=excluded.soil_moisture,rainfall_mm=excluded.rainfall_mm,notes=excluded.notes,updated_at=CURRENT_TIMESTAMP',[plan.id,logDate,stage||null,condition||null,moisture||null,rainfall,notes||null]);
    return sendJson(res,200,{success:true,log:get('SELECT * FROM crop_daily_logs WHERE plan_id=? AND log_date=?',[plan.id,logDate])});
  }
  match=pathname.match(/^\/api\/crop-plans\/(\d+)\/start$/);
  if(method==='POST'&&match){
    if(!needWrite())return; const crop=cropFor(Number(match[1])); if(!crop)return sendError(res,404,'Crop not found.');
    const sowingDate=safeText(body.sowing_date,10); if(!/^\d{4}-\d{2}-\d{2}$/.test(sowingDate)||Number.isNaN(Date.parse(sowingDate+'T00:00:00Z')))return sendError(res,400,'Choose a valid sowing date.');
    if(get("SELECT id FROM crop_plans WHERE user_id=? AND crop_id=? AND status='active'",[user.id,crop.id]))return sendError(res,409,'You already have an active plan for this crop.');
    const result=run('INSERT INTO crop_plans(user_id,crop_id,sowing_date) VALUES(?,?,?)',[user.id,crop.id,sowingDate]); const planId=Number(result.lastInsertRowid); const days=Math.max(45,Number(crop.duration_days)||100);
    const tasks=[[0,'Sowing day','Sowing','Prepare a suitable seedbed. Verify soil moisture and use a locally recommended variety, seed rate, spacing and sowing depth.'],[Math.round(days*.07),'Check emergence','Germination','Inspect several field spots for emergence and gaps. Identify the cause of poor emergence before re-sowing.'],[Math.round(days*.15),'Seedling and plant-population check','Establishment','Check plant population, weeds, crusting and early pest damage. Follow local crop guidance for gap filling or thinning.'],[Math.round(days*.25),'Weed and drainage check','Vegetative growth','Remove weeds while small and keep drainage channels clear without damaging roots.'],[Math.round(days*.35),'Nutrient review','Vegetative growth','Use soil-test results and local crop recommendations before applying fertilizer. Do not guess a dose.'],[Math.round(days*.5),'Root-zone moisture check','Vegetative growth','Check soil moisture and recent rainfall. Irrigate only when needed and avoid waterlogging.'],[Math.round(days*.62),'Pest and disease scouting','Crop protection','Inspect leaves and stems. Get symptoms identified locally before using any pesticide.'],[Math.round(days*.72),'Flowering-stage protection','Flowering','Monitor moisture stress, heat and pests. Follow local advice and protect pollinators.'],[Math.round(days*.84),'Pod or grain development check','Reproductive growth','Monitor crop condition, disease and moisture; use local advisories for irrigation and crop protection.'],[Math.round(days*.94),'Pre-harvest readiness','Maturity','Check variety-specific maturity signs and prepare clean, dry storage and harvest equipment.'],[days,'Harvest and storage','Harvest','Harvest at locally recommended maturity. Dry and store produce safely; record yield and lessons.']];
    const insert=database.prepare('INSERT INTO crop_plan_tasks(plan_id,title,instructions,due_date,stage,priority) VALUES(?,?,?,?,?,?)');
    for(const [offset,title,stage,instructions] of tasks){const due=new Date(sowingDate+'T00:00:00Z');due.setUTCDate(due.getUTCDate()+offset);insert.run(planId,title,instructions,due.toISOString().slice(0,10),stage,offset===0?'high':'normal');}
    notify(user.id,'crop','low',crop.name+' farming plan started','Your dated crop checklist is ready. Open My Farm to follow each step.','/#/farm');
    return sendJson(res,201,{success:true,plan:get('SELECT * FROM crop_plans WHERE id=?',[planId]),tasks:all('SELECT * FROM crop_plan_tasks WHERE plan_id=? ORDER BY due_date,id',[planId])});
  }
  match=pathname.match(/^\/api\/crop-plan-tasks\/(\d+)$/);
  if(method==='PATCH'&&match){if(!needWrite())return;const task=get('SELECT t.*,p.id AS owner_plan_id FROM crop_plan_tasks t JOIN crop_plans p ON p.id=t.plan_id WHERE t.id=? AND p.user_id=?',[Number(match[1]),user.id]);if(!task)return sendError(res,404,'Crop task not found.');run('UPDATE crop_plan_tasks SET is_completed=?,completed_at=? WHERE id=?',[body.is_completed?1:0,body.is_completed?new Date().toISOString():null,task.id]);const left=Number(get('SELECT COUNT(*) AS count FROM crop_plan_tasks WHERE plan_id=? AND is_completed=0',[task.owner_plan_id]).count);if(!left)run("UPDATE crop_plans SET status='completed',completed_at=? WHERE id=?",[new Date().toISOString(),task.owner_plan_id]);else run("UPDATE crop_plans SET status='active',completed_at=NULL WHERE id=?",[task.owner_plan_id]);return sendJson(res,200,{success:true,remaining:left});}
  if (method === 'GET' && pathname === '/api/saved-crops') return sendJson(res, 200, { crops: all('SELECT c.*,s.created_at AS saved_at FROM saved_crops s JOIN crops c ON c.id=s.crop_id WHERE s.user_id=? ORDER BY s.created_at DESC', [user.id]) });
  match = pathname.match(/^\/api\/saved-crops\/(\d+)$/);
  if (method === 'POST' && match) {
    if (!needWrite()) return; const crop = cropFor(Number(match[1])); if (!crop) return sendError(res, 404, 'Crop not found.');
    run('INSERT OR IGNORE INTO saved_crops(user_id,crop_id) VALUES(?,?)', [user.id, crop.id]); return sendJson(res, 200, { success: true, saved: true });
  }
  if (method === 'DELETE' && match) { if (!needWrite()) return; run('DELETE FROM saved_crops WHERE user_id=? AND crop_id=?', [user.id, Number(match[1])]); return sendJson(res, 200, { success: true, saved: false }); }
  if (method === 'GET' && pathname === '/api/weather') return sendJson(res, 200, await getWeather(farmFor(user.id), url.searchParams.get('refresh') === '1'));
  if (method === 'GET' && pathname === '/api/climate') return sendJson(res, 200, await climateData(url.searchParams.get('refresh') === '1'));
  if (method === 'GET' && pathname === '/api/chat/status') return sendJson(res, 200, { enabled: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY), model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' });
  if (method === 'POST' && pathname === '/api/chat') {
    if (!needWrite()) return;
    const message = safeText(body.message, 2000);
    if (message.length < 2) return sendError(res, 400, 'Type a farming question first.');
    const now = Date.now();
    const attempt = chatAttempts.get(user.id) || { count: 0, first: now };
    if (now - attempt.first > 60000) { attempt.count = 0; attempt.first = now; }
    if (attempt.count >= 12) return sendError(res, 429, 'You have sent several questions. Please wait a minute and try again.');
    attempt.count += 1; chatAttempts.set(user.id, attempt);
    try {
      const farm = farmFor(user.id);
      const [weather, climate] = await Promise.all([getWeather(farm), climateData()]);
      const plans = all("SELECT p.id,p.sowing_date,c.name AS crop_name FROM crop_plans p JOIN crops c ON c.id=p.crop_id WHERE p.user_id=? AND p.status='active' ORDER BY p.created_at DESC LIMIT 5", [user.id])
        .map(plan => ({
          ...plan,
          tasks: all('SELECT title,due_date,stage,is_completed FROM crop_plan_tasks WHERE plan_id=? ORDER BY due_date LIMIT 30', [plan.id]),
          dailyLogs: all('SELECT log_date,growth_stage,plant_condition,soil_moisture,rainfall_mm,notes FROM crop_daily_logs WHERE plan_id=? ORDER BY log_date DESC LIMIT 7', [plan.id])
        }));
      const result = await generateFarmerAnswer({ message, history: body.history, farmer: farm, weather, enso: climate, cropPlans: plans, language: user.language || 'en' });
      return sendJson(res, 200, { success: true, reply: result.reply, model: result.model, generatedAt: new Date().toISOString() });
    } catch (error) {
      const status = error.code === 'AI_NOT_CONFIGURED' ? 503 : error.code === 'AI_PROVIDER_ERROR' ? 502 : 500;
      return sendError(res, status, safeText(error.message, 300) || 'The farmer assistant could not answer. Please try again.');
    }
  }
  if (method === 'GET' && pathname === '/api/calendar') {
    const today = new Date(); const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    const todayText = today.toISOString().slice(0, 10); const tomorrowText = tomorrow.toISOString().slice(0, 10);
    const due = all(`SELECT * FROM calendar_events WHERE user_id=? AND reminder_enabled=1 AND reminder_sent=0 AND event_date BETWEEN ? AND ? AND is_completed=0`, [user.id, todayText, tomorrowText]);
    for (const event of due) {
      notify(user.id, 'reminder', 'medium', `Farm reminder: ${event.title}`, `Your planned activity is due ${event.event_date === todayText ? 'today' : 'tomorrow'}. ${event.description || ''}`.trim());
      run('UPDATE calendar_events SET reminder_sent=1 WHERE id=? AND user_id=?', [event.id, user.id]);
    }
    return sendJson(res, 200, { events: all('SELECT e.*,c.name AS crop_name FROM calendar_events e LEFT JOIN crops c ON c.id=e.crop_id WHERE e.user_id=? ORDER BY e.event_date ASC,e.id ASC', [user.id]) });
  }
  if (method === 'POST' && pathname === '/api/calendar') {
    if (!needWrite()) return; const title = safeText(body.title, 180); const date = safeText(body.event_date, 10); const description = safeText(body.description, 1000);
    if (title.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) return sendError(res, 400, 'Enter an activity name and a valid date.');
    const cropId = body.crop_id ? Number(body.crop_id) : null; const created = run('INSERT INTO calendar_events(user_id,crop_id,title,event_date,description,reminder_enabled) VALUES(?,?,?,?,?,?)', [user.id, cropId, title, date, description, body.reminder_enabled === false ? 0 : 1]);
    return sendJson(res, 201, { event: get('SELECT * FROM calendar_events WHERE id=?', [created.lastInsertRowid]) });
  }
  match = pathname.match(/^\/api\/calendar\/(\d+)$/);
  if (method === 'PATCH' && match) {
    if (!needWrite()) return; const event = get('SELECT * FROM calendar_events WHERE id=? AND user_id=?', [Number(match[1]), user.id]); if (!event) return sendError(res, 404, 'Calendar activity not found.');
    run('UPDATE calendar_events SET is_completed=? WHERE id=? AND user_id=?', [body.is_completed ? 1 : 0, event.id, user.id]); return sendJson(res, 200, { success: true });
  }
  if (method === 'DELETE' && match) { if (!needWrite()) return; run('DELETE FROM calendar_events WHERE id=? AND user_id=?', [Number(match[1]), user.id]); return sendJson(res, 200, { success: true }); }
  if (method === 'GET' && pathname === '/api/notifications') {
    const notifications = all('SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC,id DESC', [user.id]); const unreadCount = Number(get('SELECT COUNT(*) AS count FROM notifications WHERE user_id=? AND is_read=0', [user.id]).count);
    return sendJson(res, 200, { notifications, unreadCount });
  }
  match = pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
  if (method === 'PATCH' && match) { if (!needWrite()) return; const result = run('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?', [Number(match[1]), user.id]); return sendJson(res, 200, { success: true, updated: result.changes }); }
  if (method === 'POST' && pathname === '/api/notifications/read-all') { if (!needWrite()) return; run('UPDATE notifications SET is_read=1 WHERE user_id=?', [user.id]); return sendJson(res, 200, { success: true }); }
  match = pathname.match(/^\/api\/notifications\/(\d+)$/);
  if (method === 'DELETE' && match) { if (!needWrite()) return; run('DELETE FROM notifications WHERE id=? AND user_id=?', [Number(match[1]), user.id]); return sendJson(res, 200, { success: true }); }
  if (method === 'GET' && pathname === '/api/profile') return sendJson(res, 200, { user: get('SELECT id,name,email,language,phone,sms_enabled,created_at FROM users WHERE id=?',[user.id]), farm: farmFor(user.id) });
  if (method === 'PUT' && pathname === '/api/profile') {
    if (!needWrite()) return; const name = safeText(body.name, 100); const language = ['en', 'te', 'hi', 'ta', 'kn', 'mr'].includes(body.language) ? body.language : 'en';
    if (name.length < 2) return sendError(res, 400, 'Please enter a name with at least 2 characters.');
    const phone=safeText(body.phone,20); if(phone&&!/^\+[1-9]\d{7,14}$/.test(phone))return sendError(res,400,'Enter phone in international format, e.g. +919876543210.');
    const smsEnabled=body.sms_enabled===true||body.sms_enabled==='1'?1:0; if(smsEnabled&&!phone)return sendError(res,400,'Add a phone number before enabling SMS alerts.');
    run('UPDATE users SET name=?,language=?,phone=?,sms_enabled=?,updated_at=CURRENT_TIMESTAMP WHERE id=?',[name,language,phone||null,smsEnabled,user.id]);
    return sendJson(res,200,{success:true,user:get('SELECT id,name,email,language,phone,sms_enabled,created_at FROM users WHERE id=?',[user.id])});
  }
  return sendError(res, 404, 'API endpoint not found.');
}

const contentTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
async function serveStatic(req, res, pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { res.writeHead(400); res.end('Bad request'); return; }
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const filePath = path.resolve(PUBLIC_DIR, relative);
  if (!filePath.startsWith(`${PUBLIC_DIR}${path.sep}`) && filePath !== path.join(PUBLIC_DIR, 'index.html')) { res.writeHead(403); res.end('Forbidden'); return; }
  let target = filePath;
  try {
    const stat = fs.statSync(target);
    if (stat.isDirectory()) target = path.join(target, 'index.html');
    const data = fs.readFileSync(target);
    const extension = path.extname(target).toLowerCase();
    const headers = { 'Content-Type': contentTypes[extension] || 'application/octet-stream', 'Content-Length': data.length, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };
    if (target.includes(`${path.sep}assets${path.sep}`) && process.env.NODE_ENV === 'production') headers['Cache-Control'] = 'public, max-age=86400';
    else headers['Cache-Control'] = 'no-cache';
    res.writeHead(200, headers); res.end(data);
  } catch {
    if (!path.extname(decoded) || decoded.endsWith('/')) {
      const index = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'));
      res.writeHead(200, { 'Content-Type': contentTypes['.html'], 'Content-Length': index.length, 'Cache-Control': 'no-cache' }); res.end(index);
    } else { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); }
  }
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      const body = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) ? await readBody(req) : {};
      const result = await handleApi(req, res, url, body);
      if (result === false && !res.writableEnded) sendError(res, 404, 'API endpoint not found.');
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end('Method not allowed'); return; }
    return serveStatic(req, res, url.pathname);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) sendError(res, error.status || 500, error.status ? error.message : 'Something went wrong. Please try again.');
    else res.end();
  }
});

initializeDatabase();
// Daily task reminders are dispatched at approximately 05:30 Asia/Kolkata on UTC-hosted servers.
dispatchDueCropTasks();
const cropReminderTimer=setInterval(dispatchDueCropTasks,15*60*1000); cropReminderTimer.unref();
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🌱 ClimateSaathi is running at http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== 'production' || process.env.SEED_DEMO === 'true') console.log('Local demo login: demo@plantpulse.in / PlantPulse@123');
  console.log(`SQLite database: ${DB_FILE}`);
  console.log('Weather provider: Open-Meteo forecast + ECMWF seasonal outlook (internet required)');
  console.log('Remote push: ' + (webPush && process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY ? 'VAPID configured' : 'browser-local only until VAPID keys are configured'));
  console.log(`Runtime: ${process.version} (uses Node built-in SQLite)`);
});

let closing = false;
function shutdown() {
  if (closing) return; closing = true;
  console.log('\nClosing ClimateSaathi…');
  server.close(() => { closeDatabase(); process.exit(0); });
  setTimeout(() => { closeDatabase(); process.exit(1); }, 8000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);