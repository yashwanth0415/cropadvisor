'use strict';

const assert = require('node:assert/strict');
const { getLiveEnso, generateFarmerAnswer } = require('../src/integrations');

const discussionHtml = `
<html><body>
<p>12 November 2026</p>
<p>ENSO Alert System Status: <a>El Niño Advisory</a></p>
<p>Synopsis: El Niño continues to strengthen, with a strong-to-very strong El Niño likely through January-March 2027.</p>
<h2>Discussion</h2>
<p>The next ENSO Diagnostics Discussion is scheduled for 10 December 2026.</p>
</body></html>`;

const probabilityHtml = `
<html><body><h2>Issued November 2026</h2>
<table>
<tr><th>Season</th><th>Month 1</th><th>Month 2</th><th>Month 3</th><th>La Nina</th><th>Neutral</th><th>El Nino</th></tr>
<tr><td>OND</td><td>Oct</td><td>Nov</td><td>Dec</td><td>0</td><td>0</td><td>100</td></tr>
<tr><td>NDJ</td><td>Nov</td><td>Dec</td><td>Jan</td><td>0</td><td>0</td><td>100</td></tr>
</table></body></html>`;

async function main() {
  const originalFetch = global.fetch;
  global.fetch = async (url) => ({
    ok: true,
    status: 200,
    text: async () => String(url).includes('/probabilities/') ? probabilityHtml : discussionHtml
  });
  try {
    const result = await getLiveEnso(true);
    assert.equal(result.available, true);
    assert.equal(result.phase, 'El Niño');
    assert.equal(result.status, 'El Niño Advisory');
    assert.equal(result.date, '12 November 2026');
    assert.equal(result.probabilityIssued, 'November 2026');
    assert.equal(result.nextDiscussionDate, '10 December 2026');
    assert.deepEqual(result.probabilities.slice(0, 2), [
      { season: 'OND', laNina: 0, neutral: 0, elNino: 100 },
      { season: 'NDJ', laNina: 0, neutral: 0, elNino: 100 }
    ]);

    const savedGeminiKey = process.env.GEMINI_API_KEY;
    const savedGoogleKey = process.env.GOOGLE_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    await assert.rejects(
      () => generateFarmerAnswer({ message: 'How should I irrigate?', farmer: {}, weather: {}, enso: {} }),
      (error) => error && error.code === 'AI_NOT_CONFIGURED'
    );
    if (savedGeminiKey !== undefined) process.env.GEMINI_API_KEY = savedGeminiKey;
    if (savedGoogleKey !== undefined) process.env.GOOGLE_API_KEY = savedGoogleKey;
    process.stdout.write('NOAA parsing and Gemini configuration smoke tests passed.\n');
  } finally {
    global.fetch = originalFetch;
  }
}

main().catch((error) => {
  process.stderr.write(String(error.stack || error) + '\n');
  process.exitCode = 1;
});