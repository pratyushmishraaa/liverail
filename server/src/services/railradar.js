import ApiUsage from '../models/ApiUsage.js';

/*
  All outbound calls to RailRadar live here.
  The API key never leaves this file.

  Responsibilities:
  - Attach Authorization header
  - Increment the usage counter on every call
  - Handle 429 (quota exceeded) by flagging the month record and throwing
  - Handle 404 as a known "not found" case
  - Throw descriptive errors for everything else
*/

const BASE_URL = 'https://api.railradar.in';

function currentMonth() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function incrementUsage() {
  const month = currentMonth();
  await ApiUsage.findOneAndUpdate(
    { month },
    { $inc: { calls: 1 }, $setOnInsert: { month } },
    { upsert: true, new: true }
  );
}

async function isQuotaBlocked() {
  const month = currentMonth();
  const record = await ApiUsage.findOne({ month }).lean();
  return record?.rateLimitHit === true;
}

async function markRateLimitHit() {
  const month = currentMonth();
  await ApiUsage.findOneAndUpdate(
    { month },
    { $set: { rateLimitHit: true, rateLimitAt: new Date() } },
    { upsert: true }
  );
}

async function request(path) {
  const key = process.env.RAILRADAR_API_KEY;
  if (!key) {
    throw new Error('RAILRADAR_API_KEY is not set.');
  }

  if (await isQuotaBlocked()) {
    throw Object.assign(new Error('RailRadar quota exhausted for this month.'), {
      code: 'QUOTA_EXHAUSTED',
    });
  }

  const url = `${BASE_URL}${path}`;
  let res;

  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000), // 10 s timeout
    });
  } catch (err) {
    throw Object.assign(new Error(`Network error calling RailRadar: ${err.message}`), {
      code: 'NETWORK_ERROR',
    });
  }

  // Count every attempt, including errors, as per the doc
  await incrementUsage();

  if (res.status === 429) {
    await markRateLimitHit();
    throw Object.assign(new Error('RailRadar rate limit hit (429).'), {
      code: 'RATE_LIMITED',
    });
  }

  if (res.status === 404) {
    throw Object.assign(new Error(`Not found: ${path}`), { code: 'NOT_FOUND' });
  }

  if (!res.ok) {
    throw Object.assign(new Error(`RailRadar error ${res.status} for ${path}`), {
      code: 'API_ERROR',
      status: res.status,
    });
  }

  return res.json();
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Search trains by name or number.
 * GET /v1/lookup/search/trains?q=<query>
 */
export async function searchTrains(query) {
  const encoded = encodeURIComponent(query);
  const body = await request(`/v1/lookup/search/trains?q=${encoded}`);
  return body.data ?? body;
}

/**
 * Fetch schedule and stops for a train.
 * GET /v1/trains/:number
 */
export async function fetchSchedule(number) {
  const body = await request(`/v1/trains/${encodeURIComponent(number)}`);
  return body.data ?? body;
}

/**
 * Fetch the full route geometry (track shape) for a train.
 * GET /v1/trains/:number/route
 */
export async function fetchRoute(number) {
  const body = await request(`/v1/trains/${encodeURIComponent(number)}/route`);
  return body.data ?? body;
}

/**
 * Fetch the live position, delay and next halt for a train.
 * GET /v1/trains/:number/live
 */
export async function fetchLive(number) {
  const body = await request(`/v1/trains/${encodeURIComponent(number)}/live`);
  return body.data ?? body;
}
