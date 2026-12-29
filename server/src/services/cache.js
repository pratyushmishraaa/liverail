import Train from '../models/Train.js';
import LiveStatus from '../models/LiveStatus.js';
import * as railradar from './railradar.js';

/*
  Cache layer: all callers go through these functions, never railradar.js directly.

  RailRadar actual response shapes (confirmed from API):

  GET /v1/trains/:number  →  { success, data: { train: { number, name, source, destination, distance, ... }, route: [ { sequence, station: { code, name, lat, lng }, isHalt, platform, arrival, departure, arrivalDay, departureDay, distance }, ... ] } }

  GET /v1/trains/:number/route  →  { success, data: { trainNumber, format, geojson: { type:"Feature", geometry: { type:"LineString", coordinates:[[lon,lat],...] } } } }

  GET /v1/trains/:number/live  →  { success, data: { trainNumber, trainName, startDate, lastUpdatedAt, status, isLive, trackingMode, delayMinutes, nextHalt: { stationCode, stationName, sequence, distance }, currentLocation: { stationCode, stationName, status, distanceFromOriginKm, speedKmh, delayMinutes, ... }, ... } }

  TTLs:
    Schedule + stops  : 1 day
    Route geometry    : 7 days
    Live position     : 3 minutes
*/

const ONE_DAY_MS    = 24 * 60 * 60 * 1000;
const SEVEN_DAYS_MS =  7 * 24 * 60 * 60 * 1000;
const THREE_MIN_MS  =  3 * 60 * 1000;

function ageMs(date) {
  return date ? Date.now() - new Date(date).getTime() : Infinity;
}

// ── Normalise schedule response → Train document fields ───────────────────────
function normaliseSchedule(number, raw) {
  const train = raw.train ?? {};
  const route = raw.route ?? [];

  const stops = route.map(stop => ({
    stationCode:          stop.station?.code        ?? '',
    stationName:          stop.station?.name        ?? '',
    lat:                  stop.station?.lat         ?? null,
    lng:                  stop.station?.lng         ?? null,
    arrivalTime:          stop.arrival              ?? null,
    departureTime:        stop.departure            ?? null,
    dayCount:             stop.departureDay         ?? stop.arrivalDay ?? null,
    distanceFromOriginKm: stop.distance             ?? null,
    platform:             stop.platform             ?? null,
    haltMinutes:          stop.haltMinutes          ?? null,
    isHalt:               stop.isHalt               ?? true,
  }));

  return {
    number:          train.number           ?? number,
    name:            train.name             ?? 'Unknown',
    fromStation:     train.source?.name     ?? '',
    toStation:       train.destination?.name ?? '',
    totalDistanceKm: train.distance         ?? null,
    coachPosition:   train.coachPosition    ?? null,
    classes:         train.classes          ?? [],
    stops,
    scheduleFetchedAt: new Date(),
  };
}

// ── Normalise route response → GeoJSON LineString ─────────────────────────────
function normaliseRoute(raw) {
  // raw = { trainNumber, format, geojson: { type:"Feature", geometry: { type:"LineString", coordinates } } }
  const geometry = raw?.geojson?.geometry ?? raw?.geometry ?? null;
  if (!geometry?.coordinates?.length) return null;
  return {
    type:        'LineString',
    coordinates: geometry.coordinates,
  };
}

// ── Train schedule + route ────────────────────────────────────────────────────

export async function getTrainWithRoute(number) {
  let train = await Train.findOne({ number });

  const scheduleStale = !train || ageMs(train.scheduleFetchedAt) > ONE_DAY_MS;
  const routeStale    = !train || ageMs(train.routeFetchedAt)    > SEVEN_DAYS_MS;

  if (scheduleStale) {
    const raw    = await railradar.fetchSchedule(number);
    const update = normaliseSchedule(number, raw);

    train = await Train.findOneAndUpdate(
      { number },
      { $set: update },
      { upsert: true, new: true, runValidators: false }
    );
  }

  if (routeStale) {
    const raw      = await railradar.fetchRoute(number);
    const geometry = normaliseRoute(raw);

    if (geometry) {
      train = await Train.findOneAndUpdate(
        { number },
        { $set: { routeGeometry: geometry, routeFetchedAt: new Date() } },
        { new: true }
      );
    }
  }

  return train;
}

// ── Live status ───────────────────────────────────────────────────────────────

export async function getLiveStatus(number, startDate) {
  const date = startDate ?? new Date().toISOString().slice(0, 10);

  const cached = await LiveStatus.findOne({ number, startDate: date });

  if (cached && ageMs(cached.fetchedAt) < THREE_MIN_MS) {
    return { data: cached.data, fromCache: true, fetchedAt: cached.fetchedAt };
  }

  const data = await railradar.fetchLive(number);

  await LiveStatus.findOneAndUpdate(
    { number, startDate: date },
    { $set: { data, fetchedAt: new Date() } },
    { upsert: true, new: true }
  );

  return { data, fromCache: false, fetchedAt: new Date() };
}

export async function getCachedLiveStatus(number, startDate) {
  const date = startDate ?? new Date().toISOString().slice(0, 10);
  const cached = await LiveStatus.findOne({ number, startDate: date }).lean();
  if (!cached) return null;
  return { data: cached.data, fromCache: true, fetchedAt: cached.fetchedAt };
}
