import mongoose from 'mongoose';

/*
  Tracks RailRadar API usage per calendar month.
  One document per month (e.g. "2026-12").
  Used to enforce a soft quota ceiling before hitting 429s.
*/

const apiUsageSchema = new mongoose.Schema(
  {
    // "YYYY-MM" — one record per month
    month: { type: String, required: true, unique: true, index: true },

    // Total calls made this month (incremented on every RailRadar request)
    calls: { type: Number, default: 0 },

    // Remaining as last reported by RailRadar (optional header / response field)
    // We store it when available; otherwise derive it as (planLimit - calls)
    remaining: { type: Number, default: null },

    // Whether we've hit the quota ceiling and should stop calling
    rateLimitHit: { type: Boolean, default: false },

    // Timestamp of the last time we hit a 429
    rateLimitAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('ApiUsage', apiUsageSchema);
