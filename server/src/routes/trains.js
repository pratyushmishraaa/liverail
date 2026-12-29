import { Router } from 'express';
import * as railradar from '../services/railradar.js';
import { getTrainWithRoute, getLiveStatus, getCachedLiveStatus } from '../services/cache.js';
import { searchLimiter, apiLimiter } from '../middleware/rateLimiter.js';
import ApiUsage from '../models/ApiUsage.js';

const router = Router();

// ── GET /api/trains?q=<query> ─────────────────────────────────────────────────
// Search trains by name or number.
// Cached for 1 day at the RailRadar layer (no DB cache for search results —
// the result set changes rarely and each query string is unique).
router.get('/', searchLimiter, async (req, res) => {
  const q = req.query.q?.trim();
  if (!q || q.length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters.' });
  }

  try {
    const results = await railradar.searchTrains(q);
    return res.json({ data: results });
  } catch (err) {
    return handleApiError(res, err);
  }
});

// ── GET /api/trains/:number ───────────────────────────────────────────────────
// Returns schedule and full route geometry for a train.
// Served from MongoDB cache (1-day schedule, 7-day route).
router.get('/:number', apiLimiter, async (req, res) => {
  const number = req.params.number.trim().toUpperCase();

  try {
    const train = await getTrainWithRoute(number);
    return res.json({ data: train });
  } catch (err) {
    return handleApiError(res, err);
  }
});

// ── GET /api/trains/:number/live ──────────────────────────────────────────────
// Returns the latest cached live status for a train.
// Will refresh from RailRadar if the cache is older than 3 minutes.
router.get('/:number/live', apiLimiter, async (req, res) => {
  const number    = req.params.number.trim().toUpperCase();
  const startDate = req.query.date; // optional ISO date, e.g. "2026-12-29"

  try {
    const result = await getLiveStatus(number, startDate);
    return res.json(result);
  } catch (err) {
    if (err.code === 'RATE_LIMITED' || err.code === 'QUOTA_EXHAUSTED') {
      // Serve stale cache rather than an error
      const stale = await getCachedLiveStatus(number, startDate);
      if (stale) {
        return res.json({ ...stale, quotaWarning: true });
      }
    }
    return handleApiError(res, err);
  }
});

// ── GET /api/usage ────────────────────────────────────────────────────────────
// Returns API usage stats for the current month.
// Useful for a dashboard or health check.
router.get('/meta/usage', async (req, res) => {
  const month = currentMonth();
  const record = await ApiUsage.findOne({ month }).lean();
  return res.json({
    month,
    calls:         record?.calls         ?? 0,
    remaining:     record?.remaining     ?? null,
    rateLimitHit:  record?.rateLimitHit  ?? false,
    rateLimitAt:   record?.rateLimitAt   ?? null,
  });
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function currentMonth() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

function handleApiError(res, err) {
  switch (err.code) {
    case 'NOT_FOUND':
      return res.status(404).json({ error: 'Train not found.' });
    case 'RATE_LIMITED':
    case 'QUOTA_EXHAUSTED':
      return res.status(503).json({ error: 'Service temporarily unavailable due to quota limits.' });
    case 'NETWORK_ERROR':
      return res.status(502).json({ error: 'Could not reach upstream data provider.' });
    default:
      console.error('[Route] Unhandled error:', err.message);
      return res.status(500).json({ error: 'Internal server error.' });
  }
}

export default router;
