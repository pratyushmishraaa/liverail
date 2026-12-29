import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema(
  {
    stationCode:          { type: String, required: true },
    stationName:          { type: String, required: true },
    lat:                  { type: Number, default: null },
    lng:                  { type: Number, default: null },
    arrivalTime:          { type: String, default: null },
    departureTime:        { type: String, default: null },
    dayCount:             { type: Number, default: null },
    distanceFromOriginKm: { type: Number, default: null },
    platform:             { type: String, default: null },
    haltMinutes:          { type: Number, default: null },
    isHalt:               { type: Boolean, default: true },
  },
  { _id: false }
);

const routeGeometrySchema = new mongoose.Schema(
  {
    type:        { type: String, enum: ['LineString'], default: 'LineString' },
    coordinates: { type: [[Number]], required: true },
  },
  { _id: false }
);

const trainSchema = new mongoose.Schema(
  {
    number:          { type: String, required: true, unique: true, index: true },
    name:            { type: String, required: true },
    fromStation:     { type: String, default: '' },
    toStation:       { type: String, default: '' },
    totalDistanceKm: { type: Number, default: null },
    coachPosition:   { type: String, default: null },
    classes:         { type: [String], default: [] },
    stops:           [stopSchema],
    routeGeometry:   routeGeometrySchema,
    scheduleFetchedAt: { type: Date, default: null },
    routeFetchedAt:    { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Train', trainSchema);
