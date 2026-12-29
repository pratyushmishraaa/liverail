import mongoose from 'mongoose';

/*
  Caches the most recent live response for a train.
  One document per train run (number + startDate).
  TTL index expires documents after 1 day automatically.
  The 3-minute staleness check is enforced in the service layer, not here.
*/

const liveStatusSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, index: true },

    // ISO date string of the train's origin departure date, e.g. "2026-12-29"
    startDate: { type: String, required: true },

    // Raw data object from RailRadar's response body.data
    data: { type: mongoose.Schema.Types.Mixed, required: true },

    // When we last fetched this from RailRadar
    fetchedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: false }
);

// Compound index: one document per (train number, run date)
liveStatusSchema.index({ number: 1, startDate: 1 }, { unique: true });

// TTL: Mongo removes documents automatically after 1 day
liveStatusSchema.index({ fetchedAt: 1 }, { expireAfterSeconds: 86400 });

export default mongoose.model('LiveStatus', liveStatusSchema);
