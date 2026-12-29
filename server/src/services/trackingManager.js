import * as turf from '@turf/turf';
import { getLiveStatus, getCachedLiveStatus, getTrainWithRoute } from './cache.js';

/*
  Tracking manager: owns the per-train polling loop and Socket.IO fan-out.

  Live response shape (confirmed from RailRadar):
  {
    trainNumber, trainName, startDate, lastUpdatedAt, status,
    isLive, trackingMode, delayMinutes,
    nextHalt:        { stationCode, stationName, sequence, distance },
    currentLocation: { stationCode, stationName, status, distanceFromOriginKm,
                       distanceFromLastStationKm, segmentProgress,
                       speedKmh, delayMinutes }
  }
*/

const POLL_INTERVAL_MS = 3 * 60 * 1000;

const tracked = new Map();
let _io = null;

export function init(io) {
  _io = io;
}

// ── Position helpers ──────────────────────────────────────────────────────────

function distanceToPoint(routeGeometry, distanceKm) {
  if (!routeGeometry?.coordinates?.length || distanceKm == null) return null;
  try {
    const line  = turf.lineString(routeGeometry.coordinates);
    const point = turf.along(line, distanceKm, { units: 'kilometers' });
    return point.geometry.coordinates; // [lon, lat]
  } catch {
    return null;
  }
}

function buildPayload(number, liveResult, train) {
  const { data, fromCache, fetchedAt } = liveResult;

  if (!data) {
    return {
      number,
      trackingMode: 'scheduled',
      isLive: false,
      position: null,
      speedKmh: null,
      delayMinutes: null,
      nextHalt: null,
      currentLocation: null,
      fetchedAt: fetchedAt ?? null,
      fromCache,
    };
  }

  const loc        = data.currentLocation ?? {};
  const distanceKm = loc.distanceFromOriginKm ?? null;
  const position   = distanceToPoint(train?.routeGeometry, distanceKm);

  // Not live if isLive=false, or if our cached copy is more than 10 minutes old
  const tenMinAgo = Date.now() - 10 * 60 * 1000;
  const dataAge   = fetchedAt ? new Date(fetchedAt).getTime() : 0;
  const isLive    = data.isLive === true && dataAge > tenMinAgo;

  return {
    number,
    trackingMode:        data.trackingMode             ?? (isLive ? 'live' : 'estimated'),
    isLive,
    status:              data.status                   ?? null,
    position,
    speedKmh:            loc.speedKmh                  ?? null,
    distanceFromOriginKm: distanceKm,
    delayMinutes:        data.delayMinutes             ?? loc.delayMinutes ?? null,
    nextHalt:            data.nextHalt                 ?? null,
    currentLocation: {
      stationCode: loc.stationCode  ?? null,
      stationName: loc.stationName  ?? null,
      status:      loc.status       ?? null,
    },
    lastUpdatedAt:       data.lastUpdatedAt            ?? null,
    fetchedAt:           fetchedAt                     ?? null,
    fromCache,
  };
}

// ── Polling ───────────────────────────────────────────────────────────────────

async function poll(number) {
  const entry = tracked.get(number);
  if (!entry || entry.watchers.size === 0) return;

  let liveResult;
  try {
    liveResult = await getLiveStatus(number);
  } catch (err) {
    if (err.code === 'RATE_LIMITED' || err.code === 'QUOTA_EXHAUSTED') {
      const stale = await getCachedLiveStatus(number);
      if (stale) {
        liveResult = { ...stale, quotaWarning: true };
      } else {
        emitError(number, err.code);
        return;
      }
    } else if (err.code === 'NOT_FOUND') {
      emitError(number, 'NOT_FOUND');
      stopTracking(number);
      return;
    } else {
      console.error(`[Tracker] Poll error for ${number}:`, err.message);
      return;
    }
  }

  let train = null;
  try {
    train = await getTrainWithRoute(number);
  } catch {
    // Route failure won't kill the update — position will just be null
  }

  const payload = buildPayload(number, liveResult, train);
  entry.lastPayload = payload;
  _io.to(`train:${number}`).emit('train:update', payload);
}

function emitError(number, code) {
  _io.to(`train:${number}`).emit('train:error', { number, code });
}

function stopTracking(number) {
  const entry = tracked.get(number);
  if (!entry) return;
  clearInterval(entry.intervalId);
  tracked.delete(number);
}

// ── Socket event handlers ─────────────────────────────────────────────────────

export function handleWatch(socket, number) {
  if (!number || typeof number !== 'string') return;
  const trainNum = number.trim().toUpperCase();
  socket.join(`train:${trainNum}`);

  if (!tracked.has(trainNum)) {
    tracked.set(trainNum, { watchers: new Set(), intervalId: null, lastPayload: null });
  }

  const entry = tracked.get(trainNum);
  entry.watchers.add(socket.id);

  if (entry.lastPayload) {
    socket.emit('train:update', entry.lastPayload);
  }

  if (entry.watchers.size === 1) {
    poll(trainNum);
    entry.intervalId = setInterval(() => poll(trainNum), POLL_INTERVAL_MS);
    console.log(`[Tracker] Started polling for ${trainNum}`);
  }
}

export function handleUnwatch(socket, number) {
  if (!number || typeof number !== 'string') return;
  const trainNum = number.trim().toUpperCase();
  socket.leave(`train:${trainNum}`);

  const entry = tracked.get(trainNum);
  if (!entry) return;
  entry.watchers.delete(socket.id);

  if (entry.watchers.size === 0) {
    stopTracking(trainNum);
    console.log(`[Tracker] Stopped polling for ${trainNum} (no watchers)`);
  }
}

export function handleDisconnect(socket) {
  for (const [number, entry] of tracked.entries()) {
    if (entry.watchers.has(socket.id)) {
      handleUnwatch(socket, number);
    }
  }
}

export function getTrackedTrains() {
  return [...tracked.keys()];
}
