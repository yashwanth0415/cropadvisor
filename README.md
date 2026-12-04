# Climate Saathi — Climate Risk & Crop Action Companion

**Climate Saathi — Climate alerts. Crop guidance. Safer farming.**

PlantPulse is a farmer-facing, mobile-first crop planning application. A farmer can begin with **only a village, town, district or phone location**. The home dashboard then shows crops that may fit the location and current crop season. Soil type, pH and a soil-test report are optional refinements—not prerequisites.

## Run locally

**Requirement:** Node.js 22.5 or newer (Node 22 LTS or Node 24 recommended).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

The first start creates the SQLite database automatically. No PHP, MySQL server, manual import or frontend build command is required.

### Local demo account

- Email: `demo@plantpulse.in`
- Password: `PlantPulse@123`

This sample account is seeded automatically for local development. **It is not created when `NODE_ENV=production`**, and its credentials are not shown on a production login page. Production deployments should create real farmer accounts through registration. Only set `SEED_DEMO=true` for a temporary, access-controlled demo environment; do not expose the demo account on a public production site.

The local demo farm starts in **Warangal, Telangana**. Use the Crop Advisor location search or GPS action to select another location. The farmer dashboard refreshes recommendations after the selected location is saved.

## How the advisory works

1. **Location first:** the farmer selects a village/town/district or uses the device's GPS. Coordinates are resolved using Open-Meteo geocoding.
2. **Current and short-range weather:** the app retrieves local current conditions and up to 16 days of forecast data from Open-Meteo.
3. **Crop-cycle outlook:** it requests an ECMWF ensemble seasonal model outlook and assesses the first 90–120 days (or the listed crop duration, up to 120 days). Valid 6-hourly model fields are aggregated into local calendar days; the interface groups the resulting values into 30-day periods.
4. **Crop screening:** the advisory ranks the crop catalogue using current season alignment, seasonal temperature/rainfall, estimated reference evapotranspiration, crop duration and published catalogue attributes. Optional soil type/pH/N-P-K values can refine the score.
5. **Water planning:** only when a sufficiently long seasonal outlook is available, it estimates a broad crop water-demand gap and shows an irrigation category plus indicative supplemental water. If the seasonal feed is unavailable, it does not invent a crop-period rainfall total or zero-water estimate; it labels irrigation as Review and advises checking local rainfall, field soil moisture and reliable water access. Crop-stage reminders help farmers focus on flowering, pod/grain formation and other sensitive periods.

### Weather horizon — important distinction

The landing page renders immediately; the chosen location’s weather and crop preview load in the background. The regular Open-Meteo forecast endpoint provides short-range weather (up to 16 days). The 90–120 day view comes from a **seasonal ensemble model**, not a day-by-day deterministic forecast. The seasonal model is regional guidance with uncertainty that increases with lead time; it must not be described as an exact forecast for a particular farm or a guaranteed rainfall amount. If seasonal data is unavailable, the app marks the outlook as unavailable/limited and does not label sample values as live weather.

Open-Meteo references:

- Forecast API: <https://open-meteo.com/en/docs>
- Seasonal forecast API: <https://open-meteo.com/en/docs/seasonal-forecast-api>
- Geocoding API: <https://open-meteo.com/en/docs/geocoding-api>

## Main product features

- Separate PlantPulse marketing landing page with location preview; the page renders first and location data fills in asynchronously.
- Search a village, town or district; optional GPS detection.
- Home dashboard automatically shows **Suitable crops on your land** without asking for soil inputs.
- Location-based crop shortlist and transparent planning scores; without seasonal data the ranking is explicitly provisional.
- Crop detail pages with growing duration, approximate growth stages, risk and irrigation guidance; long-range irrigation gaps are shown only when seasonal model data is present.
- Current weather and 16-day forecast.
- 90–120 day seasonal outlook split into 30-day periods.
- Optional soil report section: soil type, pH, N, P and K.
- My Farm profile, saved crops, crop calendar and in-app reminders.
- Browser text-to-speech for crop advice in the selected language where the browser has a compatible voice.
- English, Telugu, Hindi, Tamil, Kannada and Marathi language options (core navigation and important farmer-facing sections are localized; review all translations with native agricultural speakers before rollout).
- Light and dark themes, intro/page transitions, micro-interactions and responsive layouts.
- In-app alerts plus optional Web Push subscriptions.

## Notifications / background push

The app always has an in-app notifications centre. To deliver background push notifications when the app is closed, the server needs VAPID keys and the browser must grant notification permission. Push requires HTTPS in production; `localhost` is treated as a secure context for development.

After `npm install`, generate keys:

```bash
npm run vapid:generate
```

Copy the generated public and private keys to `.env`:

```env
VAPID_PUBLIC_KEY=your-public-key
VAPID_PRIVATE_KEY=your-private-key
VAPID_SUBJECT=mailto:hello@plantpulse.in
```

Restart the app, sign in, then enable notifications from **Profile → Preferences**. Keep VAPID private keys secret and never commit `.env`.

## Environment configuration

Copy `.env.example` to `.env` and set a strong unique `APP_SECRET` before deployment.

```env
NODE_ENV=development
PORT=3000
SEED_DEMO=false
APP_SECRET=replace-with-a-random-secret-of-at-least-32-characters
APP_TIMEZONE=Asia/Kolkata
DEFAULT_STATE=Telangana
DEFAULT_DISTRICT=Warangal
DEFAULT_VILLAGE=Warangal
DATA_DIR=./data
```

Generate a strong secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Weather and geocoding use Open-Meteo endpoints and do not require an API key. The app caches location weather briefly to reduce repeated requests.

## Deploy

- **Install/build command:** `npm install`
- **Start command:** `npm start`
- **Runtime:** Node.js 22.5+
- Set `NODE_ENV=production`; demo account seeding is disabled by default. Keep `SEED_DEMO=false`.
- Set `APP_SECRET` to a new random value (at least 32 characters); production startup refuses the development placeholder.
- Configure `PORT` if the provider does not provide one.
- Set `DATA_DIR` to a persistent mounted volume such as `/var/data`.
- Enable HTTPS for production sessions and Web Push.
- Add VAPID environment variables only if background push is required.

The app stores accounts, farm profiles, recommendations, saved crops, calendar events, notifications and push subscriptions in `data/plantpulse.sqlite`. **Use a persistent disk.** An ephemeral host filesystem will lose user data after a redeploy/restart. SQLite is appropriate for a single app instance; for multiple instances or high concurrency, migrate persistence to a managed shared database.

### Docker

```bash
docker build -t plantpulse .
docker run --rm -p 3000:3000 \
  -e NODE_ENV=production \
  -e APP_SECRET="your-long-random-secret" \
  -e DATA_DIR=/app/data \
  -v plantpulse-data:/app/data \
  plantpulse
```

## Agricultural accuracy and safe-use limits

This project is a functional product prototype, **not a certified agronomy decision system**.

- The crop score is a transparent **rules-based planning score**, not a trained ML model, yield forecast, probability of success or harvest guarantee. When live weather is unavailable the interface labels the preview data and does not calculate a crop-period irrigation gap.
- Crop durations, crop coefficients and water profiles are generic catalogue-level approximations. Local variety, sowing date, soil texture, effective rainfall, water source, irrigation method and farm management can materially change requirements.
- The liters-per-acre value is a rough conversion of the modeled water-depth gap and is shown before field losses and irrigation efficiency; do not treat it as an irrigation prescription.
- A crop whose duration is longer than the available 120-day outlook is clearly marked as only partially assessed and receives a duration penalty.
- Verify crop choice, seed variety, sowing window, pest and disease management and irrigation schedule with the local agriculture department/KVK/extension officer before planting.
- The ENSO page remains a contextual/manual placeholder and is **not a live NOAA feed**. Do not infer a district's rainfall from an ENSO label alone.
- Browser speech depends on the device's language voice being available. Translations need native agricultural review before public release.
- Weather fallback values, when shown, are labelled sample preview only. Do not use demo values to make field decisions.

## Project structure

```text
plantpulse/
├── database/
│   └── schema.sql
├── data/                         # Created at runtime; keep persistent
├── public/
│   ├── assets/css/                # Design system and responsive refinements
│   ├── assets/js/app.js           # Landing page, farmer UI and interactions
│   ├── assets/images/
│   ├── index.html
│   ├── manifest.webmanifest
│   └── sw.js                      # Service worker and push events
├── src/
│   ├── db.js                      # Built-in SQLite and seed catalogue
│   └── server.js                  # HTTP server, sessions, API and weather
├── .env.example
├── Dockerfile
├── package.json
└── README.md
```


## Climate Saathi crop journeys and SMS configuration

Saved crops can be started as crop journeys from **My Farm**. Starting a journey records the sowing date and creates a dated checklist from sowing through harvest. Tasks are planning prompts, not a substitute for variety-specific agricultural extension guidance; fertilizer and pesticide doses must be confirmed locally.

Farmers can optionally add an international-format mobile number (India: +91 followed by the 10-digit number) and explicitly opt in to SMS alerts in Profile. SMS delivery is disabled until a site operator configures `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM_NUMBER` in the server environment. The sender must be approved for the destination and comply with applicable telecom/DLT rules. Browser push remains separate and requires VAPID keys.

**Climate-risk integrity:** the ENSO panel remains a manually configured context placeholder, not a live NOAA feed or district disaster predictor. ENSO phase alone cannot predict a local drought, flood or cyclone. Operational early warnings require dated verified official climate bulletins plus location-specific weather/hazard feeds, source attribution, lead time and uncertainty. The app must not issue fabricated alerts.
